TELO V19 — TESTNET DEMO (Beyond404)
V18: V17.5 UI, three currencies (THB / SGD / VND), live CoinGecko rates and Privy embedded wallet retained; Kleros Protected Pay integrated from teammate's devnet scaffold. Separate database-wallet UI removed. No real money.
1. Extract to a new folder, enter telo-v21. Install Node.js 24 or compatible Node with PGlite support.
2. Run Start-Telo.cmd (or npm ci --ignore-scripts, then node server.mjs).
3. Open http://127.0.0.1:4176/ in each browser. Only one release can listen on this origin at a time. Stop any older Telo server first.
4. Telo demo users: justin@example.test and nina@example.test, password test1234, PIN 121212. These do not authenticate Privy.
5. Configure your public Privy App ID and two verified test wallet addresses in a local privy.local.json copied from privy.local.example.json. Do not commit this file. Same development app and allowed origin as V17. Sign in using the matching Privy development credentials; only the account holder may authorize transfers. No app secret, real credentials, private keys or OTPs are included.
6. Wallet: actual Arbitrum Sepolia test USDC (chain 421614) and test ETH for gas. Send > External crypto wallet > review > PIN > Privy confirmation. Existing testnet tokens have no cash value. The application retains the user-approved gas cap and requires fresh review only if it cannot cover current requirements.
7. Home / Wallet / Profile > Travel rates: live USDC reference prices from CoinGecko, with freshness timestamp. No actual fiat conversion. VND displayed in whole dong. Testnet mode supports peer test USDC transfers and optional Kleros Protected Pay.
8. No separate database wallet mode. PromptPay, PayNow and VietQR are record-only simulations in the testnet interface. PGlite supports prototype authentication and KYC only.
9. V17.5 backup remains unchanged. Protected Pay is accessible from Send only; the separate MetaMask escrow test page is removed.
10. Protected Pay: buyer reviews payment and deadline, enters PIN, confirms exact USDC allowance in Privy, then reviews/funds the escrow with a second PIN and confirmation. Share receipt-derived escrow ID with provider, who can enter it under Existing protected payments. Provider refunds, buyer releases, or either proposes a settlement; both can fund live-quoted arbitration fees when contract allows. Test tokens only. Deadline expiry permits a release to the provider if no dispute/settlement started.
11. This uses the Kleros EscrowUniversal Arbitrum Sepolia devnet deployment, court 1 (1 juror), not Commerce Court. Contract bytecode fingerprint pinned from https://github.com/kleros/escrow-v2/tree/dev/contracts/deployments/arbitrumSepoliaDevnet. Every write is simulated and needs user confirmation. Blank terms uses fixed demo-only data URI; real court-readable terms need an agreed IPFS metadata URI. No IPFS upload is done by this app. Fees are test ETH, separate from Telo fees. No live on-chain escrow write has been performed by the developer; test both accounts yourself. Never use real money.
SDK source: sdk/bridge.jsx; runtime is built locally by Start-Telo.cmd. Rebuild SDK only if needed with cd sdk; npm ci --legacy-peer-deps --ignore-scripts; node build.mjs.

V19.5: Sample booking credits and simulation screens removed. Real testnet Protected Pay remains under Send. Custom booking is available only after verified deployment.

V20: Send offers external test USDC transfers, demo PromptPay/PayNow/VietQR, and real Kleros Protected payment. Simulated local rails leave the testnet balance unchanged. Payment receipts can be reopened in Activity. The large Protected Pay card was removed. V19.5 custom booking infrastructure remains gated behind verified deployment.

V21: 15 fictional, account-specific sample history records across previous months (12 local payments, 3 top-ups). The Scan button repeats PromptPay, PayNow, VietQR; each simulated payment adds a receipt to Activity with no real wallet debit. Only confirmed Arbitrum Sepolia transfers change actual test USDC balance.

V21 final: database wallet mode disabled; authentication and KYC still use the local demo backend. Privy connection is in Profile. Local payment records are fictional; actual testnet transfers require user wallet approval.
