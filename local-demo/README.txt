Telo V16 · CoinGecko market estimates | separate local copy | database demo and Arbitrum Sepolia
Extract the whole ZIP, e.g. to C:\Telo. Install Node.js 24 LTS. Double-click C:\Telo\telo-v16\Start-Telo.cmd
or from that folder run node server.mjs. Keep the terminal open. Ctrl+C stops it.
Open http://127.0.0.1:4175/ in Brave and Chrome on that PC. Do not open index.html directly.
Uses port 4175 and its own demo-data. Do not copy over the V15 folder.
PGlite bundled. If missing, npm ci --ignore-scripts restores it.

TESTNET ONLY | public transactions with valueless test tokens
1. Brave: log in as justin@example.test. Chrome: nina@example.test. Both use test1234.
   Enable MetaMask in each browser, including in Brave if its built-in wallet takes priority.
2. Home and Wallet use Arbitrum Sepolia by default. An existing permission is checked with eth_accounts.
   Otherwise choose Connect MetaMask. Only you can grant access. Switch to Arbitrum Sepolia when prompted.
   Justin 0x0Ba442E21c74Ca2B6C76D77531bcB921C1dE757f
   Nina   0x4c1be75A968ff3ee61ba954838d1BC03717A27bd
   Network: Arbitrum Sepolia, 421614, test ETH for gas.
   Circle test USDC: 0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d (6 decimals).
3. Home > Send > enter test USDC > Review test transfer > Continue with PIN (121212).
   MetaMask is the final authority. Check the other account, token, network, gas and amount.
   Only you can sign. Do not enter any seed phrase in Telo.
4. Activity > Refresh balances & history in both browsers. History covers the most recent
   2,000 blocks plus a known previous receipt and up to six locally tracked hashes, up to 100 rows.
   Logs can be limited. Local rejections have no hash. Check Sepolia Arbiscan before retrying.
   Receive displays the network-specific public address QR. No deposit is fabricated.
   Wallet > Disconnect from Telo disconnects locally. Manage site permissions in MetaMask.
5. Switch to database demo on Home, Wallet or Profile for simulated partner flows.
   Return to testnet wallet from Profile. No conversion or transfer exists between modes.

MARKET REFERENCES
Home and Wallet multiply your connected test USDC balance by CoinGecko's market price
of USDC. Testnet tokens have no cash value. No exchange, conversion or payout is available.
Choose THB, SGD or VND. VND estimates display two decimals; simulated VND payment input requires whole dong. Profile > Travel rates shows all three.
The timestamp is CoinGecko's last update in local time. The local server shares a two-minute
cache across users. A failed refresh or a price over ten minutes old marks the estimate stale.
After one hour it is hidden. No fixed rates replace missing CoinGecko data in testnet mode.
Shared IP limits may apply. Optional: set COINGECKO_DEMO_API_KEY in your environment before
starting Node. Never put your key in a file or share it with the project. Wallet addresses
and balances are not sent to CoinGecko. Database mode retains its own fictional rates.
New port 4175 is a separate browser origin. Grant MetaMask access if prompted.
No signing is necessary to display balances or rates.

DATABASE DEMO | based on KenjiKoshiro/telo 78c491375e382bd6d99020027539a6fa6803cc47
Use two separate tabs on this computer. Log in as justin@example.test and nina@example.test with test1234 and demo PIN 121212.
Home > Send > Send to Telo. account > enter amount > Review transfer > Confirm transfer > PIN.
Home, Wallet and Activity update every two seconds in the active tab. Demo database is local to this computer.
Sign up uses a separate fictional traveler. No actual identity checks. Demo PIN is a UI gate, not server security.
Database records persist in demo-data. Stop the app and rename that folder to start fresh.
History includes sample rows. Database USDC, local bank routes, Coinbase, top-ups, KYC and settlement are simulations.
Only Telo-to-Telo updates both user accounts. Other payment routes simulate counterparties. No push delivery. MetaMask operates only in testnet mode.

Default mode uses Node session tokens, embedded PostgreSQL (PGlite) and the repo migrations with a local auth.users stub.
The v15 SQL function handles writes, including notification outbox events. No dispatcher runs.
The database demo works offline. MetaMask requires internet. Do not expose this demo on a network.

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
