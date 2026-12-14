import type {
  NtfyConfig,
  SecretField,
  SmtpConfig,
  Target,
  TargetType,
  TelegramConfig,
  WebhookConfig,
  WebhookPreset,
} from '@/core/native/phonebot';
import type { TranslationKey } from '@/i18n/types';

import type { TargetFormValues } from './validation';

export function emptyTargetForm(type: TargetType): TargetFormValues {
  return {
    name: '',
    type,
    enabled: true,

    chatId: '',
    parseMode: 'none',

    serverUrl: 'https://ntfy.sh',
    topic: '',
    priority: '3',
    tags: '',

    host: '',
    port: '587',
    security: 'starttls',
    username: '',
    from: '',
    to: '',
    subjectTemplate: '{{evento}}',

    url: '',
    method: 'POST',
    contentType: 'application/json; charset=utf-8',
    headers: '',
    bodyTemplate: '',
    preset: 'generic',

    secret: '',
  };
}

export function targetToForm(target: Target): TargetFormValues {
  const base = emptyTargetForm(target.type);
  const config = target.config as Record<string, unknown>;

  const readString = (key: string, fallback: string): string => {
    const value = config[key];
    return typeof value === 'string' ? value : fallback;
  };

  return {
    ...base,
    name: target.name,
    enabled: target.enabled,

    chatId: readString('chatId', ''),
    parseMode: readString('parseMode', 'none') === 'HTML' ? 'HTML' : 'none',

    serverUrl: readString('serverUrl', 'https://ntfy.sh'),
    topic: readString('topic', ''),
    priority: String(config.priority ?? 3),
    tags: Array.isArray(config.tags) ? config.tags.join(', ') : '',

    host: readString('host', ''),
    port: String(config.port ?? 587),
    security: readString('security', 'starttls') === 'ssl' ? 'ssl' : 'starttls',
    username: readString('username', ''),
    from: readString('from', ''),
    to: Array.isArray(config.to) ? config.to.join(', ') : '',
    subjectTemplate: readString('subjectTemplate', '{{evento}}'),

    url: readString('url', ''),
    method: readString('method', 'POST') === 'PUT' ? 'PUT' : 'POST',
    contentType: readString('contentType', 'application/json; charset=utf-8'),
    headers: headersToText(config.headers),
    bodyTemplate: readString('bodyTemplate', ''),
    preset: normalizePreset(readString('preset', 'generic')),

    secret: '',
  };
}

export function buildTarget(
  values: TargetFormValues,
  ids: { id: string; createdAt?: string; hasSecret: boolean },
): Target {
  return {
    id: ids.id,
    type: values.type,
    name: values.name.trim(),
    enabled: values.enabled,
    config: buildConfig(values),
    hasSecret: ids.hasSecret,
    createdAt: ids.createdAt ?? new Date().toISOString(),
  };
}

function buildConfig(values: TargetFormValues): Target['config'] {
  if (values.type === 'telegram') {
    const config: TelegramConfig = {
      chatId: values.chatId.trim(),
      parseMode: values.parseMode,
    };
    return config;
  }

  if (values.type === 'ntfy') {
    const config: NtfyConfig = {
      serverUrl: values.serverUrl.trim().replace(/\/+$/, ''),
      topic: values.topic.trim(),
    };
    const priority = Number(values.priority);
    if (Number.isInteger(priority) && priority >= 1 && priority <= 5) {
      config.priority = priority;
    }
    const tags = splitList(values.tags);
    if (tags.length > 0) {
      config.tags = tags;
    }
    return config;
  }

  if (values.type === 'smtp') {
    const config: SmtpConfig = {
      host: values.host.trim(),
      port: Number(values.port),
      security: values.security,
      username: values.username.trim(),
      from: values.from.trim(),
      to: splitList(values.to),
      subjectTemplate: values.subjectTemplate.trim() || '{{evento}}',
    };
    return config;
  }

  const config: WebhookConfig = {
    url: values.url.trim(),
    method: values.method,
    contentType: values.contentType.trim() || 'application/json; charset=utf-8',
    headers: parseHeaders(values.headers),
    bodyTemplate: values.bodyTemplate,
    preset: normalizePreset(values.preset),
  };
  return config;
}

export function secretFieldFor(type: TargetType): SecretField {
  switch (type) {
    case 'smtp':
      return 'password';
    case 'webhook':
      return 'authorization';
    default:
      return 'token';
  }
}

export function secretLabelKeyFor(type: TargetType): TranslationKey {
  switch (type) {
    case 'smtp':
      return 'targets.secret.smtpPassword';
    case 'webhook':
      return 'targets.secret.authorization';
    case 'ntfy':
      return 'targets.secret.ntfyToken';
    default:
      return 'targets.secret.botToken';
  }
}

export function parseHeaders(text: string): Record<string, string> {
  const headers: Record<string, string> = {};

  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }
    const separator = trimmed.indexOf(':');
    if (separator <= 0) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (key.length > 0) {
      headers[key] = value;
    }
  }

  return headers;
}

export function headersToText(value: unknown): string {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return '';
  }

  return Object.entries(value as Record<string, unknown>)
    .map(([key, entry]) => `${key}: ${String(entry)}`)
    .join('\n');
}

function splitList(text: string): string[] {
  return text
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function normalizePreset(value: string): WebhookPreset {
  if (value === 'discord' || value === 'slack') {
    return value;
  }
  return 'generic';
}
