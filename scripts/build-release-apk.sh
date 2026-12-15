#!/usr/bin/env bash
# Builds a release APK signed with the project keystore (secrets/keystore.properties).
set -euo pipefail

cd "$(dirname "$0")/.."

PROPERTIES="secrets/keystore.properties"
if [ ! -f "$PROPERTIES" ]; then
  echo "Falta $PROPERTIES. Consulta docs/firma-y-release.md." >&2
  exit 1
fi

property() {
  grep "^$1=" "$PROPERTIES" | head -n 1 | cut -d= -f2-
}

export PHONEBOT_KEYSTORE_PATH="$(property storeFile)"
export PHONEBOT_KEYSTORE_PASSWORD="$(property storePassword)"
export PHONEBOT_KEY_ALIAS="$(property keyAlias)"
export PHONEBOT_KEY_PASSWORD="$(property keyPassword)"

for name in PHONEBOT_KEYSTORE_PATH PHONEBOT_KEYSTORE_PASSWORD PHONEBOT_KEY_ALIAS PHONEBOT_KEY_PASSWORD; do
  if [ -z "${!name:-}" ]; then
    echo "Falta $name en $PROPERTIES." >&2
    exit 1
  fi
done

if [ ! -f "$PHONEBOT_KEYSTORE_PATH" ]; then
  echo "No existe el keystore: $PHONEBOT_KEYSTORE_PATH" >&2
  exit 1
fi

npx expo prebuild --platform android --no-install
(cd android && ./gradlew :app:assembleRelease --no-daemon --console=plain)

echo "APK firmado: android/app/build/outputs/apk/release/app-release.apk"
