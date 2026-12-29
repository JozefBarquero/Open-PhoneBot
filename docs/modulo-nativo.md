# Native module API `PhoneBotCore`

Local Expo module (`modules/phonebot-core`) that exposes the Kotlin core to TypeScript. Android only.

```ts
import { PhoneBot } from '@/core/native/phonebot';
```

All methods are `async`. Native errors arrive as rejected promises with a message in the active language; configuration validation errors use `IllegalArgumentException`.

Compatibility: Android 7.0 (API 24)+, mandatory New Architecture (React Native 0.88). Requires a development build; it does not exist in Expo Go.

---

## Configuration

### `setLanguage(language: NativeLanguage): Promise<void>`

Persists `'es'` or `'en'` for the service notification and workers that run without JavaScript. Updates the notification channel and the persistent notification if the service is running.

### `getConfig(): Promise<ConfigSnapshot>`

Returns rules, destinations and templates from SQLite. It is the single source of truth: the UI hydrates its store with this snapshot after every mutation.

```ts
type ConfigSnapshot = {
  schemaVersion: number;
  rules: Rule[];
  targets: Target[];
  templates: Template[];
};
```

### `createId(): Promise<string>`

UUID v4 generated in Kotlin. Used for new rules, destinations and templates.

### `saveRule(rule: Rule): Promise<void>`

Creates or updates a rule. `updatedAt` is overwritten by the module; `createdAt`, `lastFiredAt` and the internal hysteresis state are preserved if the rule already existed. If `enabled` is `true`, starts the monitoring service.

Errors: missing `id` or `triggerType`.

### `deleteRule(id: string): Promise<void>`

Deletes the rule. Does not delete associated templates or destinations.

### `setRuleEnabled(id: string, enabled: boolean): Promise<void>`

Enables or disables the rule without touching anything else. Enabling starts the service.

### `saveTarget(target: Target): Promise<void>`

Creates or updates a destination. The `hasSecret` field in the payload is ignored; the module computes it from the encrypted store.

Errors: missing `id` or `type`.

### `deleteTarget(id: string): Promise<void>`

Deletes the destination, its credentials and the outbox rows pointing to it.

### `setTargetEnabled(id: string, enabled: boolean): Promise<void>`

Enables or disables a destination. Deliveries to a disabled destination are marked `dead` without calling the network.

### `saveTemplate(template: Template): Promise<void>`

Creates or updates a template. `variables` is informational; the renderer works on `body`.

Errors: missing `id`.

### `deleteTemplate(id: string): Promise<void>`

Deletes the template.

---

## Credentials

Secrets are stored encrypted with AES-256-GCM in the app's own preferences using an Android Keystore key and are **never** returned to JavaScript.

### `setSecret(targetId: string, field: SecretField, value: string): Promise<void>`

Stores or updates a credential. An empty `value` deletes the existing credential.

```ts
type SecretField = 'token' | 'password' | 'authorization';
```

| Destination type | Field |
|---|---|
| `telegram` | `token` |
| `ntfy` | `token` (optional) |
| `smtp` | `password` |
| `webhook` | `authorization` (optional) |

### `hasSecret(targetId: string, field: SecretField): Promise<boolean>`

Reports whether a credential exists. It is the only possible read.

---

## Monitoring and permissions

### `startMonitoring(): Promise<ServiceState>`

Starts the foreground service (`specialUse`). Startup is asynchronous: `running` reflects the real state of the service process and may still be `false` right after the call (Android 12+ can also reject a background start).

### `stopMonitoring(): Promise<ServiceState>`

Stops the service. Rules remain saved; the service starts again when a rule is saved or enabled, or when a charger/boot receiver reactivates it.

### `getServiceState(): Promise<ServiceState>`

```ts
type ServiceState = {
  running: boolean;
  startedAt: string | null;      // ISO 8601
  lastHeartbeatAt: string | null; // ISO 8601, every 15 min
  manufacturer: string;           // Build.MANUFACTURER
};
```

### `getPermissionState(): Promise<PermissionState>`

```ts
type PermissionState = {
  notifications: boolean;
  notificationListener: boolean;
  batteryOptimizationsIgnored: boolean;
  nearbyWifi: boolean;
};
```

`nearbyWifi` checks `NEARBY_WIFI_DEVICES` on Android 13+ and `ACCESS_FINE_LOCATION` below that.

### `openSystemSettings(target: SystemSettingsTarget): Promise<void>`

```ts
type SystemSettingsTarget =
  | 'notification-listener'
  | 'battery-optimization'
  | 'app-notifications'
  | 'app-details'
  | 'wifi';
```

