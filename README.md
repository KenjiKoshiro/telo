# TELO

**Spend instantly. Book confidently.**

TELO is a Thailand-first USDC travel wallet concept for foreign visitors who
don't have a local bank account. Tourists scan existing Thai QR codes and pay
from a USDC balance, while licensed partners (planned) convert and settle
local fiat so merchants receive THB, not crypto. No cash, no exchange
counter, no unnecessary leftover currency.

> **Status: hackathon prototype — simulation only.**
> Everything in this repo is simulated/testnet. No real funds, no real
> KYC, no real settlement. Real payments require licensed digital-asset and
> e-money partners and regulatory approval, which are not yet in place.

## Features (prototype)

- **Wallet** — USDC balance with demo THB conversion, top-up, send/receive,
  activity history, exchange-rate view
- **Scan & Pay** — instant QR payment flow for everyday purchases
- **Login & KYC gate** — simulated sign-in, sign-up, password reset, and a
  simulated identity-verification flow that unlocks the wallet
- **Smart Scan** *(planned)* — rule-based check before paying: intent
  buttons, recipient/category mismatch warnings, clear cost explanation.
  Rules check, human decides — the app never blocks a payment or accuses a
  recipient.
- **Protected Pay** *(planned)* — optional Kleros escrow for advance
  bookings (tours, hotels): funds are locked in escrow instead of handed
  over, released on delivery, refunded if the provider cancels, and
  disputes go to the Kleros court. Protected Pay is not insurance and
  refunds are not guaranteed.

## Fee model (demo assumptions)

- 1% fee on top-ups only; no TELO fee on purchases, transfers, or
  scan-to-pay
- A modeled $0.30 network fee on crypto top-ups under 200 USDC, waived at
  200 USDC and above
- USDC only for now; Thailand first

These are proposed/demo assumptions, not verified production costs.

## Repository structure

```
.
├── prototype/          # Interactive HTML/CSS/JS prototype (V14, latest)
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── theme.js      # Light/dark theme
│       ├── auth-kyc.js   # Simulated login + KYC gate
│       └── wallet.js     # Wallet UI and simulated payment flows
└── README.md
```

## Run the prototype

Open `prototype/index.html` in a browser, or serve the folder:

```bash
cd prototype
python3 -m http.server 8000
# then visit http://localhost:8000
```

The prototype is fully simulated and resets on reload.

## Roadmap

1. Merge Smart Scan and Protected Pay into the prototype
2. Split `wallet.js` into feature modules; separate mock data from logic
3. Real app (Flutter) with a backend — API keys stay server-side only
4. Kleros Escrow V2 / Court V2 integration on testnet, then mainnet
   evaluation (a merchant registry on Kleros Curate is planned; demo data
   is sample data, and a listing is not proof of licensing)
5. Licensed partner integration for real conversion and THB settlement
