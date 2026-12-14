/**
 * Contract shared between the JS/TS layer and the native `PhoneBotCore` module.
 *
 * Everything in this file is the source of truth for the shape of the data that
 * crosses the JS <-> Kotlin bridge. The Kotlin side returns the same field names.
 */

/** Version of the persisted configuration schema. Bump on breaking changes. */
export const CONFIG_SCHEMA_VERSION = 1 as const;

/** Language codes the native side can render without the JS engine. */
export type NativeLanguage = 'es' | 'en';

/* -------------------------------------------------------------------------- */
/* Triggers                                                                    */
/* -------------------------------------------------------------------------- */

export type TriggerType =
  | 'battery_low'
  | 'charger_connected'
  | 'charger_disconnected'
  | 'battery_full'
  | 'wifi_connected'
  | 'wifi_disconnected'
  | 'notification'
  | 'boot';

export type BatteryLowConfig = {
  /** Percentage threshold that fires the rule. */
  thresholdPercent: 15 | 30;
  /** Points the level must climb above the threshold before re-arming. */
  rearmDeltaPercent: number;
};

export type BatteryFullConfig = {
  atPercent: number;
  /** Points below the target the level must drop before re-arming. */
  rearmDeltaPercent: number;
};

export type WifiConfig = {
  ssid: string;
  matchCase: boolean;
};

export type NotificationConfig = {
  packageNames: string[];
  excludeOngoing: boolean;
  titleContains?: string;
  textContains?: string;
};

export type TriggerConfig =
  | BatteryLowConfig
  | BatteryFullConfig
  | WifiConfig
  | NotificationConfig
  | Record<string, never>;

/* -------------------------------------------------------------------------- */
/* Targets                                                                     */
/* -------------------------------------------------------------------------- */

export type TargetType = 'telegram' | 'ntfy' | 'smtp' | 'webhook';

export type TelegramParseMode = 'none' | 'HTML';

export type TelegramConfig = {
  chatId: string;
  parseMode: TelegramParseMode;
};

export type NtfyConfig = {
  serverUrl: string;
  topic: string;
  priority?: number;
  tags?: string[];
};

export type SmtpSecurity = 'starttls' | 'ssl';

export type SmtpConfig = {
  host: string;
  port: number;
  security: SmtpSecurity;
  username: string;
  from: string;
  to: string[];
  subjectTemplate: string;
};

export type WebhookPreset = 'generic' | 'discord' | 'slack';
export type HttpMethod = 'POST' | 'PUT';

export type WebhookConfig = {
  url: string;
  method: HttpMethod;
  contentType: string;
  /** Only non-secret headers live here. Secrets are stored natively. */
  headers: Record<string, string>;
  bodyTemplate: string;
  preset: WebhookPreset;
};

export type TargetConfig = TelegramConfig | NtfyConfig | SmtpConfig | WebhookConfig;

/* -------------------------------------------------------------------------- */
/* Entities                                                                    */
/* -------------------------------------------------------------------------- */

export type Rule = {
  id: string;
  name: string;
  enabled: boolean;
  triggerType: TriggerType;
  triggerConfig: TriggerConfig;
  templateId: string;
  targetIds: string[];
  cooldownSec: number;
  quietHours: { start: string; end: string } | null;
  createdAt: string;
  updatedAt: string;
  lastFiredAt: string | null;
};

export type Target = {
  id: string;
  type: TargetType;
  name: string;
  enabled: boolean;
  config: TargetConfig;
  /** True when the native secret store holds the credentials for this target. */
  hasSecret: boolean;
  createdAt: string;
};

export type Template = {
  id: string;
  name: string;
  body: string;
  variables: string[];
  createdAt: string;
};

/** Full configuration snapshot, always read from the native store. */
export type ConfigSnapshot = {
  schemaVersion: number;
  rules: Rule[];
  targets: Target[];
  templates: Template[];
};

/* -------------------------------------------------------------------------- */
/* Runtime state                                                               */
/* -------------------------------------------------------------------------- */

export type PermissionState = {
  notifications: boolean;
  notificationListener: boolean;
  batteryOptimizationsIgnored: boolean;
  nearbyWifi: boolean;
};

export type SystemSettingsTarget =
  | 'notification-listener'
  | 'battery-optimization'
  | 'app-notifications'
  | 'app-details'
  | 'wifi';

/** Credential field each channel stores in the encrypted native store. */
export type SecretField = 'token' | 'password' | 'authorization';

export type ServiceState = {
  running: boolean;
  /** ISO 8601 timestamp, or null when the service is not running. */
  startedAt: string | null;
  /** ISO 8601 timestamp of the last heartbeat written by the native service. */
  lastHeartbeatAt: string | null;
  /** `Build.MANUFACTURER`, used by the OEM battery guide. */
  manufacturer: string;
};

/* -------------------------------------------------------------------------- */
/* Events and logs                                                             */
/* -------------------------------------------------------------------------- */

export type DetectedEvent = {
  id: string;
  triggerType: TriggerType;
  detectedAt: string;
  payload: Record<string, string | number | boolean | null>;
};

export type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'dead';

export type DeliveryResult = {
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

export type LogEntry = {
  id: string;
  eventId: string;
  ruleId: string;
  targetId: string;
  triggerType: TriggerType;
  /** First 200 characters of the rendered payload, already redacted. */
  renderedPreview: string;
  status: DeliveryStatus;
  httpStatus: number | null;
  latencyMs: number | null;
  attempts: number;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
};

export type LogsQuery = {
  limit: number;
  cursor?: string | null;
  status?: DeliveryStatus | null;
  ruleId?: string | null;
};

export type LogsPage = {
  entries: LogEntry[];
  nextCursor: string | null;
};

export type TestTargetResult = {
  ok: boolean;
  httpStatus: number | null;
  latencyMs: number;
  errorMessage: string | null;
};

/** Launchable app, used to pick notification sources. */
export type InstalledApp = {
  packageName: string;
  label: string;
};

/* -------------------------------------------------------------------------- */
/* Module events                                                               */
/* -------------------------------------------------------------------------- */

export type PhoneBotCoreModuleEvents = {
  onEventDetected: (event: DetectedEvent) => void;
  onDeliveryFinished: (result: DeliveryResult) => void;
  onServiceStateChanged: (state: ServiceState) => void;
  onPermissionChanged: (state: PermissionState) => void;
};
