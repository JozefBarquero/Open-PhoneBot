# Contributing

Thanks for wanting to improve Open-PhoneBot.

## Before you start

- The app is **Android-only**. Changes for iOS or web are not accepted.
- The project uses Expo SDK 58 (React Native 0.88) and its own Kotlin native module.
- The app **does not run in Expo Go**: you need a development build.
- Do not post tokens, passwords, keystores or personal data in issues, logs or screenshots.

## Set up the environment

```bash
git clone https://github.com/JozefBarquero/Open-PhoneBot.git
cd Open-PhoneBot
npm ci
```

Generate `android/` only if it does not exist (it is generated code, not edited by hand):

```bash
npx expo prebuild --platform android
```

Full requirements in the [README](README.md#requirements).

## Check your changes

Before opening a pull request, run:

```bash
bash scripts/verify.sh
```

The script runs `security:check`, `security:scan`, the OSV audit of Gradle dependencies, TypeScript, ESLint, Jest and the Kotlin module JVM tests. It requires a generated `android/` project and network access for OSV. If you touched native code, also test the modified events on a real device.

## Style

- Strict TypeScript, no unnecessary `any`.
- React Native Paper components and theme tokens (`src/core/theme`), no hardcoded colors.
- UI strings live in `src/i18n/locales/`, never hardcoded in screens or components. To add a language, follow the [translation guide](docs/traducciones.md).
- Configuration logic lives in Kotlin; the UI must not duplicate it.
- Do not add dependencies if Expo or the native core already solve the problem.

## Pull requests

1. Open a descriptive branch (`fix/...`, `feat/...`).
2. Explain the problem and the solution.
3. Include tests when logic changes.
4. Keep the change focused; avoid unrelated refactors.
5. Make sure `scripts/verify.sh` finishes green.

By submitting a contribution you agree that it is published under the project's MIT license.
