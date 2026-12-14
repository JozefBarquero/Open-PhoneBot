import { z } from 'zod';

import { TARGET_TYPES } from '@/core/format/labels';

export const targetFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'validation.target.nameRequired')
      .max(60, 'validation.target.nameTooLong'),
    type: z.enum(TARGET_TYPES),
    enabled: z.boolean(),

    // Telegram
    chatId: z.string(),
    parseMode: z.enum(['none', 'HTML']),

    // ntfy
    serverUrl: z.string(),
    topic: z.string(),
    priority: z.string(),
    tags: z.string(),

    // SMTP
    host: z.string(),
    port: z.string(),
    security: z.enum(['starttls', 'ssl']),
    username: z.string(),
    from: z.string(),
    to: z.string(),
    subjectTemplate: z.string(),

    // Webhook
    url: z.string(),
    method: z.enum(['POST', 'PUT']),
    contentType: z.string(),
    headers: z.string(),
    bodyTemplate: z.string(),
    preset: z.enum(['generic', 'discord', 'slack']),

    secret: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.type === 'telegram') {
      if (values.chatId.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['chatId'],
          message: 'validation.target.chatIdRequired',
        });
      }
    }

    if (values.type === 'ntfy') {
      if (!isHttpsUrl(values.serverUrl.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['serverUrl'],
          message: 'validation.target.httpsRequired',
        });
      }
      if (values.topic.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['topic'],
          message: 'validation.target.topicRequired',
        });
      }
    }

    if (values.type === 'smtp') {
      if (values.host.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['host'],
          message: 'validation.target.serverRequired',
        });
      }
      const port = Number(values.port);
      if (!Number.isInteger(port) || port < 1 || port > 65_535) {
        ctx.addIssue({
          code: 'custom',
          path: ['port'],
          message: 'validation.target.portRange',
        });
      }
      if (!looksLikeEmail(values.from.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['from'],
          message: 'validation.target.senderInvalid',
        });
      }
      if (values.to.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['to'],
          message: 'validation.target.recipientRequired',
        });
      }
    }

    if (values.type === 'webhook') {
      if (!isHttpsUrl(values.url.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['url'],
          message: 'validation.target.httpsRequired',
        });
      }
    }
  });

export type TargetFormValues = z.infer<typeof targetFormSchema>;

function isHttpsUrl(value: string): boolean {
  return /^https:\/\/\S+$/i.test(value);
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
