// TELO backend API (Supabase Edge Function)
// Real accounts/records/push; simulated KYC, demo USDC, settlement.
// Secrets (FCM_*) come from Edge Function secrets, never from the app.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const db = createClient(SUPABASE_URL, SERVICE_KEY);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function requireUser(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.replace("Bearer ", "");
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

// Queue a notification event (outbox). FCM dispatch happens after the
// DB operation commits; unique event_key prevents duplicates.
async function queueNotification(
  userId: string,
  type: string,
  title: string,
  body: string,
  eventKey: string,
  data: Record<string, string> = {},
) {
  await db.from("notifications").insert({
    user_id: userId,
    type,
    title,
    body,
    event_key: eventKey,
    data,
    status: "pending",
  }).then(() => {}, () => {}); // duplicate event_key = already queued
  await dispatchNotifications();
}

// Trigger the outbox dispatcher. Failure never fails the payment; the
// notification stays queued for the next dispatch run.
async function dispatchNotifications() {
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/dispatch-notifications`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${SERVICE_KEY}`,
        "content-type": "application/json",
      },
      body: "{}",
    });
  } catch (_) { /* notification stays queued for the next dispatch */ }
}

// Map wallet RPC errors (raised in 202612310004_atomic_wallet.sql) to
// HTTP statuses. Sender identity always comes from the verified auth
// token (user.id); a client-supplied sender id is never read.
const WALLET_ERROR_STATUS: Record<string, number> = {
  idempotency_key_required: 400,
  invalid_amount: 400,
  insufficient_balance: 400,
  self_send: 400,
  merchant_not_found: 404,
  wallet_not_found: 404,
  recipient_not_found: 404,
  idempotency_conflict: 409,
};

async function walletRpc(fn: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(fn, args);
  if (error) {
    const status = WALLET_ERROR_STATUS[error.message] ?? 400;
    return json({ error: error.message }, status);
  }
  // Notification rows were written in the same DB transaction; dispatch
  // after commit. Replays already dispatched on the first attempt.
  if (!data.replayed) await dispatchNotifications();
  return json(data);
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^.*\/api/, "");
  const user = await requireUser(req);
  if (!user) return json({ error: "unauthorized" }, 401);

  // POST /demo-account — create profile + wallet + welcome notification
  if (req.method === "POST" && path === "/demo-account") {
    const { full_name, nationality } = await req.json().catch(() => ({}));
    await db.from("profiles").upsert({
      id: user.id,
      full_name: full_name ?? "Demo Traveler",
      email: user.email,
      nationality: nationality ?? null,
      is_demo: true,
    });
    await db.from("kyc_verifications").upsert(
      { user_id: user.id, status: "not_started" },
      { onConflict: "user_id", ignoreDuplicates: true },
    );
    const { data: wallet } = await db.from("wallets").upsert(
      { user_id: user.id, currency: "USDC", balance: 1250, is_demo: true },
      { onConflict: "user_id", ignoreDuplicates: true },
    ).select().single();
    await queueNotification(
      user.id,
      "account_created",
      "Welcome to TELO!",
      "Your travel wallet is ready. Start your journey with TELO.",
      `welcome:${user.id}`,
      { route: "home" },
    );
    return json({ ok: true, wallet });
  }

  // POST /devices/register — save FCM token for push
  if (req.method === "POST" && path === "/devices/register") {
    const { fcm_token, platform } = await req.json();
    if (!fcm_token) return json({ error: "fcm_token required" }, 400);
    await db.from("device_tokens").upsert({
      user_id: user.id,
      fcm_token,
      platform: platform ?? "android",
      is_active: true,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: "fcm_token" });
    return json({ ok: true });
  }

  // POST /kyc/demo-verify — simulated KYC approval (skip waiting)
  if (req.method === "POST" && path === "/kyc/demo-verify") {
    const now = new Date().toISOString();
    await db.from("kyc_verifications").upsert({
      user_id: user.id,
      status: "verified",
      verification_mode: "demo",
      submitted_at: now,
      verified_at: now,
    }, { onConflict: "user_id" });
    await queueNotification(
      user.id,
      "kyc_verified",
      "KYC verification successful",
      "Congratulations! You have completed your demo KYC certification.",
      `kyc_verified:${user.id}`,
      { route: "home" },
    );
    return json({ ok: true, status: "verified" });
  }

  // GET /wallet
  if (req.method === "GET" && path === "/wallet") {
    const { data } = await db.from("wallets").select("*")
      .eq("user_id", user.id).single();
    return json({ wallet: data });
  }

  // POST /wallet/pay — pay a merchant in THB, deduct demo USDC.
  // Atomic: one DB transaction via wallet_pay RPC (lock, balance check,
  // debit, tx record, notification outbox, idempotency claim).
  if (req.method === "POST" && path === "/wallet/pay") {
    const { merchant_id, amount_thb, idempotency_key } =
      await req.json().catch(() => ({}));
    if (!merchant_id || typeof amount_thb !== "number" ||
        !Number.isFinite(amount_thb)) {
      return json({ error: "merchant_id and positive amount_thb required" }, 400);
    }
    if (!idempotency_key) {
      return json({ error: "idempotency_key_required" }, 400);
    }
    return walletRpc("wallet_pay", {
      p_user_id: user.id,
      p_merchant_id: merchant_id,
      p_amount_thb: amount_thb,
      p_idempotency_key: idempotency_key,
    });
  }

  // POST /wallet/send — send demo USDC to another TELO user by email.
  // Atomic: one DB transaction via wallet_send RPC (both wallets locked
  // in id order, relative debit/credit, unknown recipient rejected).
  if (req.method === "POST" && path === "/wallet/send") {
    const { recipient_email, amount_usdc, idempotency_key } =
      await req.json().catch(() => ({}));
    if (!recipient_email || typeof amount_usdc !== "number" ||
        !Number.isFinite(amount_usdc)) {
      return json(
        { error: "recipient_email and positive amount_usdc required" }, 400);
    }
    if (!idempotency_key) {
      return json({ error: "idempotency_key_required" }, 400);
    }
    return walletRpc("wallet_send", {
      p_user_id: user.id,
      p_recipient_email: recipient_email,
      p_amount_usdc: amount_usdc,
      p_idempotency_key: idempotency_key,
    });
  }

  // GET /transactions
  if (req.method === "GET" && path === "/transactions") {
    const { data: wallet } = await db.from("wallets").select("id")
      .eq("user_id", user.id).single();
    if (!wallet) return json({ transactions: [] });
    const { data } = await db.from("transactions").select("*")
      .eq("wallet_id", wallet.id).order("created_at", { ascending: false });
    return json({ transactions: data ?? [] });
  }

  return json({ error: "not found" }, 404);
});
