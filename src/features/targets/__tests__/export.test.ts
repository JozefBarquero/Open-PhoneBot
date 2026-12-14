import type { ConfigSnapshot, NtfyConfig, Target, WebhookConfig } from '@/core/native/phonebot';
import { sanitizeConfigSnapshot } from '@/features/targets/export';

const common = {
  enabled: true,
  hasSecret: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

function snapshotWith(targets: Target[]): ConfigSnapshot {
  return {
    schemaVersion: 1,
    rules: [],
    templates: [],
    targets,
  };
}

describe('sanitizeConfigSnapshot', () => {
  it('redacts the webhook path, query and secret headers', () => {
    const target: Target = {
      ...common,
      id: 'webhook-1',
      type: 'webhook',
      name: 'Slack',
      config: {
        url: 'https://hooks.slack.com/services/T000/B000/SECRET?token=abc',
        method: 'POST',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer secreto', 'X-Custom': 'visible' },
        bodyTemplate: '',
        preset: 'slack',
      },
    };

    const result = sanitizeConfigSnapshot(snapshotWith([target]));
    const config = result.targets[0]?.config as WebhookConfig;

    expect(config.url).toBe('https://hooks.slack.com/services/T000/B000/***?***');
    expect(config.headers).toEqual({ Authorization: '***', 'X-Custom': 'visible' });
    expect((target.config as WebhookConfig).url).toContain('SECRET');
  });

  it('redacts the ntfy topic but keeps the server', () => {
    const target: Target = {
      ...common,
      id: 'ntfy-1',
      type: 'ntfy',
      name: 'Casa',
      config: { serverUrl: 'https://ntfy.example.com', topic: 'topic-secreto' },
    };

    const result = sanitizeConfigSnapshot(snapshotWith([target]));
    const config = result.targets[0]?.config as NtfyConfig;

    expect(config.serverUrl).toBe('https://ntfy.example.com');
    expect(config.topic).toBe('***');
  });

  it('leaves targets without URL-based credentials unchanged', () => {
    const target: Target = {
      ...common,
      id: 'telegram-1',
      type: 'telegram',
      name: 'Telegram',
      config: { chatId: '123', parseMode: 'none' },
    };

    const result = sanitizeConfigSnapshot(snapshotWith([target]));

    expect(result.targets[0]).toEqual(target);
  });
});
