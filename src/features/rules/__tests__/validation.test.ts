import { emptyRuleForm } from '@/features/rules/model';
import { ruleFormSchema } from '@/features/rules/validation';

const DEFAULT_BODY = '{{evento}}';

function parse(overrides: Partial<ReturnType<typeof emptyRuleForm>>) {
  return ruleFormSchema.safeParse({ ...emptyRuleForm(DEFAULT_BODY), ...overrides });
}

describe('ruleFormSchema', () => {
  it('accepts a complete battery rule', () => {
    const result = parse({
      name: 'Batería baja',
      targetIds: ['target-1'],
    });

    expect(result.success).toBe(true);
  });

  it('requires at least one target', () => {
    const result = parse({ name: 'Sin destino', targetIds: [] });

    expect(result.success).toBe(false);
  });

  it('requires an SSID for Wi-Fi rules', () => {
    const result = parse({
      name: 'Wi-Fi',
      triggerType: 'wifi_connected',
      ssid: '   ',
      targetIds: ['target-1'],
    });

    expect(result.success).toBe(false);
  });

  it('requires at least one app for notification rules', () => {
    const result = parse({
      name: 'Notificación',
      triggerType: 'notification',
      packageNames: [],
      targetIds: ['target-1'],
    });

    expect(result.success).toBe(false);
  });

  it('rejects a quiet-hours window that never ends', () => {
    const result = parse({
      name: 'Noche',
      quietEnabled: true,
      quietStart: '22:00',
      quietEnd: '22:00',
      targetIds: ['target-1'],
    });

    expect(result.success).toBe(false);
  });

  it('rejects a cooldown above one day', () => {
    const result = parse({
      name: 'Lento',
      cooldownSec: '86401',
      targetIds: ['target-1'],
    });

    expect(result.success).toBe(false);
  });

  it('rejects an empty message body', () => {
    const result = parse({
      name: 'Vacía',
      body: '   ',
      targetIds: ['target-1'],
    });

    expect(result.success).toBe(false);
  });
});
