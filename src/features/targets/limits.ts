import type { Target } from '@/core/native/phonebot';

/**
 * Maximum message size accepted by each channel, used by the live preview to
 * warn before the native side truncates.
 */
type LooseWebhookConfig = { preset?: string };

export function messageLimitFor(target: Target): number {
  switch (target.type) {
    case 'telegram':
      return 4096;
    case 'ntfy':
      return 4096;
    case 'smtp':
      return 100_000;
    case 'webhook': {
      const preset = (target.config as LooseWebhookConfig).preset;
      if (preset === 'discord') {
        return 2000;
      }
      if (preset === 'slack') {
        return 4000;
      }
      return 8000;
    }
  }
}

export function smallestMessageLimit(targets: Target[]): number | undefined {
  if (targets.length === 0) {
    return undefined;
  }
  return Math.min(...targets.map(messageLimitFor));
}
