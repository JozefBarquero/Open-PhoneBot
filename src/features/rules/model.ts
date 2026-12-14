import type {
  NotificationConfig,
  Rule,
  Template,
  TriggerConfig,
} from '@/core/native/phonebot';
import { variablesOf } from '@/features/templates/renderTemplate';

import type { RuleFormValues } from './validation';

/**
 * The trigger config is stored as opaque JSON and the TS union is not
 * discriminated at runtime, so reads go through this loose shape.
 */
type LooseTriggerConfig = {
  thresholdPercent?: number;
  rearmDeltaPercent?: number;
  atPercent?: number;
  ssid?: string;
  matchCase?: boolean;
  packageNames?: string[];
  excludeOngoing?: boolean;
  titleContains?: string;
  textContains?: string;
};

export function emptyRuleForm(defaultBody: string): RuleFormValues {
  return {
    name: '',
    enabled: true,
    triggerType: 'battery_low',
    thresholdPercent: '30',
    rearmDeltaPercent: '5',
    batteryFullPercent: '100',
    ssid: '',
    matchCase: false,
    packageNames: [],
    excludeOngoing: true,
    titleContains: '',
    textContains: '',
    body: defaultBody,
    targetIds: [],
    cooldownSec: '300',
    quietEnabled: false,
    quietStart: '22:00',
    quietEnd: '07:00',
  };
}

export function ruleToForm(
  rule: Rule,
  template: Template | null | undefined,
  defaultBody: string,
): RuleFormValues {
  const config = rule.triggerConfig as LooseTriggerConfig;

  return {
    name: rule.name,
    enabled: rule.enabled,
    triggerType: rule.triggerType,
    thresholdPercent: config.thresholdPercent === 15 ? '15' : '30',
    rearmDeltaPercent: String(config.rearmDeltaPercent ?? 5),
    batteryFullPercent: String(config.atPercent ?? 100),
    ssid: config.ssid ?? '',
    matchCase: config.matchCase ?? false,
    packageNames: config.packageNames ?? [],
    excludeOngoing: config.excludeOngoing ?? true,
    titleContains: config.titleContains ?? '',
    textContains: config.textContains ?? '',
    body: template?.body ?? defaultBody,
    targetIds: rule.targetIds,
    cooldownSec: String(rule.cooldownSec),
    quietEnabled: rule.quietHours !== null,
    quietStart: rule.quietHours?.start ?? '22:00',
    quietEnd: rule.quietHours?.end ?? '07:00',
  };
}

export function buildTriggerConfig(values: RuleFormValues): TriggerConfig {
  switch (values.triggerType) {
    case 'battery_low':
      return {
        thresholdPercent: values.thresholdPercent === '15' ? 15 : 30,
        rearmDeltaPercent: Number(values.rearmDeltaPercent),
      };

    case 'battery_full':
      return {
        atPercent: Number(values.batteryFullPercent),
        rearmDeltaPercent: Number(values.rearmDeltaPercent),
      };

    case 'wifi_connected':
    case 'wifi_disconnected':
      return {
        ssid: values.ssid.trim(),
        matchCase: values.matchCase,
      };

    case 'notification': {
      const config: NotificationConfig = {
        packageNames: values.packageNames,
        excludeOngoing: values.excludeOngoing,
      };
      const title = values.titleContains.trim();
      const text = values.textContains.trim();
      if (title.length > 0) {
        config.titleContains = title;
      }
      if (text.length > 0) {
        config.textContains = text;
      }
      return config;
    }

    default:
      return {};
  }
}

type RuleIds = {
  ruleId: string;
  templateId: string;
  createdAt?: string;
  lastFiredAt?: string | null;
};

export function buildRule(values: RuleFormValues, ids: RuleIds): Rule {
  const now = new Date().toISOString();

  return {
    id: ids.ruleId,
    name: values.name.trim(),
    enabled: values.enabled,
    triggerType: values.triggerType,
    triggerConfig: buildTriggerConfig(values),
    templateId: ids.templateId,
    targetIds: values.targetIds,
    cooldownSec: Number(values.cooldownSec),
    quietHours: values.quietEnabled
      ? { start: values.quietStart, end: values.quietEnd }
      : null,
    createdAt: ids.createdAt ?? now,
    updatedAt: now,
    lastFiredAt: ids.lastFiredAt ?? null,
  };
}

export function buildTemplate(
  values: RuleFormValues,
  ids: { templateId: string; createdAt?: string },
): Template {
  return {
    id: ids.templateId,
    name: values.name.trim(),
    body: values.body,
    variables: variablesOf(values.body),
    createdAt: ids.createdAt ?? new Date().toISOString(),
  };
}