Opens the corresponding settings screen. Throws if the activity does not exist on the device.

---

## Deliveries

### `testTarget(targetId: string): Promise<TestTargetResult>`

Sends a real test message, bypassing the outbox and rules. Does not write to the delivery log.

```ts
type TestTargetResult = {
  ok: boolean;
  httpStatus: number | null; // null for SMTP
  latencyMs: number;
  errorMessage: string | null;
};
```

### `retryDelivery(logId: string): Promise<TestTargetResult>`

Re-enqueues the exact payload of a previous delivery and attempts it immediately. Creates a new row in the log; the original is not modified. Throws if the log entry does not exist or is missing its destination or payload.

### `getLogs(query: LogsQuery): Promise<LogsPage>`

```ts
type LogsQuery = {
  limit: number;            // 1..200
  cursor?: string | null;   // opaque token returned as nextCursor
  status?: DeliveryStatus | null;
  ruleId?: string | null;
};

type LogsPage = { entries: LogEntry[]; nextCursor: string | null };
```

`nextCursor` is `null` when the page has fewer than `limit` entries.

### `getLog(id: string): Promise<LogEntry | null>`

Returns a specific log entry or `null` if it no longer exists (for example, after clearing the log).

### `clearLogs(): Promise<void>`

Clears the entire delivery log.

### `copySensitiveText(text: string): Promise<void>`

Copies text to the clipboard marked as sensitive (`ClipDescription.EXTRA_IS_SENSITIVE` on Android 13+), so the system does not show it in the preview.

### `getInstalledApps(): Promise<InstalledApp[]>`

Apps with a launcher icon, sorted by name. Visibility is scoped by the manifest's `<queries>` block; `QUERY_ALL_PACKAGES` is **not** used.

```ts
type InstalledApp = { packageName: string; label: string };
```

---

## Events

Four are declared, but only two are emitted today:

| Event | Emitted? | Payload | When |
|---|---|---|---|
| `onEventDetected` | Yes | `DetectedEvent` | As soon as an applicable event is detected (for notifications, only after passing the allowed apps list), before evaluating rules |
| `onDeliveryFinished` | Yes | `DeliveryResult` | After every delivery attempt from the outbox (including failures and manual retries); `testTarget` does not emit it |
| `onServiceStateChanged` | No (reserved) | `ServiceState` | — |
| `onPermissionChanged` | No (reserved) | `PermissionState` | — |

```ts
type DetectedEvent = {
  id: string;
  triggerType: TriggerType;
  detectedAt: string;
  payload: Record<string, string | number | boolean | null>;
};

type DeliveryResult = {
  id: string;
  eventId: string;
  ruleId: string;
  targetId: string;
  status: DeliveryStatus;
  httpStatus: number | null;
  latencyMs: number | null;
  attempts: number;
  errorMessage: string | null;
  finishedAt: string;
};
```

Events are only forwarded while at least one JS listener is attached (`OnStartObserving`/`OnStopObserving`); with the app closed there is no bridge and no destroyed React context is touched.

Subscription example:

```ts
import { useEffect } from 'react';
import { PhoneBot } from '@/core/native/phonebot';

function useDeliveries(onDelivery: (result: DeliveryResult) => void) {
  useEffect(() => {
    const subscription = PhoneBot.addListener('onDeliveryFinished', onDelivery);
    return () => subscription.remove();
  }, [onDelivery]);
}
```

---

## Main types

```ts
type TriggerType =
  | 'battery_low' | 'battery_full'
  | 'charger_connected' | 'charger_disconnected'
  | 'wifi_connected' | 'wifi_disconnected'
  | 'notification' | 'boot';

type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'dead';
```

The full contract, including per-trigger and per-channel configurations, lives in `modules/phonebot-core/src/PhoneBotCore.types.ts` and is the reference consumed by both the app and the module.

---

## Behavior notes

- **Retries**: the outbox uses backoff 30 s → 2 min → 10 min → 30 min → 2 h → 6 h (6 attempts). A 4xx other than 408/429 is not retried.
- **Limits**: the app preview warns starting at 4096 characters (Telegram, ntfy), 4000 (Slack), 2000 (Discord), 8000 (generic webhook) and 100,000 (SMTP). Native delivery only truncates Telegram and ntfy to 4096, Discord to 2000 and Slack to 4000.
- **Clock skew**: timestamps exposed by the API are ISO 8601 in UTC generated on the device; the `getLogs` cursor is opaque.
