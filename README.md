# Open-PhoneBot

[![CI](https://github.com/JozefBarquero/Open-PhoneBot/actions/workflows/verify.yml/badge.svg)](https://github.com/JozefBarquero/Open-PhoneBot/actions/workflows/verify.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/JozefBarquero/Open-PhoneBot)](https://github.com/JozefBarquero/Open-PhoneBot/releases)

Turns Android events (battery, charger, Wi-Fi, boot and notifications from other apps) into messages sent to **Telegram**, **ntfy**, **SMTP email** or a **webhook**.

Monitoring and delivery run on the phone. There are no Open-PhoneBot servers in between, and messages only go to the destinations you configure.

- Expo SDK 58 app (React Native 0.88, New Architecture) for the UI.
- Local Kotlin native module for detection, template rendering, delivery, retries and logging.
- Delivery keeps working with the app closed and the process in the background.

## Download

Get the latest APK from [GitHub Releases](https://github.com/JozefBarquero/Open-PhoneBot/releases). The app is Android-only; allow "install unknown apps" the first time.

After installing, check the Android 13+ restricted settings notice under [Permissions and why](#permissions-and-why).

## Features

| Trigger | Example use |
|---|---|
| Low battery (15% or 30%) | Get notified when a family member's phone is running out of battery |
| Battery full | Know when you can unplug the charger |
| Charger connected / disconnected | Log when the phone is plugged in |
| Specific Wi-Fi connected / disconnected | Know when someone arrives or leaves home |
| Notification from an app | Forward alerts from WhatsApp, Telegram or your home automation app |
| Device boot | Confirm the phone turned on again |

Each rule combines a trigger with a **template** (`{{evento}}`, `{{nivel_bateria}}`, `{{ssid}}`, `{{app_name}}`…) and one or more destinations.

**Out of scope by design:** reading SMS, call logs, accessibility services and `QUERY_ALL_PACKAGES`.

## Languages

The UI and service notification are available in **Spanish** and **English**. The app follows the system language and falls back to English when the device uses an untranslated language. You can change it in **Settings → Language** or during onboarding.

Want to add a language? Follow the [translation guide](docs/traducciones.md).

## Requirements

| Tool | Version |
|---|---|
| Node.js | 22.13 or later (Expo SDK 58 supported release lines) |
| JDK | 17 or 21 |
| Android SDK | platform 37.0, build-tools 37.0.0, NDK 27.1.12297006 |
| Device / emulator | Android 7.0 (API 24) or later, arm64 recommended |

The app uses its own native module, so it **does not run in Expo Go**. Use a development build or install the APK published on GitHub Releases.

## Development setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/JozefBarquero/Open-PhoneBot.git
cd Open-PhoneBot
npm ci
```

Generate the Android project only if `android/` does not exist (it is generated code, not edited by hand):

```bash
npx expo prebuild --platform android
```

If Gradle cannot find your SDK, create `android/local.properties`:

```properties
sdk.dir=/path/to/Android/Sdk
```

Build, install and start Metro on a connected device:

```bash
npx expo run:android
```

For JS/TS-only changes on an already installed development build:

```bash
npx expo start --dev-client
```

To build a locally signed release APK you need the project keystore and `secrets/keystore.properties` (not versioned):

```bash
bash scripts/build-release-apk.sh
```

The signing, publishing and verification process is documented in [`docs/firma-y-release.md`](docs/firma-y-release.md).

## Destinations

### Telegram

1. Talk to [@BotFather](https://t.me/BotFather), send `/newbot` and save the **token**.
2. Message your bot, then open [@userinfobot](https://t.me/userinfobot) to get your **chat ID**, or use `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`.
3. In the app: **Destinations → New → Telegram**, paste the chat ID and token, then tap **Send test**.

The token is stored encrypted with the Android Keystore and never shown again. In HTML mode the app escapes the text so templates cannot break message parsing.

### ntfy

1. Use `https://ntfy.sh` or your own server.
2. Pick a **topic** (channel) and subscribe from the ntfy app or with `curl -s https://ntfy.sh/YOUR_TOPIC/json`.
3. In the app: **Destinations → New → ntfy**, set the server and topic. The token is optional.

Quick test from a computer:

```bash
curl -d "Hello from Open-PhoneBot" https://ntfy.sh/YOUR_TOPIC
```

### Email (SMTP)

1. Use an **app password**, not your regular account password.
2. Typical values: host `smtp.example.com`, port `587` with STARTTLS (or `465` with SSL), username and sender.
3. In the app: **Destinations → New → Email (SMTP)**, fill in the fields and send a test.

Separate multiple recipients with commas. The subject supports template variables (`{{evento}}`).

### Webhook

1. Create an endpoint that accepts `POST` or `PUT` (Discord, Slack, Home Assistant, n8n…).
2. In the app choose the preset: **Text**, **Discord** (`{"content": …}`) or **Slack** (`{"text": …}`).
3. If the endpoint requires authentication, enter the full header in **Authorization header** (`Bearer …`, `Basic …`…).

The app requires `https://` for ntfy and webhooks. Self-hosted servers must use TLS.

## Permissions and why

| Permission | Use | What happens if it is missing |
|---|---|---|
| Notifications (`POST_NOTIFICATIONS`) | Persistent service notification | The service runs, but you cannot see its status |
| Notification access | Forward notifications from other apps | The notification trigger receives nothing |
| Battery settings (manual) | Opens the battery optimization screen so you can disable the restriction | Events are lost when the system enters Doze |
| Nearby Wi-Fi (`NEARBY_WIFI_DEVICES`) | Read the SSID | Wi-Fi rules cannot be evaluated |
| Boot (`RECEIVE_BOOT_COMPLETED`) | Restart monitoring after a reboot | The app must be opened after rebooting |

If you installed the APK manually, Android 13+ blocks notification access: **Settings → Apps → Open-PhoneBot → ⋮ → Allow restricted settings**.

The app includes per-manufacturer guidance (Xiaomi, Samsung, Huawei, OPPO/Realme, Vivo and stock Android) in **Settings → Battery by manufacturer**. On MIUI, One UI or ColorOS, disabling battery optimization alone is not enough.

Full permission details are in [`docs/privacidad.md`](docs/privacidad.md).

## How it works

```
Broadcast / NotificationListenerService
        │
        ▼
TriggerMatcher (threshold, SSID, filters, cooldown, quiet hours)
        │
        ▼
TemplateRenderer ({{variables}})  ──►  SQLite outbox
        │
        ▼
DispatchEngine ──► Telegram / ntfy / SMTP / webhook
        │
        ├─ success ──► delivery_log
        └─ failure ──► WorkManager (30 s → 2 min → 10 min → 30 min → 2 h → 6 h)
```

- **Configuration lives in Kotlin** (SQLite with encrypted sensitive columns + a dedicated credential store encrypted with AES-256-GCM using the Android Keystore). The UI reads a snapshot and every mutation is written by the module; Zustand only caches it.
- **The outbox is written before the first attempt**, so a forced close does not lose the message: the worker retries it.
- **Templates are rendered in Kotlin**. `shared/template-fixtures.json` feeds both Jest and JUnit tests, so the app preview and real delivery cannot diverge without breaking the build.
- **Secrets never return to JS**: the module only exposes `hasSecret`.

### Layout

```
src/app/                 Expo Router routes (screens)
src/core/                stores, hooks, theme, formatting, module access
src/features/            rules, destinations, templates, logs, onboarding
src/i18n/                language catalogs and translation hook
modules/phonebot-core/   local Expo module
  android/               Kotlin: config, crypto, db, engine, channels, runtime, service, triggers
  src/                   TypeScript module contract
shared/                  TS ↔ Kotlin fixtures
docs/                    API, privacy, signing, translations, device tests
```

The module API is documented in [`docs/modulo-nativo.md`](docs/modulo-nativo.md).

## Tests

```bash
bash scripts/verify.sh
```

The script runs the security configuration check, static scan, OSV audit of Gradle dependencies, typecheck, lint, Jest and the Kotlin JVM tests. It requires a generated `android/` project and network access for the OSV audit.

Individual checks:

```bash
npm run typecheck
npm run lint
npm test

# Native tests (JVM, no emulator)
cd android && ./gradlew :phonebot-core:testDebugUnitTest
```

Native tests cover battery hysteresis, the Wi-Fi and notification matcher, quiet hours, cooldown, the retry policy, the HTTP channels against a real `MockWebServer`, redirect handling and SMTP TLS settings.

The on-device checklist (real events, Doze, force-closed app) is in [`docs/pruebas-en-dispositivo.md`](docs/pruebas-en-dispositivo.md).

## Privacy

The app has no servers, accounts or analytics of its own. Events are read on the device and sent only to the destinations you configure. The history keeps a redacted 200-character preview and stores the full message encrypted so it can be retried; you can clear it in **Settings → Advanced**.

Full policy in [`docs/privacidad.md`](docs/privacidad.md).

## Troubleshooting

**Notifications stop arriving.** Check **Settings → Battery by manufacturer** and confirm the dashboard shows the service as **Running**. On MIUI, block the app card in Recents.

**"Missing token" even though I saved it.** Secrets are saved when you press Save; if you changed destination afterwards, re-enter it. You can verify with **Send test**.

**The webhook does not arrive.** Check that the URL starts with `https://` and that the server is reachable from the phone.

**Notification access cannot be enabled.** Android 13+ restricts apps installed manually; enable **Allow restricted settings** in the app settings.

Something else? Open a [GitHub issue](https://github.com/JozefBarquero/Open-PhoneBot/issues).

## Author

**Jozef Barquero** — [Blunnix.com](https://blunnix.com)

## License

MIT © 2026 Jozef Barquero (Blunnix). See [`LICENSE`](LICENSE).

Third-party dependency licenses are listed in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
