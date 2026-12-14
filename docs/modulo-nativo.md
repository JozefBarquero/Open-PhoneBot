# API del módulo nativo `PhoneBotCore`

Módulo Expo local (`modules/phonebot-core`) que expone el núcleo Kotlin a TypeScript. Solo Android.

```ts
import { PhoneBot } from '@/core/native/phonebot';
```

Todos los métodos son `async`. Los errores nativos llegan como promesas rechazadas con un mensaje en el idioma activo; los errores de validación de la configuración usan `IllegalArgumentException`.

Compatibilidad: Android 7.0 (API 24)+, New Architecture obligatoria (React Native 0.88). Requiere un development build; no existe en Expo Go.

---

## Configuración

### `setLanguage(language: NativeLanguage): Promise<void>`

Persiste `'es'` o `'en'` para la notificación del servicio y los workers que corren sin JavaScript. Actualiza el canal de notificación y la notificación persistente si el servicio está en marcha.

### `getConfig(): Promise<ConfigSnapshot>`

Devuelve reglas, destinos y plantillas desde SQLite. Es la única fuente de verdad: la UI hidrata su store con este snapshot tras cada mutación.

```ts
type ConfigSnapshot = {
  schemaVersion: number;
  rules: Rule[];
  targets: Target[];
  templates: Template[];
};
```

### `createId(): Promise<string>`

UUID v4 generado en Kotlin. Se usa para reglas, destinos y plantillas nuevas.

### `saveRule(rule: Rule): Promise<void>`

Crea o actualiza una regla. `updatedAt` lo sobrescribe el módulo; `createdAt`, `lastFiredAt` y el estado interno de histeresis se conservan si la regla ya existía. Si `enabled` es `true`, arranca el servicio de monitoreo.

Errores: falta `id` o `triggerType`.

### `deleteRule(id: string): Promise<void>`

Borra la regla. No borra las plantillas ni los destinos asociados.

### `setRuleEnabled(id: string, enabled: boolean): Promise<void>`

Activa o desactiva sin tocar el resto. Activar arranca el servicio.

### `saveTarget(target: Target): Promise<void>`

Crea o actualiza un destino. El campo `hasSecret` del payload se ignora; el módulo lo calcula desde el almacén cifrado.

### `deleteTarget(id: string): Promise<void>`

Borra el destino, sus credenciales y las filas de outbox pendientes que le apuntaban.

### `setTargetEnabled(id: string, enabled: boolean): Promise<void>`

Activa o desactiva un destino. Los envíos a un destino desactivado se marcan como `dead` sin llamar a la red.

### `saveTemplate(template: Template): Promise<void>`

Crea o actualiza una plantilla. `variables` es informativo; el renderizador trabaja sobre `body`.

### `deleteTemplate(id: string): Promise<void>`

Borra la plantilla.

---

## Credenciales

Los secretos se guardan en `EncryptedSharedPreferences` (AES256-GCM con clave del Keystore) y **nunca** se devuelven a JavaScript.

### `setSecret(targetId: string, field: SecretField, value: string): Promise<void>`

Guarda o actualiza una credencial. Un `value` vacío borra la credencial existente.

```ts
type SecretField = 'token' | 'password' | 'authorization';
```

| Tipo de destino | Campo |
|---|---|
| `telegram` | `token` |
| `ntfy` | `token` (opcional) |
| `smtp` | `password` |
| `webhook` | `authorization` (opcional) |

### `hasSecret(targetId: string, field: SecretField): Promise<boolean>`

Indica si existe una credencial. Es la única lectura posible.

---

## Monitoreo y permisos

### `startMonitoring(): Promise<ServiceState>`

Arranca el foreground service (`specialUse`). Devuelve el estado inmediatamente después de la llamada; comprueba `running` porque Android 12+ puede rechazar el arranque en segundo plano.

### `stopMonitoring(): Promise<ServiceState>`

Detiene el servicio. Las reglas siguen guardadas y el servicio volverá a arrancar cuando la app se abra o un receptor de cargador/arranque lo reactive.

### `getServiceState(): Promise<ServiceState>`

