# TELO Backend — Supabase + FCM

Real accounts, database records and phone push notifications;
simulated KYC approval, demo USDC funds and merchant settlement.
The app UI does not change.

## Stack

- **Supabase Auth** — accounts and sessions
- **Supabase PostgreSQL** — profiles, KYC, wallets, transactions,
  device tokens, notification outbox (`migrations/`)
- **Supabase Edge Functions** — backend API (`functions/api/`)
- **Firebase Cloud Messaging** — real Android push notifications,
  sent server-side via the FCM HTTP v1 API

## Notification events

Always triggered by the backend after the database operation commits,
never directly from an app button:

| Event | Trigger | Push |
|---|---|---|
| `account_created` | demo account created | Welcome to TELO! |
| `kyc_verified` | demo KYC completed (skip waiting) | Congratulations! You have completed your demo KYC certification. |
| `payment_completed` | payment committed | Payment successful — amount, merchant, USDC |
| `transfer_completed` | send committed | Money sent successfully — amount, recipient |
| `transfer_received` | recipient credited | You received X USDC |

Unique `event_key`s prevent duplicate pushes. A failed push never
rolls back or repeats a payment.

## Secrets (backend only — never in the app or GitHub)

Set with `supabase secrets set`:

- `FCM_PROJECT_ID`
- `FCM_CLIENT_EMAIL`
- `FCM_PRIVATE_KEY` (Firebase service account)
- Supabase service-role key is provided to Edge Functions automatically

Safe in the Flutter app: Supabase URL, publishable/anon key,
Firebase client config (protected by Row Level Security).

## Setup needed (real accounts)

1. Create a Supabase project (free tier) and run the migrations
2. Create a Firebase project, register the Android app
   (`com.beyond404.telo`), enable Cloud Messaging
3. Physical Android phone with internet for real push delivery

## Build order (one commit at a time)

1. ✅ Database schema + seed merchants
2. Row Level Security policies
3. Edge Function API skeleton (auth check, demo account, devices)
4. FCM dispatcher + welcome push
5. Demo KYC verify + congratulations push
6. Wallet pay/send (atomic) + payment/sent pushes
7. Flutter wiring (permission, token registration, tap routing)
