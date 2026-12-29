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
  it('redacts the webhook path, query and every non-safe header', () => {
    const target: Target = {
      ...common,
      id: 'webhook-1',
      type: 'webhook',
      name: 'Slack',
      config: {
        url: 'https://hooks.slack.com/services/T000/B000/SECRET?token=abc',
        method: 'POST',
        contentType: 'application/json',
        headers: {
          Authorization: 'Bearer secreto',
          'X-Custom': 'visible',
          'X-Webhook-Signature': 'deadbeef',
          'Proxy-Authorization': 'Basic abc',
          'Content-Type': 'application/json',
        },
        bodyTemplate: '',
        preset: 'slack',
      },
    };

    const result = sanitizeConfigSnapshot(snapshotWith([target]));
    const config = result.targets[0]?.config as WebhookConfig;

    expect(config.url).toBe('https://hooks.slack.com/***?***');
    expect(config.headers).toEqual({
      Authorization: '***',
      'X-Custom': '***',
      'X-Webhook-Signature': '***',
      'Proxy-Authorization': '***',
      'Content-Type': 'application/json',
    });
    expect((target.config as WebhookConfig).url).toContain('SECRET');
  });

  it('redacts the ntfy topic and any credentials in the server URL', () => {
    const target: Target = {
      ...common,
      id: 'ntfy-1',
      type: 'ntfy',
      name: 'Casa',
      config: {
        serverUrl: 'https://user:pass@ntfy.example.com/secret-base?key=abc',
        topic: 'topic-secreto',
      },
    };

    const result = sanitizeConfigSnapshot(snapshotWith([target]));
    const config = result.targets[0]?.config as NtfyConfig;

    expect(config.serverUrl).toBe('https://ntfy.example.com/***?***');
    expect(config.topic).toBe('***');
  });

  it('keeps a clean ntfy server URL readable', () => {
    const target: Target = {
      ...common,
      id: 'ntfy-clean',
      type: 'ntfy',
      name: 'Casa',
      config: { serverUrl: 'https://ntfy.example.com', topic: 'topic-secreto' },
    };

    const result = sanitizeConfigSnapshot(snapshotWith([target]));
    const config = result.targets[0]?.config as NtfyConfig;

    expect(config.serverUrl).toBe('https://ntfy.example.com');
  });

  it('redacts Telegram chat IDs, SMTP PII and Wi-Fi SSIDs', () => {
    const snapshot: ConfigSnapshot = {
      schemaVersion: 1,
      rules: [
        {
          id: 'rule-1',
          name: 'Wi-Fi',
          enabled: true,
          triggerType: 'wifi_connected',
          triggerConfig: { ssid: 'MiCasa-5G', matchCase: false },
          templateId: 'tpl-1',
          targetIds: ['telegram-1'],
          cooldownSec: 60,
          quietHours: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
          lastFiredAt: null,
        },
      ],
      templates: [],
      targets: [
        {
          ...common,
          id: 'telegram-1',
          type: 'telegram',
          name: 'Telegram',
          config: { chatId: '123456', parseMode: 'none' },
        },
        {
          ...common,
          id: 'smtp-1',
          type: 'smtp',
          name: 'Correo',
          config: {
            host: 'smtp.example.com',
            port: 587,
            security: 'starttls',
            username: 'user@example.com',
            from: 'user@example.com',
            to: ['dest@example.com', 'other@example.com'],
            subjectTemplate: '{{evento}}',
          },
        },
      ],
    };

    const result = sanitizeConfigSnapshot(snapshot);
    const telegram = result.targets.find((item) => item.id === 'telegram-1');
    const smtp = result.targets.find((item) => item.id === 'smtp-1');
    const rule = result.rules[0];

    expect(telegram?.config).toMatchObject({ chatId: '***' });
    expect(smtp?.config).toMatchObject({
      username: '***',
      from: '***',
      to: ['***', '***'],
    });
    expect(rule?.triggerConfig).toMatchObject({ ssid: '***' });
  });
});
