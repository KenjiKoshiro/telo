TELO V18 — TESTNET DEMO (Beyond404)
V18: V17.5 UI, three currencies (THB / SGD / VND), live CoinGecko rates and Privy embedded wallet retained; Kleros Protected Pay integrated from teammate's devnet scaffold. Fake database demo remains separate. No real money.
1. For the portable ZIP, extract to a new folder, enter telo-v18. For the GitHub checkout, enter local-demo. Install Node.js 24 or compatible Node with PGlite support.
2. Run Start-Telo.cmd (or follow the SDK build instructions below).
3. Open http://127.0.0.1:4176/ in each browser. Only one release can listen on this origin at a time. Stop any older Telo server first.
4. Telo demo users: justin@example.test and nina@example.test, password test1234, PIN 121212. These do not authenticate Privy.
5. Copy privy.local.example.json to privy.local.json and configure your authorized public Privy App ID and the two verified test wallet addresses locally; the public repository does not include team configuration. Same development app and allowed origin as V17. Sign in using the matching Privy development credentials; only the account holder may authorize transfers. No app secret, real credentials, private keys or OTPs are included.
6. Wallet: actual Arbitrum Sepolia test USDC (chain 421614) and test ETH for gas. Send > review > PIN > Privy confirmation. Existing testnet tokens have no cash value. The application retains the user-approved gas cap and requires fresh review only if it cannot cover current requirements.
7. Home / Wallet / Profile > Travel rates: live USDC reference prices from CoinGecko, with freshness timestamp. No actual fiat conversion. VND displayed in whole dong. Testnet mode supports peer test USDC transfers and optional Kleros Protected Pay.
8. Database mode: simulated PromptPay, PayNow and VietQR, top-ups, and local wallet transfers. Fixed illustrative rates, 1% top-up fee only, subject to simulation. No bank/payment partner connected.
9. V17.5 backup remains unchanged. Protected Pay is integrated into Wallet/Home/Send; the separate MetaMask escrow test page is removed.
10. Protected Pay: buyer reviews payment and deadline, enters PIN, confirms exact USDC allowance in Privy, then reviews/funds the escrow with a second PIN and confirmation. Share receipt-derived escrow ID with provider, who can enter it under Existing protected payments. Provider refunds, buyer releases, or either proposes a settlement; both can fund live-quoted arbitration fees when contract allows. Test tokens only. Deadline expiry permits a release to the provider if no dispute/settlement started.
11. This uses the Kleros EscrowUniversal Arbitrum Sepolia devnet deployment, court 1 (1 juror), not Commerce Court. Contract bytecode fingerprint pinned from https://github.com/kleros/escrow-v2/tree/dev/contracts/deployments/arbitrumSepoliaDevnet. Every testnet write is simulated with eth_call before signing and requires user confirmation. Blank terms uses fixed demo-only data URI; real court-readable terms need an agreed IPFS metadata URI. No IPFS upload is done by this app. Fees are test ETH, separate from Telo fees. Live devnet escrow #111 was funded and resolved using the two test accounts; verify your own transactions. Never use real money.
SDK source: sdk/bridge.jsx. Start-Telo.cmd builds embedded.js when missing. On other platforms, run npm ci in local-demo, then cd sdk; npm ci; node build.mjs; cd ..; node server.mjs. The pre-built runtime is included only in the portable release ZIP.


MARKET REFERENCES
CoinGecko prices are display-only. Shared two-minute cache; failed refresh or prices over ten minutes old marked stale, hidden after an hour. Optional COINGECKO_DEMO_API_KEY environment variable is server-only. Never put your key in the frontend or shared files. Wallet addresses and balances are not sent to CoinGecko. Database mode keeps fictional rates.

DATABASE DEMO
Local PGlite stores demo-data only, not actual testnet balances. Demo PIN and KYC are UI simulations, not production security. No real payouts or partner integration. The v15 SQL function handles writes and notification outbox events; no dispatcher runs. Do not expose localhost demo to a network.

Optional isolated Supabase sandbox only (untested). Never point at a shared project.
1. In a NEW disposable Supabase project apply the three supabase/migrations SQL files in filename order via SQL editor.
2. In Authentication create and confirm justin@example.test, nina@example.test, narin@example.test with password test1234. Disable open registration.
3. From this folder use Supabase CLI login, then supabase functions deploy api --project-ref YOUR_SANDBOX_REF --no-verify-jwt
   The function validates every bearer token with auth.getUser. Supabase supplies its internal service key to Edge only.
   Do not deploy dispatch-notifications. No Firebase credentials required.
4. In PowerShell set $env:TELO_SANDBOX_URL="https://YOUR_SANDBOX_REF.supabase.co" and $env:TELO_PUBLIC_KEY="YOUR_PUBLISHABLE_OR_ANON_KEY" on separate lines.
   Set $env:TELO_TRIAL="1" to enable the shared Narin trial in that sandbox. Use node server.mjs.
5. Log in once with each returning user to initialize both profiles before sending. Sessions expire at token expiry. Log in again to renew.
In this mode sign-in calls Supabase Auth via the same-origin proxy, using only the fixed demo logins. Signup uses the precreated trial identity.
The trial shares one account across sessions in sandbox mode. Use one trial at a time. No public signup or production auth.
