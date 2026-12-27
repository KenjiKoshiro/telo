# Deployment Strategy

- Functional TELO app (KenjiKoshiro/telo, local-demo): Railway — persistent Node process + PGlite volume.
- Marketing site (KenjiKoshiro/Telo-website): Vercel.
- Supabase: existing hosted backend. Flutter: local APK.

## Railway requirements (to implement on feat/railway-deployment)
- Listen on HOST=0.0.0.0 and Railway-assigned PORT (keep 127.0.0.1:4176 locally).
- Persistent volume /data; TELO_DATA_DIR=/data/demo-data (local default ./demo-data).
- Start: node server.mjs. One replica only (embedded PGlite).
- Health check endpoint /health.
- Security review before public domain: demo accounts/PIN are not production auth; check API auth, rate limiting, secrets server-side only.
- Add deployed origin to Privy allowed domains.
