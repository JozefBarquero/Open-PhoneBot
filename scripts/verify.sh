#!/usr/bin/env bash
# Runs every check that must pass before a build.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "== Security configuration =="
npm run security:check

echo "== Static security scan =="
npm run security:scan

echo "== Gradle dependencies =="
npm run deps:check

echo "== TypeScript =="
npm run typecheck

echo "== ESLint =="
npm run lint

echo "== Jest =="
npm test -- --silent

if [ -d "android" ]; then
  echo "== Kotlin (JVM) =="
  (cd android && ./gradlew :phonebot-core:testDebugUnitTest --console=plain --quiet)
else
  echo "== Kotlin (JVM) =="
  echo "android/ no existe todavía. Ejecuta 'npx expo prebuild --platform android'."
fi

echo "Todo en verde."
