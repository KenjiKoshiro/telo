# TELO Capacitor (remote-wrap Android prototype)

Capacitor 7 shell that loads the live TELO demo
(`https://telo-production.up.railway.app`) via `server.url`, so API calls,
`/settings.js` and Privy origin checks stay same-origin. No UI/theme change,
no bundled web app. Offline does not work; if Railway is down, the app is down.

- appId: `app.telo.demo`, appName: `TELO`, Android only, debug APK sideload.
- `server.allowNavigation`: TELO host + `*.privy.io` stay in the WebView.
  Other hosts (Arbiscan, Kleros) are opened in the system browser by
  Capacitor's native `Bridge.launchIntent` (ACTION_VIEW). The
  `@capacitor/browser` plugin is not used: the remote page cannot call
  bundled JS plugins, and native external-intent handling covers links.
- `www/index.html` is only a fallback/loading page if the remote URL fails.

## Build (normal dev machine / Android Studio)

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Requires JDK 21 + Android SDK platform 35 / build-tools 35.

## Build (this VM)

Gradle cannot finish `assembleDebug` in this VM: its worker daemon needs
loopback TCP, which is blocked for Java here (other_tcp deny), and Java
cannot use the egress proxy directly. The delivered debug APK was packaged
with a manual fallback (AGP merged manifest/resources + javac + d8 +
zipalign + apksigner debug key) after Gradle resolved all dependencies
into a local file Maven repo. On Hein's PC / Android Studio / GitHub
Actions, the normal `./gradlew assembleDebug` path above should be used
and re-verified.

## Phone test checklist (Hein)

1. Install APK (allow install from unknown sources), open TELO.
2. Privy email login (Justin) completes inside the app.
3. PIN signing works (e.g. a small Protected Pay action).
4. Kill + reopen app: session persists or cleanly asks to log in again.
5. Arbiscan / Kleros links open in the system browser, back returns to TELO.
6. Airplane mode: error screen is understandable, recovery after reconnect.

## v2 fix (2026-12-31): "App not installed"

v1 manual packaging deflated every zip entry, including `resources.arsc`.
With targetSdk 35, Android 11+ requires `resources.arsc` stored uncompressed
and 4-byte aligned (`INSTALL_PARSE_FAILED_RESOURCES_ARSC_COMPRESSED`).
`telo-v2.apk` was repackaged with `repackage-apk.py` (arsc/png stored,
rest deflated, zipalign -p 4, same debug key, v1+v2+v3 signing verified). Hein confirmed the app works
on his phone (2026-12-31).

## In this repo

Source lives at `apps/capacitor/`. Binary assets are not committed
(launcher/splash PNGs, `gradle-wrapper.jar`, APKs, keystores — see
`.gitignore`); the GitHub Actions workflow
`.github/workflows/build-apk.yml` regenerates placeholder PNGs + the
Gradle wrapper and builds the debug APK as a downloadable artifact.
For a local build, run `npm install && npx cap sync android` first
(regenerates the Cordova plugins dir and web assets), and generate the
wrapper with `gradle wrapper --gradle-version 8.11.1` inside `android/`
if `gradle-wrapper.jar` is missing. Adaptive launcher icons
(`mipmap-anydpi-v26`) are vector XML and are committed.
