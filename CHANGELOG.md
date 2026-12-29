# Changelog

All notable changes to Open-PhoneBot are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses
[semantic versioning](https://semver.org/).

## [1.0.1] - 2026-12-29

### Security

- The release workflow no longer exposes the keystore, its passwords or the GitHub token
  during `npm ci`; actions are pinned by SHA and credentials only exist in the build step.
- `HttpSender` no longer follows redirects automatically: it only allows same-origin
  redirects so authorization headers and the message body cannot leak.
- Configuration export hides any header not considered safe by default, along with chat IDs,
  email addresses, SSIDs and ntfy topics.
- Secrets are encrypted with AES-256-GCM and a dedicated Keystore key; the `security-crypto`
  dependency is removed and Android automatic backup is disabled. Credentials saved in the old
  format must be re-entered once.
- Better secret redaction in errors/logs (including URLs), validation of notification links
  against allowed apps, SMTP TLS adapted to the protocols supported by each Android version,
  and clipboard content marked as sensitive.
- Deep links validated with a route allowlist and UUID checks in detail screens.
- Dispatch uses atomic queue claiming and rule serialization to prevent duplicate deliveries.
- Static security scan and OSV Gradle dependency audit in `scripts/verify.sh`;
  `lintOptions.abortOnError` in the native module, updated dependencies and
  `npm audit --audit-level=high` in CI.

## [1.0.0] - 2026-12-14

### Added

- Android app (Expo SDK 58, React Native 0.88, New Architecture) with Spanish and English UI.
- Low battery triggers (15% and 30%), battery full, charger connected and disconnected,
  a specific Wi-Fi connecting or disconnecting, notification from an app and device boot.
- Message templates with variables (`{{evento}}`, `{{nivel_bateria}}`, `{{ssid}}`, `{{app_name}}`…).
- Telegram, ntfy, SMTP email and webhook destinations, with a test delivery button.
- Native Kotlin core with background detection, retries, local history, quiet hours and cooldown.
- Release APK signed with the project's own key and published on GitHub Releases alongside its
  SHA-256 checksum.
- Tag-triggered release workflow that verifies, builds and publishes the APK.

[1.0.1]: https://github.com/JozefBarquero/Open-PhoneBot/releases/tag/v1.0.1
[1.0.0]: https://github.com/JozefBarquero/Open-PhoneBot/releases/tag/v1.0.0
