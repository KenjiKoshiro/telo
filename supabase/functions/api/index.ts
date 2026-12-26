// TELO backend API (Supabase Edge Function)
// Real accounts/records/push; simulated KYC, demo USDC, settlement.
// Secrets (FCM_*) come from Edge Function secrets, never from the app.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const DEMO_RATE_THB = 35; // demo exchange rate, not live FX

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
  // Dispatch immediately so the phone push arrives without waiting
  // for a scheduled run. Failure here never fails the payment.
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

  // POST /wallet/pay — pay a merchant in THB, deduct demo USDC
  if (req.method === "POST" && path === "/wallet/pay") {
    const { merchant_id, amount_thb, idempotency_key } = await req.json();
    if (!merchant_id || !(amount_thb > 0)) {
      return json({ error: "merchant_id and positive amount_thb required" }, 400);
    }
    const { data: merchant } = await db.from("merchants").select("*")
      .eq("id", merchant_id).single();
    if (!merchant) return json({ error: "merchant not found" }, 404);
    const { data: wallet } = await db.from("wallets").select("*")
      .eq("user_id", user.id).single();
    if (!wallet) return json({ error: "wallet not found" }, 404);
    const amountUsdc = amount_thb / DEMO_RATE_THB;
    if (Number(wallet.balance) < amountUsdc) {
      return json({ error: "insufficient balance" }, 400);
    }
    const { data: tx, error } = await db.from("transactions").insert({
      wallet_id: wallet.id,
      type: "payment",
      amount_usdc: amountUsdc,
      local_amount: amount_thb,
      local_currency: "THB",
      exchange_rate: DEMO_RATE_THB,
      recipient_name: merchant.name,
      merchant_id,
      status: "completed",
      idempotency_key: idempotency_key ?? null,
      is_demo: true,
    }).select().single();
    if (error) return json({ error: error.message }, 400);
    const newBalance = Number(wallet.balance) - amountUsdc;
    await db.from("wallets").update({
      balance: newBalance,
      updated_at: new Date().toISOString(),
    }).eq("id", wallet.id);
    await queueNotification(
      user.id,
      "payment_completed",
      "Payment successful",
      `You paid ฿${Number(amount_thb).toFixed(2)} at ${merchant.name} using ${amountUsdc.toFixed(2)} USDC.`,
      `payment_completed:${tx.id}`,
      { route: "activity", transaction_id: tx.id },
    );
    return json({ ok: true, transaction: tx, balance: newBalance });
  }

  // POST /wallet/send — send demo USDC to another TELO user by email
  if (req.method === "POST" && path === "/wallet/send") {
    const { recipient_email, amount_usdc, idempotency_key } = await req.json();
    if (!recipient_email || !(amount_usdc > 0)) {
      return json({ error: "recipient_email and positive amount_usdc required" }, 400);
    }
    const { data: sender } = await db.from("wallets").select("*")
      .eq("user_id", user.id).single();
    if (!sender || Number(sender.balance) < amount_usdc) {
      return json({ error: "insufficient balance" }, 400);
    }
    const { data: recipientProfile } = await db.from("profiles").select("*")
      .eq("email", recipient_email).single();
    const { data: tx, error } = await db.from("transactions").insert({
      wallet_id: sender.id,
      type: "send",
      amount_usdc,
      recipient_name: recipientProfile?.full_name ?? recipient_email,
      status: "completed",
      idempotency_key: idempotency_key ?? null,
      is_demo: true,
    }).select().single();
    if (error) return json({ error: error.message }, 400);
    await db.from("wallets").update({
      balance: Number(sender.balance) - amount_usdc,
      updated_at: new Date().toISOString(),
    }).eq("id", sender.id);
    if (recipientProfile) {
      const { data: rw } = await db.from("wallets").select("*")
        .eq("user_id", recipientProfile.id).single();
      if (rw) {
        await db.from("wallets").update({
          balance: Number(rw.balance) + amount_usdc,
          updated_at: new Date().toISOString(),
        }).eq("id", rw.id);
        await queueNotification(
          recipientProfile.id,
          "transfer_received",
          "Money received",
          `You received ${Number(amount_usdc).toFixed(2)} USDC.`,
          `transfer_received:${tx.id}`,
          { route: "wallet", transaction_id: tx.id },
        );
      }
    }
    await queueNotification(
      user.id,
      "transfer_completed",
      "Money sent successfully",
      `You sent ${Number(amount_usdc).toFixed(2)} USDC to ${recipientProfile?.full_name ?? recipient_email}.`,
      `transfer_completed:${tx.id}`,
      { route: "activity", transaction_id: tx.id },
    );
    return json({ ok: true, transaction: tx });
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
