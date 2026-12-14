import { getLocales } from 'expo-localization';

import { isSupportedLanguage } from './translate';
import type { Language } from './types';

/** First supported device locale, or English when none matches. */
export function detectDeviceLanguage(): Language {
  try {
    for (const locale of getLocales()) {
      if (isSupportedLanguage(locale.languageCode)) {
        return locale.languageCode;
      }
    }
  } catch {
    // A missing localization module must not prevent the app from starting.
  }

  return 'en';
}
