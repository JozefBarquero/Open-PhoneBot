import type { DeliveryStatus, TargetType, TriggerType } from '@/core/native/phonebot';
import type { TranslationKey, Translator } from '@/i18n/types';

export const TRIGGER_LABEL_KEYS: Record<TriggerType, TranslationKey> = {
  battery_low: 'trigger.battery_low.label',
  battery_full: 'trigger.battery_full.label',
  charger_connected: 'trigger.charger_connected.label',
  charger_disconnected: 'trigger.charger_disconnected.label',
  wifi_connected: 'trigger.wifi_connected.label',
  wifi_disconnected: 'trigger.wifi_disconnected.label',
  notification: 'trigger.notification.label',
  boot: 'trigger.boot.label',
};

export const TRIGGER_DESCRIPTION_KEYS: Record<TriggerType, TranslationKey> = {
  battery_low: 'trigger.battery_low.description',
  battery_full: 'trigger.battery_full.description',
  charger_connected: 'trigger.charger_connected.description',
  charger_disconnected: 'trigger.charger_disconnected.description',
  wifi_connected: 'trigger.wifi_connected.description',
  wifi_disconnected: 'trigger.wifi_disconnected.description',
  notification: 'trigger.notification.description',
  boot: 'trigger.boot.description',
};

export const TARGET_LABEL_KEYS: Record<TargetType, TranslationKey> = {
  telegram: 'targetType.telegram.label',
  ntfy: 'targetType.ntfy.label',
  smtp: 'targetType.smtp.label',
  webhook: 'targetType.webhook.label',
};

export const TARGET_DESCRIPTION_KEYS: Record<TargetType, TranslationKey> = {
  telegram: 'targetType.telegram.description',
  ntfy: 'targetType.ntfy.description',
  smtp: 'targetType.smtp.description',
  webhook: 'targetType.webhook.description',
};

export const STATUS_LABEL_KEYS: Record<DeliveryStatus, TranslationKey> = {
  pending: 'status.pending',
  sending: 'status.sending',
  sent: 'status.sent',
  failed: 'status.failed',
  dead: 'status.dead',
};

export const STATUS_TONES: Record<
  DeliveryStatus,
  'ok' | 'warning' | 'error' | 'disabled'
> = {
  pending: 'warning',
  sending: 'warning',
  sent: 'ok',
  failed: 'warning',
  dead: 'error',
};

export function triggerLabel(t: Translator, type: TriggerType): string {
  return t(TRIGGER_LABEL_KEYS[type]);
}

export function triggerDescription(t: Translator, type: TriggerType): string {
  return t(TRIGGER_DESCRIPTION_KEYS[type]);
}

export function targetLabel(t: Translator, type: TargetType): string {
  return t(TARGET_LABEL_KEYS[type]);
}

export function targetDescription(t: Translator, type: TargetType): string {
  return t(TARGET_DESCRIPTION_KEYS[type]);
}

export function statusLabel(t: Translator, status: DeliveryStatus): string {
  return t(STATUS_LABEL_KEYS[status]);
}

export const TRIGGER_TYPES = [
  'battery_low',
  'battery_full',
  'charger_connected',
  'charger_disconnected',
  'wifi_connected',
  'wifi_disconnected',
  'notification',
  'boot',
] as const;

export const TARGET_TYPES = ['telegram', 'ntfy', 'smtp', 'webhook'] as const;
