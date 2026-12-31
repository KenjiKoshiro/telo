#!/usr/bin/env python3
"""Repackage TELO Capacitor APK with correct compression, then align+sign.

Root cause of "App not installed" (2026-12-31): the manual packaging zipped
EVERY entry with ZIP_DEFLATED, including resources.arsc. For targetSdk >= 30
(Android 11+), resources.arsc must be stored uncompressed and 4-byte aligned;
otherwise install fails with INSTALL_PARSE_FAILED_RESOURCES_ARSC_COMPRESSED,
shown to the user only as "App not installed."

This script takes the original APK's entries (dropping the old v1 signature
files), stores resources.arsc / *.png / *.so uncompressed (matching AGP),
deflates the rest, zipaligns (-p for .so page alignment), and re-signs with
the same debug keystore used for v1.

On a normal machine prefer: cd android && ./gradlew assembleDebug
"""
import pathlib, subprocess, sys, zipfile

HOME = pathlib.Path.home()
TOOLS = HOME / "workspace/.telo-tools"
BT = TOOLS / "android-sdk/build-tools/35.0.0"
SRC = HOME / "workspace/your_files/telo-capacitor/telo.apk"
OUT = HOME / "workspace/your_files/telo-capacitor/telo-v2.apk"
WORK = TOOLS / "manual-apk"
UNSIGNED = WORK / "telo-v2-unsigned.apk"
ALIGNED = WORK / "telo-v2-aligned.apk"
KEYSTORE = WORK / "debug.keystore"

def stored(name: str) -> bool:
    return (
        name == "resources.arsc"
        or name.endswith(".png")
        or (name.startswith("lib/") and name.endswith(".so"))
    )

def main() -> int:
    with zipfile.ZipFile(SRC) as zin, zipfile.ZipFile(UNSIGNED, "w") as zout:
        for info in zin.infolist():
            name = info.filename
            if name in ("META-INF/MANIFEST.MF",) or (
                name.startswith("META-INF/")
                and name.rsplit(".", 1)[-1] in ("SF", "RSA", "DSA", "EC")
            ):
                continue  # old signature; apksigner re-creates it
            method = zipfile.ZIP_STORED if stored(name) else zipfile.ZIP_DEFLATED
            zi = zipfile.ZipInfo(name, date_time=info.date_time)
            zi.compress_type = method
            zi.external_attr = info.external_attr
            zout.writestr(zi, zin.read(name))
    subprocess.run([str(BT / "zipalign"), "-f", "-p", "4",
                    str(UNSIGNED), str(ALIGNED)], check=True)
    subprocess.run([str(BT / "apksigner"), "sign",
                    "--ks", str(KEYSTORE),
                    "--ks-pass", "pass:android", "--key-pass", "pass:android",
                    "--v1-signing-enabled", "true",
                    "--v2-signing-enabled", "true",
                    "--v3-signing-enabled", "true",
                    "--out", str(OUT), str(ALIGNED)], check=True)
    subprocess.run([str(BT / "apksigner"), "verify", "--verbose", str(OUT)],
                   check=True)
    subprocess.run([str(BT / "zipalign"), "-c", "-p", "4", str(OUT)], check=True)
    print("APK", OUT, OUT.stat().st_size, "bytes")
    return 0

if __name__ == "__main__":
    sys.exit(main())
