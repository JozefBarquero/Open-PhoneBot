# Device Testing

Checklist to validate Open-PhoneBot on a real phone before publishing a release. `adb` commands assume a single connected device.

## Preparation

```bash
npx expo run:android                     # development build
# or
npx eas-cli@latest build --profile preview --platform android
```

Grant the permissions the app will request in the wizard:

```bash
adb shell pm grant com.blunnix.openphonebot android.permission.POST_NOTIFICATIONS
adb shell pm grant com.blunnix.openphonebot android.permission.NEARBY_WIFI_DEVICES
```

Notification access (requires the app to have been opened once):

```bash
adb shell cmd notification allow_listener \
  com.blunnix.openphonebot/com.blunnix.phonebot.triggers.NotificationRelay
adb shell cmd notification allow_listener   # verify it appears
```

If the device installed the app manually and the permission is missing:

> Settings → Apps → Open-PhoneBot → ⋮ → Allow restricted settings.

Prepare an HTTPS endpoint (for example `https://webhook.site`) or your own server with a valid certificate, and configure a webhook destination pointing to that URL. The app rejects `http://`.

---

## 1. Basic delivery

1. Create a webhook destination and tap **Send test**.
2. Expect `POST /hook` with the test text ("Test message from Open-PhoneBot…" in English).
3. Repeat with Telegram, ntfy and SMTP.

**Expected:** all four channels deliver and the app shows the correct status in **Logs**.

## 2. Battery and charger

With a 30% battery rule and a charger disconnected rule:

```bash
adb shell dumpsys battery set level 100     # re-arm
adb shell dumpsys battery set level 29      # should fire low battery
adb shell dumpsys battery unplug           # should fire charger disconnected
adb shell dumpsys battery set ac 1         # should fire charger connected
adb shell dumpsys battery reset
```

**Expected:** one message per event, even if you repeat the same level. A second event within the cooldown must be ignored.

## 3. App closed

With the service **Running**, close the app from Recents (swipe it away) and force the event:

```bash
adb shell dumpsys battery unplug
```

Do not use `adb shell am force-stop`: it leaves the app in a stopped state and Android will not deliver broadcasts until it is opened.

**Expected:** the alert arrives within ~5 s. If it does not, check that the service was **Running** before closing the app and check the manufacturer battery guide.

## 4. Doze and standby

```bash
adb shell dumpsys deviceidle force-idle
adb shell am set-standby-bucket com.blunnix.openphonebot rare
adb shell dumpsys battery unplug
```

Wait and check the log. Then restore:

```bash
adb shell dumpsys deviceidle unforce
adb shell am set-standby-bucket com.blunnix.openphonebot active
```

**Expected:** with the service in the foreground and the app excluded from battery optimization, events arrive late but do arrive. In deep Doze the system may batch them: that is expected.

## 5. Reboot

```bash
adb reboot
```

After booting, open the app and confirm the service is already **Running** without pressing Start, and that the boot rule sent its message.

## 6. Notifications from another app

With a notification rule for an app that appears in the selector (only apps with a launcher icon are listed), trigger a real notification from that app.

**Expected:** the alert arrives with the title and text. Persistent notifications (music, downloads) are ignored if the rule says so. `adb shell cmd notification post` posts as `com.android.shell`, which does not appear in the selector, so it cannot be used to test this flow from the UI.

## 7. Retries

1. Stop the webhook receiver.
2. Force an event (step 2).
3. **Logs** should show an attempt with status **Retrying**.
4. Start the receiver again and tap **Retry delivery** in the detail screen.

**Expected:** the message arrives with the original text. The WorkManager worker also retries on its own when the network returns.

## 8. Wi-Fi

With a rule for your network:

```bash
adb shell svc wifi disable
adb shell svc wifi enable
```

**Expected:** disconnected and connected events arrive with the correct SSID. On Android 13+ without `NEARBY_WIFI_DEVICES` the SSID will be unknown and the rule will not fire (no network should be assumed).

## 9. Icon, splash and notification

- The launcher shows the app icon (normal, adaptive and themed on Android 13+).
- The splash screen appears in light and dark mode; check it in a **release** build.
- The persistent notification uses the dedicated status icon (`ic_stat_phonebot`).

**Expected:** no generic Expo asset remains and the icon is legible at launcher size.

---

## Minimum device matrix

| Device | What it covers |
|---|---|
| Android 8 or 9 | No modern FGS or `POST_NOTIFICATIONS` restrictions |
| Android 13 | `POST_NOTIFICATIONS` and restricted settings |
| Android 15/16 | `specialUse` FGS starts and background limits |
| Xiaomi/Redmi (MIUI/HyperOS) | The most common breakage: autostart, battery saving and blocked Recents card |

## Known issues

| Symptom | Likely cause |
|---|---|
| Service shows **Stopped** after killing the app | The OEM blocked background startup; check autostart |
| No notifications from an app | Missing notification access or the app is in the exclusion list |
| `network_error` on every delivery | No network, DNS failure or the server uses an invalid certificate |
| Webhook does not arrive | URL is not `https://`, server is unreachable from the phone or returns an error |
| Messages arrive repeatedly | Multiple rules for the same event, or cooldown is 0 |
