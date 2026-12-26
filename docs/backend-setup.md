# TELO backend setup (Supabase + Firebase)

Two backends exist in this repo. They are separate; do not mix their data.

1. **Hosted backend** (`supabase/` + Flutter app) — Supabase Auth/Postgres,
   Edge Functions, Firebase Cloud Messaging push notifications.
2. **Local demo** (`local-demo/`, V16) — Node server + embedded PostgreSQL
   (PGlite), MetaMask Arbitrum Sepolia testnet mode, CoinGecko rates.
   Runs on one PC only. See `local-demo/README.txt`.

## Hosted backend

### Supabase

- Project: `telo` (region ap-southeast-1), ref `xqyiwixwcntajijuuelq`
- Apply migrations in filename order via the SQL editor or CLI:
  1. `supabase/migrations/202612260001_init.sql` — tables + seed merchants
  2. `supabase/migrations/202612260002_rls.sql` — row level security
  3. `supabase/migrations/202612260003_demo.sql` — demo columns + atomic
     `v15()` write function (from the V16 local demo; review before applying
     to the hosted project, it changes write paths)
- `supabase/schema-full.sql` is migrations 1+2 concatenated (already applied).
- Deploy Edge Functions:
  - `supabase functions deploy api --project-ref xqyiwixwcntajijuuelq`
  - `supabase functions deploy dispatch-notifications --project-ref xqyiwixwcntajijuuelq`
- Demo traveler accounts are pre-created in Supabase Auth (email confirmed).
  Public sign-up is not relied on for the demo.

### Firebase (push notifications)

- Project: `telo-3dc46`, Android app `com.beyond404.telo`
- `apps/mobile/android/app/google-services.json` is the public client config
  (safe to commit). The app also initializes Firebase with explicit options.
- Server-side sending uses a service account. Its values live ONLY in
  Supabase Edge Function secrets, never in this repo:
  - `FCM_PROJECT_ID`
  - `FCM_CLIENT_EMAIL`
  - `FCM_PRIVATE_KEY`
- Set them with `supabase secrets set --env-file <file>` and delete the file.
- Notification flow: API queues a row in `notifications` (unique `event_key`,
  no duplicates) -> `dispatch-notifications` sends via FCM HTTP v1 ->
  delivery recorded in `notification_deliveries`. Devices with no token yet
  stay `waiting_for_device` and are dispatched after registration.

### What is real vs simulated

- Real: accounts, database records, balances as DB values, push delivery,
  transaction history, CoinGecko market rates (local demo).
- Simulated: KYC approval, demo USDC funds, merchant settlement, top-ups,
  exchange conversion. Real payments need licensed partners (roadmap).

## Local demo (V16)

- `cd local-demo && node server.mjs` then open `http://127.0.0.1:4175/`
- Needs Node.js 24 LTS. `npm ci --ignore-scripts` restores PGlite.
- Testnet mode needs MetaMask on Arbitrum Sepolia (chain 421614) with test
  ETH for gas and Circle test USDC
  (`0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d`, 6 decimals).
- Optional `COINGECKO_DEMO_API_KEY` env var raises CoinGecko rate limits.
  Never put keys in files or commit them.
- The local demo refuses to point at the hosted Supabase project. Its
  optional Supabase mode is for a disposable sandbox only.

## Secrets rules

- Never commit: service-role keys, FCM private keys, database passwords,
  access tokens, `.env` files (see `.env.example` for names only).
- Safe to commit: Supabase URL + anon/publishable key, Firebase client
  config (`google-services.json`), demo account emails.
