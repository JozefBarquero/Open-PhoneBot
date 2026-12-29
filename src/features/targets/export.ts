import type {
  ConfigSnapshot,
  NtfyConfig,
  Rule,
  SmtpConfig,
  Target,
  TelegramConfig,
  WebhookConfig,
} from '@/core/native/phonebot';

/**
 * Removes values that act as credentials or PII before the configuration is
 * copied out of the app.
 *
 * Dedicated secrets already live in the native secret store and are never part
 * of `getConfig()`. This handles the values that are credentials in disguise:
 * Slack/Discord webhook URLs, ntfy topics, custom auth headers, Telegram chat
 * IDs and SMTP email addresses. Header sanitization is fail-closed: only known
 * safe headers are exported unmodified.
 */

const SAFE_HEADER = /^(accept|accept-language|content-type|user-agent|x-requested-with)$/i;

export function sanitizeConfigSnapshot(snapshot: ConfigSnapshot): ConfigSnapshot {
  return {
    ...snapshot,
    rules: snapshot.rules.map(sanitizeRule),
    targets: snapshot.targets.map(sanitizeTarget),
  };
}

function sanitizeRule(rule: Rule): Rule {
  if (rule.triggerType !== 'wifi_connected' && rule.triggerType !== 'wifi_disconnected') {
    return rule;
  }
  const config = rule.triggerConfig as Record<string, unknown>;
  if (!('ssid' in config)) {
    return rule;
  }
  return {
    ...rule,
    triggerConfig: { ...config, ssid: '***' } as Rule['triggerConfig'],
  };
}

function sanitizeTarget(target: Target): Target {
  if (target.type === 'webhook') {
    const config = target.config as WebhookConfig;
    return {
      ...target,
      config: {
        ...config,
        url: redactUrl(config.url),
        headers: redactHeaders(config.headers),
      },
    };
  }

  if (target.type === 'ntfy') {
    const config = target.config as NtfyConfig;
    return {
      ...target,
      config: { ...config, topic: '***', serverUrl: redactUrl(config.serverUrl) },
    };
  }

  if (target.type === 'telegram') {
    const config = target.config as TelegramConfig;
    return { ...target, config: { ...config, chatId: '***' } };
  }

  if (target.type === 'smtp') {
    const config = target.config as SmtpConfig;
    return {
      ...target,
      config: {
        ...config,
        username: '***',
        from: '***',
        to: config.to.map(() => '***'),
      },
    };
  }

  return target;
}

function redactHeaders(headers: Record<string, string> | undefined): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers ?? {}).map(([key, value]) => [
      key,
      SAFE_HEADER.test(key) ? value : '***',
    ]),
  );
}

function redactUrl(raw: string): string {
  try {
    const url = new URL(raw);
    // `origin` strips userinfo; redact the whole path and query string.
    const path = url.pathname && url.pathname !== '/' ? '/***' : '';
    return `${url.origin}${path}${url.search ? '?***' : ''}`;
  } catch {
    return '***';
  }
}
