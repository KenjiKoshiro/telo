// Atomic wallet tests against a real local PostgreSQL (embedded-postgres).
// Run: cd supabase/tests && npm i && npm test
// Applies migrations 0001 + 0002 + 0004 to a throwaway database
// (0003 is the local-demo v15 function, not part of the hosted schema).
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const mig = (f) => readFileSync(join(here, "..", "migrations", f), "utf8");

const embedded = new EmbeddedPostgres({
  databaseDir: "/tmp/telo-atomic-test-pgdata",
  user: "postgres",
  password: "postgres",
  port: 55433,
  persistent: false,
  // Root containers need a postgres user created; set
  // TELO_TEST_CREATE_PG_USER=0 when already running as non-root.
  createPostgresUser: process.env.TELO_TEST_CREATE_PG_USER !== "0",
});
await embedded.initialise();
await embedded.start();
await embedded.createDatabase("telo_test");

const pool = new pg.Pool({
  host: "localhost", port: 55433, user: "postgres",
  password: "postgres", database: "telo_test", max: 20,
});

let passed = 0, failed = 0;
function check(name, cond, extra = "") {
  if (cond) { passed++; console.log(`  ok  ${name}`); }
  else { failed++; console.log(`FAIL  ${name} ${extra}`); }
}
async function expectError(name, promise, msg) {
  try { await promise; check(name, false, "(no error)"); }
  catch (e) { check(name, e.message.includes(msg), `(got: ${e.message})`); }
}
const q = (sql, params) => pool.query(sql, params);
const balance = async (userId) =>
  Number((await q("select balance from wallets where user_id=$1", [userId]))
    .rows[0].balance);
const send = (from, email, amount, key) =>
  q("select wallet_send($1,$2,$3,$4) as r", [from, email, amount, key])
    .then((r) => r.rows[0].r);
const pay = (user, merchant, thb, key) =>
  q("select wallet_pay($1,$2,$3,$4) as r", [user, merchant, thb, key])
    .then((r) => r.rows[0].r);

