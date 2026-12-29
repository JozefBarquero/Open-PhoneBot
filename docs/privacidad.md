# Privacy Policy for Open-PhoneBot

**Last updated:** December 29, 2026

Open-PhoneBot is an open-source application that forwards events from your Android phone to destinations you choose. This policy describes what data the app processes and what it does with it.

## Summary

- The app **has no servers of its own**, no accounts, no analytics and no advertising.
- Data is read and processed **on your device**.
- Messages are sent **only** to the destinations you configure (Telegram, ntfy, SMTP or webhook).
- Credentials are stored **encrypted** with the Android Keystore and never shown back.

## What data the app processes

Only when you enable a rule for it:

| Data | Source | Use |
|---|---|---|
| Battery level and charging state | Android system | Battery triggers |
| Charger connected and disconnected | Android system | Charger triggers |
| Wi-Fi network name (SSID) | Android system | Wi-Fi triggers |
| Device boot | Android system | Boot trigger |
| Notification title and text | `NotificationListenerService`; the system delivers all of them and the app immediately discards those from apps you did not select | Notification trigger |
| Device manufacturer and model | Android system | `{{dispositivo}}` variable and per-manufacturer battery guide |
| Date and time | Device clock | `{{fecha}}` and `{{hora}}` variables |

The app **does not** read SMS, **does not** access the call log, **does not** use the accessibility service and **does not** request `QUERY_ALL_PACKAGES`. The app selector only sees launchable apps with an icon, thanks to a scoped manifest query.

## Where data is stored

Everything is stored **locally** on the phone. Android automatic backup is disabled for this app:

- **Configuration** (rules, destinations, templates) in a private app SQLite database. Sensitive columns are encrypted with an Android Keystore key.
- **Credentials** (Telegram token, SMTP password, authorization header) in the app's own preference store encrypted with AES-256-GCM and an Android Keystore key.
- **Delivery log**: up to 500 entries. Each stores the full rendered message, encrypted, so delivery can be retried, plus a 200-character preview with secrets redacted that is shown in the UI. You can clear the entire log in **Settings → Advanced**.

Nothing is sent to Open-PhoneBot or to third parties other than the destinations you configure.

## Where data travels

When a rule runs, the rendered message is sent to the configured destination:

- **Telegram**: `api.telegram.org`. Telegram's privacy policy applies.
- **ntfy**: the server you specify (`ntfy.sh` or your own). That server's policy applies.
- **SMTP**: the mail server you configure. Your provider's policy applies.
- **Webhook**: the URL you specify. The receiving service's policy applies.

The app requires `https://` for HTTP destinations (ntfy and webhook). If you use a self-hosted server, configure it with TLS; traffic never travels unencrypted.

## Permissions

| Permission | Purpose |
|---|---|
| `POST_NOTIFICATIONS` | Show the service notification in the status bar |
| `BIND_NOTIFICATION_LISTENER_SERVICE` | Receive notifications from the selected apps |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE` | Keep the monitoring service in the foreground |
| — (opens battery optimization settings; no permission requested) | Prevent Android from sleeping the process |
| `NEARBY_WIFI_DEVICES` / `ACCESS_FINE_LOCATION` (≤ Android 12) | Read the SSID |
| `ACCESS_WIFI_STATE` | Read the current Wi-Fi connection |
| `RECEIVE_BOOT_COMPLETED` | Resume monitoring after a reboot |
| `INTERNET`, `ACCESS_NETWORK_STATE` | Send messages and respect network constraints |
| `WAKE_LOCK` | Finish background deliveries |

The release build removes optional permissions added by the Expo template (storage, overlay,
biometrics and `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`). You can revoke any permission from
Android settings: the app will still open, but features that depend on that permission will
stop working.

## Retention and deletion

- Logs are automatically trimmed to the 500 most recent entries and you can clear them at any time.
- Uninstalling the app deletes the database, credentials and history.
- Deleting a destination removes its credentials and queued deliveries pointing to it.

## Children

The app is not directed at children under 13 and does not collect personal data centrally.

## Changes

If this policy changes, the date at the top will be updated and the new version will be published with the app.

## Contact

Source code is at [github.com/JozefBarquero/Open-PhoneBot](https://github.com/JozefBarquero/Open-PhoneBot). For privacy questions, open a [GitHub issue](https://github.com/JozefBarquero/Open-PhoneBot/issues).
