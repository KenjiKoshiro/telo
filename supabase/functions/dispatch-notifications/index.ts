// TELO FCM dispatcher: sends pending notification outbox rows via
// Firebase Cloud Messaging HTTP v1. Secrets required:
//   FCM_PROJECT_ID, FCM_CLIENT_EMAIL, FCM_PRIVATE_KEY
// (from Firebase service account; set via Supabase Edge Function secrets)
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function pemToArrayBuffer(pem: string) {
  const b64 = pem.replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "").replace(/\s/g, "");
  const raw = atob(b64);
  const buf = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
  return buf.buffer;
}

function b64url(data: Uint8Array | string) {
  const s = typeof data === "string" ? data : String.fromCharCode(...data);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function googleAccessToken() {
  const email = Deno.env.get("FCM_CLIENT_EMAIL")!;
  const key = Deno.env.get("FCM_PRIVATE_KEY")!.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = `${header}.${claim}`;
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign("RSASSA-PKCS1-v1_5", cryptoKey, new TextEncoder().encode(unsigned)),
  );
  const jwt = `${unsigned}.${b64url(sig)}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const data = await res.json();
  if (!data.access_token) throw new Error("google token failed");
  return data.access_token as string;
}

Deno.serve(async () => {
  const projectId = Deno.env.get("FCM_PROJECT_ID");
  if (!projectId) {
    return new Response(JSON.stringify({ error: "FCM secrets not set" }), { status: 500 });
  }
  const { data: pending } = await db.from("notifications")
    .select("*").in("status", ["pending", "waiting_for_device"])
    .order("created_at").limit(50);
  if (!pending?.length) return Response.json({ sent: 0 });

  const token = await googleAccessToken();
  let sent = 0;
  for (const n of pending) {
    const { data: devices } = await db.from("device_tokens")
      .select("*").eq("user_id", n.user_id).eq("is_active", true);
    if (!devices?.length) {
      await db.from("notifications").update({ status: "waiting_for_device" }).eq("id", n.id);
      continue;
    }
    let ok = false;
    for (const d of devices) {
      const res = await fetch(
        `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            message: {
              token: d.fcm_token,
              notification: { title: n.title, body: n.body },
              data: Object.fromEntries(
                Object.entries(n.data ?? {}).map(([k, v]) => [k, String(v)]),
              ),
              android: {
                priority: "high",
                notification: { channel_id: "telo_transactions" },
              },
            },
          }),
        },
      );
      const result = await res.json().catch(() => ({}));
      await db.from("notification_deliveries").insert({
        notification_id: n.id,
        device_token_id: d.id,
        status: res.ok ? "sent" : "failed",
        fcm_message_id: result.name ?? null,
        error_message: res.ok ? null : JSON.stringify(result).slice(0, 500),
        attempts: 1,
      });
      if (res.ok) ok = true;
    }
    await db.from("notifications").update({
      status: ok ? "sent" : "failed",
      attempts: (n.attempts ?? 0) + 1,
      sent_at: ok ? new Date().toISOString() : null,
    }).eq("id", n.id);
    if (ok) sent++;
  }
  return Response.json({ sent });
});
