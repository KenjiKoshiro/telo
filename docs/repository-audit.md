# Repository Audit (2026-12-27)

## Backup tags (verified)
- `hackathon-v21` -> 850a8d3
- `pre-cleanup-2026-12-27` -> c6d9a34

## Security
- `.gitignore` covers .env*, *.pem, *.key, node_modules, build output, Flutter artifacts. `local-demo/.gitignore` covers node_modules/ and demo-data/.
- Current-file secret scan: no private keys/tokens found. Firebase client API key in google-services.json/backend.dart is public client config; restrict the key and review the GitHub alert.
- Git history secret scanning: not yet independently verified.

## Architecture
- Canonical app `local-demo/`: persistent Node http server (server.mjs), PGlite with local filesystem storage ./demo-data.
- Not compatible with Vercel serverless as-is. Deployment decision: Railway for functional app, Vercel for marketing site. See deployment.md.

## Deferred
- Historical prototypes (prototype/, old versions): dependencies not fully inventoried; do not delete/move yet.
- Runtime baseline smoke test: pending.
