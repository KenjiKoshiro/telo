# TELO V21 Setup

Canonical web app: `local-demo/` in the telo repo.

## Requirements

- Node.js 24 or compatible Node with PGlite support
- Internet for Privy login and CoinGecko rates

## Run

1. Extract/clone the repo and enter `local-demo/`.
2. Run `Start-Telo.cmd` on Windows, or `npm ci --ignore-scripts` then `node server.mjs`.
3. Open http://127.0.0.1:4176/ (V17.5+; older V16 used 4175). Stop any older TELO server first — only one release can listen on the origin.

## Demo accounts (database demo only)

- justin@example.test / nina@example.test, password `test1234`, PIN `121212`
- These do not authenticate Privy. Privy sign-in uses the account holder's own credentials.

## Modes

- Testnet mode: Privy embedded wallet, Arbitrum Sepolia (chain 421614), test USDC. Test tokens have no cash value.
- Database demo: simulated PromptPay / PayNow / VietQR, top-ups, local transfers. No bank or payment partner connected.

## Environment

- Public Privy App ID and demo wallet addresses live in `privy.local.json` (public config only).
- Optional `COINGECKO_DEMO_API_KEY` environment variable for market rates. Never commit secrets.