```ts
type ServiceState = {
  running: boolean;
  startedAt: string | null;      // ISO 8601
  lastHeartbeatAt: string | null; // ISO 8601, cada 15 min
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

`nearbyWifi` comprueba `NEARBY_WIFI_DEVICES` en Android 13+ y `ACCESS_FINE_LOCATION` por debajo.

### `openSystemSettings(target: SystemSettingsTarget): Promise<void>`

```ts
type SystemSettingsTarget =
  | 'notification-listener'
  | 'battery-optimization'
  | 'app-notifications'
  | 'app-details'
  | 'wifi';
```

Abre la pantalla de ajustes correspondiente. Lanza si la actividad no existe en el dispositivo.

---

## Envíos

### `testTarget(targetId: string): Promise<TestTargetResult>`

Envía un mensaje de prueba real, sin pasar por la outbox ni por las reglas. No escribe en el registro de entregas.

```ts
type TestTargetResult = {
  ok: boolean;
  httpStatus: number | null; // null en SMTP
  latencyMs: number;
  errorMessage: string | null;
};
```

### `retryDelivery(logId: string): Promise<TestTargetResult>`

Reencola el payload exacto de un envío anterior y lo intenta de inmediato. Crea una fila nueva en el registro; la original no se modifica. Lanza si el registro no existe o no tiene payload.

### `getLogs(query: LogsQuery): Promise<LogsPage>`

```ts
type LogsQuery = {
  limit: number;            // 1..200
  cursor?: string | null;   // createdAt del último registro de la página anterior
  status?: DeliveryStatus | null;
  ruleId?: string | null;
};

type LogsPage = { entries: LogEntry[]; nextCursor: string | null };
```

`nextCursor` es `null` cuando no quedan páginas.

### `getLog(id: string): Promise<LogEntry | null>`

Devuelve un registro concreto o `null` si ya no existe (por ejemplo, tras borrar el historial).

### `clearLogs(): Promise<void>`

Borra todo el historial de entregas.

### `getInstalledApps(): Promise<InstalledApp[]>`

Apps con icono en el lanzador, ordenadas por nombre. La visibilidad está acotada por el bloque `<queries>` del manifiesto; **no** se usa `QUERY_ALL_PACKAGES`.

```ts
type InstalledApp = { packageName: string; label: string };
```

---

## Eventos

Se declaran cuatro, pero solo dos se emiten hoy:

| Evento | ¿Se emite? | Payload | Cuándo |
|---|---|---|---|
| `onEventDetected` | Sí | `DetectedEvent` | Nada más detectar un evento, antes de evaluar reglas |
| `onDeliveryFinished` | Sí | `DeliveryResult` | Tras cada intento de entrega (incluidos los fallidos) |
| `onServiceStateChanged` | No (reservado) | `ServiceState` | — |
| `onPermissionChanged` | No (reservado) | `PermissionState` | — |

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

Los eventos solo se reenvían mientras haya al menos un listener en JS (`OnStartObserving`/`OnStopObserving`); con la app cerrada no hay puente y no se toca ningún contexto React destruido.

Ejemplo de suscripción:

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

## Tipos principales

```ts
type TriggerType =
  | 'battery_low' | 'battery_full'
  | 'charger_connected' | 'charger_disconnected'
  | 'wifi_connected' | 'wifi_disconnected'
  | 'notification' | 'boot';

type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'dead';
```

El contrato completo, con las configuraciones por disparador y por canal, vive en `modules/phonebot-core/src/PhoneBotCore.types.ts` y es la referencia que consumen tanto la app como el módulo.

---

## Notas de comportamiento

- **Secretos**: no hay `getSecret`. La UI solo sabe si existe.
- **Reintentos**: la outbox usa backoff 30 s → 2 min → 10 min → 30 min → 2 h → 6 h (6 intentos). Un 4xx distinto de 408/429 no se reintenta.
- **Límites**: Telegram y ntfy recortan a 4096 caracteres, Discord a 2000 y Slack a 4000. El preview de la app avisa antes.
- **Desfase de reloj**: los timestamps son ISO 8601 en UTC generados en el dispositivo.
