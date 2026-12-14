import type { Language } from '@/i18n/types';
import { translate } from '@/i18n/translate';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function parseIso(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function formatRelative(
  value: string | null | undefined,
  language: Language,
  now = Date.now(),
): string {
  const parsed = parseIso(value);
  if (parsed === null) {
    return '—';
  }

  const diff = now - parsed;
  if (diff < MINUTE) {
    return translate(language, 'dates.now');
  }
  if (diff < HOUR) {
    const minutes = Math.floor(diff / MINUTE);
    return translate(language, 'dates.minutesAgo', { count: minutes });
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR);
    return translate(language, 'dates.hoursAgo', { count: hours });
  }

  const days = Math.floor(diff / DAY);
  if (days < 30) {
    return translate(language, 'dates.daysAgo', { count: days });
  }

  return formatDateTime(value, language);
}

export function formatDateTime(
  value: string | null | undefined,
  language: Language,
): string {
  const parsed = parseIso(value);
  if (parsed === null) {
    return '—';
  }

  return new Intl.DateTimeFormat(language, {
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    minute: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(parsed));
}
