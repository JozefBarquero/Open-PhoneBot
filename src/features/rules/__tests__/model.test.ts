import { buildRule, emptyRuleForm, ruleToForm } from '@/features/rules/model';

const DEFAULT_BODY = '{{evento}} en {{dispositivo}}';

const IDS = {
  ruleId: 'rule-1',
  templateId: 'template-1',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('rule model', () => {
  it('roundtrips a low battery rule', () => {
    const values = {
      ...emptyRuleForm(DEFAULT_BODY),
      name: 'Batería baja',
      thresholdPercent: '15' as const,
      rearmDeltaPercent: '8',
      cooldownSec: '120',
      targetIds: ['target-1'],
    };

    const rule = buildRule(values, IDS);
    const form = ruleToForm(rule, null, DEFAULT_BODY);

    expect(rule.triggerConfig).toEqual({ thresholdPercent: 15, rearmDeltaPercent: 8 });
    expect(form.triggerType).toBe('battery_low');
    expect(form.thresholdPercent).toBe('15');
    expect(form.rearmDeltaPercent).toBe('8');
    expect(form.cooldownSec).toBe('120');
    expect(form.targetIds).toEqual(['target-1']);
  });

  it('keeps the SSID and case flag for Wi-Fi rules', () => {
    const values = {
      ...emptyRuleForm(DEFAULT_BODY),
      name: 'Casa',
      triggerType: 'wifi_connected' as const,
      ssid: 'Casa',
      matchCase: true,
    };

    const rule = buildRule(values, IDS);
    const form = ruleToForm(rule, null, DEFAULT_BODY);

    expect(rule.triggerConfig).toEqual({ ssid: 'Casa', matchCase: true });
    expect(form.ssid).toBe('Casa');
    expect(form.matchCase).toBe(true);
  });

  it('omits empty notification filters', () => {
    const values = {
      ...emptyRuleForm(DEFAULT_BODY),
      name: 'WhatsApp',
      triggerType: 'notification' as const,
      packageNames: ['com.whatsapp'],
      titleContains: '   ',
      textContains: 'hola',
    };

    const rule = buildRule(values, IDS);

    expect(rule.triggerConfig).toEqual({
      packageNames: ['com.whatsapp'],
      excludeOngoing: true,
      textContains: 'hola',
    });
  });

  it('serializes quiet hours only when enabled', () => {
    const withQuiet = buildRule(
      {
        ...emptyRuleForm(DEFAULT_BODY),
        name: 'Noche',
        quietEnabled: true,
        quietStart: '23:00',
        quietEnd: '06:30',
      },
      IDS,
    );

    expect(withQuiet.quietHours).toEqual({ start: '23:00', end: '06:30' });
    expect(ruleToForm(withQuiet, null, DEFAULT_BODY).quietEnabled).toBe(true);

    const withoutQuiet = buildRule({ ...emptyRuleForm(DEFAULT_BODY), name: 'Día' }, IDS);
    expect(withoutQuiet.quietHours).toBeNull();
  });
});
