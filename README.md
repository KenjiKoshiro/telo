# Telo.

Pay like a local. Travel with USDC.

Thailand-first USDC travel wallet for visitors without a local bank account. Scan existing national QR codes, see clear costs, and protect prepaid bookings with escrow.

## Live Demo

Deployment pending.

## Current Features

- Privy embedded wallet (no MetaMask needed)
- Arbitrum Sepolia testnet mode with test USDC
- THB / SGD / VND estimates with live CoinGecko reference rates
- Simulated PromptPay / PayNow / VietQR demo flows
- Supabase backend with FCM push notification wiring
- Kleros Protected Pay escrow (under development)
- Flutter mobile app in `apps/mobile`

## Implementation Status

| Feature | Status |
|---|---|
| Privy embedded wallet | Implemented |
| Test USDC transfer | Independent verification pending |
| Currency rates | Implemented |
| Local fiat settlement | Simulated |
| KYC | Simulated |
| Kleros escrow | Integration under development |
| Kleros dispute resolution | Not yet verified |
| Public deployment | Pending |

## Repository Structure

- `local-demo/` — canonical web app (V21)
- `apps/mobile/` — Flutter app
- `prototype/` — historical HTML prototype
- `supabase/` — migrations and Edge Functions
- `docs/` — setup, backend, and blockchain proof

## Getting Started

See [docs/setup.md](docs/setup.md).

## Limitations

Development-stage testnet app. Test tokens have no monetary value. Local fiat settlement is simulated; real payments require a licensed partner.

## Development

Hackathon release is preserved in git history (V21 commit `850a8d3`). Features are developed on branches and tested before merging to `main`. UI is frozen during proof work.
