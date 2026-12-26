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

// Local proxy handles browser requests on the same origin.
Deno.serve(async req=>{
 const user=await requireUser(req);
 if(!user)return json({error:"Unauthorized"},401);
 const route=new URL(req.url).pathname.replace(/^.*\/api/,"");
 const b=req.method==="POST"?await req.json():{};
 const {data,error}=await db.rpc("v15",{uid:user.id,mail:user.email,route,b});
 return error?json({error:error.message},400):json(data);
});
