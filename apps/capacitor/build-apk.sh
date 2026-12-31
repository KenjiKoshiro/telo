#!/usr/bin/env bash
# Build TELO Capacitor debug APK.
# Prereqs: JDK 21 + Android SDK (platform 35, build-tools 35) in
# ~/workspace/.telo-tools (see README.md). On a normal dev machine with
# Android Studio, just run: cd android && ./gradlew assembleDebug
set -euo pipefail
export JAVA_HOME="${JAVA_HOME:-$HOME/workspace/.telo-tools/jdk}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/workspace/.telo-tools/android-sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
# This VM's egress proxy requires auth that Java mishandles; route Java
# through the local no-auth forwarding proxy if it is running.
if (exec 3<>/dev/tcp/127.0.0.1/18080) 2>/dev/null; then
  exec 3>&- 3<&-
  export GRADLE_OPTS="-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=18080 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=18080 -Xmx1536m"
fi
cd "$(dirname "$0")/android"
echo "sdk.dir=$ANDROID_HOME" > local.properties
./gradlew --no-daemon assembleDebug "$@"
