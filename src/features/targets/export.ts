import type {
  ConfigSnapshot,
  NtfyConfig,
  Target,
  WebhookConfig,
} from '@/core/native/phonebot';

/**
 * Removes values that act as credentials or PII before the configuration is
 * copied out of the app.
 *
 * Dedicated secrets already live in the native secret store and are never part
 * of `getConfig()`. This handles the values that are credentials in disguise:
 * Slack/Discord webhook URLs, ntfy topics and custom auth headers.
 */

const SECRET_HEADER = /^(authorization|cookie|set-cookie|x-api-key|api-key|x-auth-token)$/i;

export function sanitizeConfigSnapshot(snapshot: ConfigSnapshot): ConfigSnapshot {
  return {
    ...snapshot,
    targets: snapshot.targets.map(sanitizeTarget),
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
      config: { ...config, topic: '***' },
    };
  }

  return target;
}

function redactHeaders(headers: Record<string, string> | undefined): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers ?? {}).map(([key, value]) => [
      key,
      SECRET_HEADER.test(key) ? '***' : value,
    ]),
  );
}

function redactUrl(raw: string): string {
  try {
    const url = new URL(raw);
    const parts = url.pathname.split('/');
    if (parts.length > 1) {
      parts[parts.length - 1] = '***';
    }
    return `${url.origin}${parts.join('/')}${url.search ? '?***' : ''}`;
  } catch {
    return '***';
  }
}
