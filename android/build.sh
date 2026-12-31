#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
J=${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
D=$(mktemp -d)
trap 'rm -rf "$D"' EXIT
mkdir "$D/classes"
if [ -n "${ECJ:-}" ]; then
 java -jar "$ECJ" -1.8 -proc:none -bootclasspath "$J" -d "$D/classes" MainActivity.java
else
 javac -source 8 -target 8 -bootclasspath "$J" -d "$D/classes" MainActivity.java
fi
"$B/d8" --min-api 26 --lib "$J" --output "$D" "$D"/classes/in/nanthish/kalvinext/*.class
"$B/aapt" package -f -M AndroidManifest.xml -S res -A ../frontend/public/guide -I "$J" -F "$D/app.apk"
(cd "$D"; zip -q app.apk classes.dex)
"$B/zipalign" -f 4 "$D/app.apk" "$D/aligned.apk"
KEY=${KEYSTORE:-$HOME/.android/kalvinext-test.jks}
if [ -z "${KEYSTORE:-}" ]; then
 mkdir -p "$(dirname "$KEY")"
 export KS_PASS=android
 if [ ! -e "$KEY" ]; then
  keytool -genkeypair -keystore "$KEY" -alias kalvinext -keyalg RSA -keysize 3072 -validity 10000 -storepass:env KS_PASS -dname "CN=KalviNext Test"
 fi
fi
"$B/apksigner" sign --ks "$KEY" --ks-pass env:KS_PASS --out KalviNext-2.1.apk "$D/aligned.apk"
"$B/apksigner" verify --verbose KalviNext-2.1.apk
"$B/aapt" dump badging KalviNext-2.1.apk
