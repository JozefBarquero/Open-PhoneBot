import { z } from 'zod';

import { TRIGGER_TYPES } from '@/core/format/labels';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DIGITS = /^\d+$/;

/* -------------------------------------------------------------------------- */
/* Rules                                                                       */
/* -------------------------------------------------------------------------- */

export const ruleFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'validation.rule.nameRequired')
      .max(60, 'validation.rule.nameTooLong'),
    enabled: z.boolean(),
    triggerType: z.enum(TRIGGER_TYPES),

    thresholdPercent: z.enum(['15', '30']),
    rearmDeltaPercent: z
      .string()
      .regex(/^\d{1,2}$/, 'validation.rule.rearmRange')
      .refine(
        (value) => Number(value) >= 1 && Number(value) <= 30,
        'validation.rule.rearmRange',
      ),
    batteryFullPercent: z
      .string()
      .regex(/^\d{1,3}$/, 'validation.rule.batteryFullRange')
      .refine(
        (value) => Number(value) >= 50 && Number(value) <= 100,
        'validation.rule.batteryFullRange',
      ),

    ssid: z.string(),
    matchCase: z.boolean(),

    packageNames: z.array(z.string()),
    excludeOngoing: z.boolean(),
    titleContains: z.string(),
    textContains: z.string(),

    body: z
      .string()
      .trim()
      .min(1, 'validation.rule.bodyRequired')
      .max(4000, 'validation.rule.bodyTooLong'),
    targetIds: z.array(z.string()).min(1, 'validation.rule.targetsRequired'),

    cooldownSec: z
      .string()
      .regex(DIGITS, 'validation.rule.cooldownDigits')
      .refine(
        (value) => Number(value) <= 86_400,
        'validation.rule.cooldownMax',
      ),

    quietEnabled: z.boolean(),
    quietStart: z.string().regex(HHMM, 'validation.rule.quietFormat'),
    quietEnd: z.string().regex(HHMM, 'validation.rule.quietFormat'),
  })
  .superRefine((values, ctx) => {
    if (values.triggerType === 'wifi_connected' || values.triggerType === 'wifi_disconnected') {
      if (values.ssid.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['ssid'],
          message: 'validation.rule.ssidRequired',
        });
      }
    }

    if (values.triggerType === 'notification' && values.packageNames.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['packageNames'],
        message: 'validation.rule.appsRequired',
      });
    }

    if (values.quietEnabled && values.quietStart === values.quietEnd) {
      ctx.addIssue({
        code: 'custom',
        path: ['quietEnd'],
        message: 'validation.rule.quietDifferent',
      });
    }
  });

export type RuleFormValues = z.infer<typeof ruleFormSchema>;
