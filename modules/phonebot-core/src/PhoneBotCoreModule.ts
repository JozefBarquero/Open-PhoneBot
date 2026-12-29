import { NativeModule, requireNativeModule } from 'expo';

import type {
  ConfigSnapshot,
  InstalledApp,
  LogEntry,
  LogsPage,
  LogsQuery,
  NativeLanguage,
  PermissionState,
  PhoneBotCoreModuleEvents,
  Rule,
  SecretField,
  ServiceState,
  SystemSettingsTarget,
  Target,
  Template,
  TestTargetResult,
} from './PhoneBotCore.types';

/**
 * Native surface implemented by `PhoneBotCoreModule.kt`.
 *
 * Only methods that actually exist in Kotlin are declared here, so the
 * TypeScript layer can never call a method the binary does not provide.
 */
declare class PhoneBotCoreModule extends NativeModule<PhoneBotCoreModuleEvents> {
  /** Persists the language used by the service and background workers. */
  setLanguage(language: NativeLanguage): Promise<void>;

  getConfig(): Promise<ConfigSnapshot>;
  createId(): Promise<string>;

  saveRule(rule: Rule): Promise<void>;
  deleteRule(id: string): Promise<void>;
  setRuleEnabled(id: string, enabled: boolean): Promise<void>;

  saveTarget(target: Target): Promise<void>;
  deleteTarget(id: string): Promise<void>;
  setTargetEnabled(id: string, enabled: boolean): Promise<void>;

  saveTemplate(template: Template): Promise<void>;
  deleteTemplate(id: string): Promise<void>;

  setSecret(targetId: string, field: SecretField, value: string): Promise<void>;
  hasSecret(targetId: string, field: SecretField): Promise<boolean>;

  startMonitoring(): Promise<ServiceState>;
  stopMonitoring(): Promise<ServiceState>;
  getServiceState(): Promise<ServiceState>;
  getPermissionState(): Promise<PermissionState>;
  openSystemSettings(target: SystemSettingsTarget): Promise<void>;

  testTarget(targetId: string): Promise<TestTargetResult>;
  retryDelivery(logId: string): Promise<TestTargetResult>;

  getInstalledApps(): Promise<InstalledApp[]>;
  getLog(id: string): Promise<LogEntry | null>;
  getLogs(query: LogsQuery): Promise<LogsPage>;
  clearLogs(): Promise<void>;

  /** Copies text to the clipboard marked as sensitive (Android 13+). */
  copySensitiveText(text: string): Promise<void>;
}

export default requireNativeModule<PhoneBotCoreModule>('PhoneBotCore');