try {
  // Minimal auth schema stub so migration 0001 applies outside Supabase.
  await q(`create schema auth;
           create table auth.users (id uuid primary key);
           create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  await q(mig("202612260001_init.sql"));
  await q(mig("202612260002_rls.sql"));
  await q(mig("202612310004_atomic_wallet.sql"));

  const A = "11111111-1111-1111-1111-111111111111";
  const B = "22222222-2222-2222-2222-222222222222";
  for (const [id, name, email, bal] of [
    [A, "Alice", "alice@test.dev", 100],
    [B, "Bob", "bob@test.dev", 50],
  ]) {
    await q("insert into auth.users values ($1)", [id]);
    await q("insert into profiles (id, full_name, email) values ($1,$2,$3)",
      [id, name, email]);
    await q("insert into wallets (user_id, balance) values ($1,$2)", [id, bal]);
  }
  const merchant = (await q("select id from merchants limit 1")).rows[0].id;

  console.log("concurrency: 10 parallel sends of 80 from balance 100");
  const results = await Promise.allSettled(
    Array.from({ length: 10 }, (_, i) =>
      send(A, "bob@test.dev", 80, `parallel-send-${i}`)));
  const okCount = results.filter((r) => r.status === "fulfilled").length;
  const insuff = results.filter((r) => r.status === "rejected" &&
    r.reason.message.includes("insufficient_balance")).length;
  check("exactly 1 succeeds", okCount === 1, `got ${okCount}`);
  check("9 insufficient_balance", insuff === 9, `got ${insuff}`);
  check("sender final balance 20", (await balance(A)) === 20);
  check("recipient credited once (130)", (await balance(B)) === 130);

  console.log("idempotency: same key double submit (parallel + sequential)");
  const [r1, r2] = await Promise.all([
    send(B, "alice@test.dev", 10, "double-submit-key"),
    send(B, "alice@test.dev", 10, "double-submit-key"),
  ]);
  const r3 = await send(B, "alice@test.dev", 10, "double-submit-key");
  check("same transaction id", r1.transaction.id === r2.transaction.id &&
    r2.transaction.id === r3.transaction.id);
  check("one replayed flag set", [r1, r2, r3].filter((r) => r.replayed).length >= 1);
  check("single debit (B=120)", (await balance(B)) === 120);
  check("single credit (A=30)", (await balance(A)) === 30);
  const txCount = Number((await q(
    "select count(*) c from transactions where idempotency_key like '%double-submit-key'"))
    .rows[0].c);
  check("one tx row", txCount === 1, `got ${txCount}`);

  console.log("idempotency conflict: same key, different amount");
  await expectError("conflict rejected",
    send(B, "alice@test.dev", 11, "double-submit-key"), "idempotency_conflict");
  check("no debit on conflict (B=120)", (await balance(B)) === 120);

  console.log("validation + rejection paths");
  await expectError("unknown recipient",
    send(A, "nobody@test.dev", 5, "unknown-recipient-1"), "recipient_not_found");
  check("no debit for unknown recipient (A=30)", (await balance(A)) === 30);
  await expectError("self-send",
    send(A, "alice@test.dev", 5, "self-send-key-1"), "self_send");
  await expectError("zero amount",
    send(A, "bob@test.dev", 0, "zero-amount-key"), "invalid_amount");
  await expectError("negative amount",
    send(A, "bob@test.dev", -5, "negative-amount"), "invalid_amount");
  await expectError("3dp amount",
    send(A, "bob@test.dev", 1.234, "three-dp-amount"), "invalid_amount");
  await expectError("missing/short key",
    send(A, "bob@test.dev", 5, "short"), "idempotency_key_required");
  await expectError("insufficient balance",
    send(A, "bob@test.dev", 999, "too-much-key-1"), "insufficient_balance");

  console.log("rollback: failure after debit leaves no trace");
  // Inject a failure inside the transaction after the debit would occur:
  // a trigger on notifications raising simulates a crash mid-function.
  await q(`create function boom() returns trigger language plpgsql as $$
           begin raise exception 'injected_failure'; end $$;
           create trigger boom_trg before insert on notifications
           for each row when (new.event_key like 'transfer_completed:%')
           execute function boom();`);
  const beforeA = await balance(A), beforeB = await balance(B);
  const beforeTx = Number((await q("select count(*) c from transactions")).rows[0].c);
  await expectError("injected failure surfaces",
    send(A, "bob@test.dev", 5, "rollback-key-1"), "injected_failure");
  await q("drop trigger boom_trg on notifications; drop function boom();");
  check("sender balance unchanged", (await balance(A)) === beforeA);
  check("recipient balance unchanged", (await balance(B)) === beforeB);
  check("no tx row left",
    Number((await q("select count(*) c from transactions")).rows[0].c) === beforeTx);
  // Same key is retryable after rollback.
  const retry = await send(A, "bob@test.dev", 5, "rollback-key-1");
  check("same key retry succeeds after rollback", retry.ok === true && !retry.replayed);
  check("balances moved once (A=25,B=125)",
    (await balance(A)) === 25 && (await balance(B)) === 125);

  console.log("A->B vs B->A concurrent: no deadlock, money conserved");
  const totalBefore = (await balance(A)) + (await balance(B));
  const cross = await Promise.allSettled([
    ...Array.from({ length: 5 }, (_, i) => send(A, "bob@test.dev", 1, `cross-ab-${i}`)),
    ...Array.from({ length: 5 }, (_, i) => send(B, "alice@test.dev", 1, `cross-ba-${i}`)),
  ]);
  check("all 10 cross sends succeed",
    cross.every((r) => r.status === "fulfilled"),
    cross.filter((r) => r.status === "rejected").map((r) => r.reason.message).join());
  check("total conserved", (await balance(A)) + (await balance(B)) === totalBefore);

  console.log("wallet_pay");
  const payRes = await pay(B, merchant, 350, "pay-merchant-1"); // 350/35 = 10 USDC
  check("pay ok, balance -10", payRes.ok && (await balance(B)) === 115);
  const payReplay = await pay(B, merchant, 350, "pay-merchant-1");
  check("pay replay same tx, no double debit",
    payReplay.replayed && payReplay.transaction.id === payRes.transaction.id &&
    (await balance(B)) === 115);
  await expectError("pay unknown merchant",
    pay(B, "99999999-9999-9999-9999-999999999999", 350, "pay-bad-merchant"),
    "merchant_not_found");
  await expectError("pay insufficient",
    pay(A, merchant, 35000, "pay-too-much-1"), "insufficient_balance");
  const notif = Number((await q(
    "select count(*) c from notifications where type='payment_completed'")).rows[0].c);
  check("one payment notification in outbox", notif === 1, `got ${notif}`);

  console.log("permissions");
  const grants = (await q(
    `select grantee from information_schema.routine_privileges
     where routine_name in ('wallet_pay','wallet_send') and privilege_type='EXECUTE'`))
    .rows.map((r) => r.grantee);
  check("no PUBLIC execute", !grants.includes("PUBLIC"), grants.join());
} finally {
  await pool.end();
  await embedded.stop();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
