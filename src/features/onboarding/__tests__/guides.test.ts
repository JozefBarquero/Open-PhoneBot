import type { Target } from '@/core/native/phonebot';
import { guideFor } from '@/features/onboarding/oem-guide';
import { messageLimitFor, smallestMessageLimit } from '@/features/targets/limits';

function target(type: Target['type'], config: Target['config']): Target {
  return {
    id: 'target-1',
    type,
    name: 'Destino',
    enabled: true,
    config,
    hasSecret: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('message limits', () => {
  it('uses the channel limits', () => {
    expect(messageLimitFor(target('telegram', { chatId: '1', parseMode: 'none' }))).toBe(4096);
    expect(
      messageLimitFor(target('webhook', {
        url: 'https://x',
        method: 'POST',
        contentType: 'application/json',
        headers: {},
        bodyTemplate: '',
        preset: 'discord',
      })),
    ).toBe(2000);
  });

  it('returns the smallest limit of the selection', () => {
    const telegram = target('telegram', { chatId: '1', parseMode: 'none' });
    const discord = target('webhook', {
      url: 'https://x',
      method: 'POST',
      contentType: 'application/json',
      headers: {},
      bodyTemplate: '',
      preset: 'discord',
    });

    expect(smallestMessageLimit([telegram, discord])).toBe(2000);
    expect(smallestMessageLimit([])).toBeUndefined();
  });
});

describe('OEM guide', () => {
  it('detects the manufacturer', () => {
    expect(guideFor('Xiaomi').key).toBe('xiaomi');
    expect(guideFor('samsung').key).toBe('samsung');
    expect(guideFor('HUAWEI').key).toBe('huawei');
    expect(guideFor('OPPO').key).toBe('oppo');
    expect(guideFor('vivo').key).toBe('vivo');
  });

  it('falls back to the stock guide', () => {
    expect(guideFor('Google').key).toBe('stock');
    expect(guideFor(null).key).toBe('stock');
  });
});
