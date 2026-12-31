# Telo.

Pay like a local. Travel with USDC.

Thailand-first USDC travel wallet for visitors without a local bank account. Scan existing national QR codes, see clear costs, and protect prepaid bookings with escrow.

## Live Demo

- App: https://telo-production.up.railway.app
- Marketing site: https://telo-website-drab.vercel.app

## Current Features

- Privy embedded wallet (no MetaMask needed)
- Arbitrum Sepolia testnet mode with test USDC
- THB / SGD / VND estimates with live CoinGecko reference rates
- Simulated PromptPay / PayNow / VietQR demo flows
- Supabase backend with FCM push notification wiring and atomic wallet pay/send
- Kleros Protected Pay escrow with dispute flow (Arbitrum Sepolia testnet)
- Flutter mobile app in `apps/mobile`
- Capacitor Android remote-wrap app in `apps/capacitor` (debug APK built by GitHub Actions, verified working on a real phone)
- Smart Scan pre-payment safety checks: scope defined, not built yet

## Implementation Status

| Feature | Status |
|---|---|
| Privy embedded wallet | Implemented |
| Test USDC transfer | Verified on Arbitrum Sepolia (Justin → Nina) |
| Currency rates | Implemented |
| Local fiat settlement | Simulated |
| KYC | Simulated |
| Kleros escrow | Integrated — escrows #114–#116 resolved |
| Kleros dispute resolution | In progress — escrow #117 is Kleros Court Case #135 |
| Atomic wallet pay/send | Deployed — Supabase migration `202612310004`, Edge Function `api` v5 |
| Public deployment | Live on Railway (app) and Vercel (marketing site) |
| Capacitor Android app | Remote-wrap prototype in `apps/capacitor`, CI debug APK |
| Smart Scan | Scope defined, not built |

## Repository Structure

- `local-demo/` — canonical web app (V21)
- `apps/mobile/` — Flutter app
- `apps/capacitor/` — Capacitor Android remote-wrap app
- `prototype/` — historical HTML prototype
- `supabase/` — migrations and Edge Functions
- `docs/` — setup, backend, and blockchain proof

## Getting Started

See [docs/setup.md](docs/setup.md).

## Limitations

Development-stage testnet app. Test tokens have no monetary value. Local fiat settlement is simulated; real payments require a licensed partner.

## Development

Hackathon release is preserved in git history (V21 commit `850a8d3`). Features are developed on branches and tested before merging to `main`. UI is frozen during proof work.
