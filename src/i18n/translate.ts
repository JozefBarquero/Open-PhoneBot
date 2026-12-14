import { SUPPORTED_LANGUAGES } from './languages';
import { es } from './locales/es';
import type {
  Language,
  LanguagePreference,
  TranslationCatalog,
  TranslationKey,
  TranslationParams,
} from './types';

const CATALOGS: Record<Language, TranslationCatalog> = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((language) => [language.code, language.catalog]),
) as Record<Language, TranslationCatalog>;

const KEYS = new Set<string>(Object.keys(es));

const PLACEHOLDER = /\{(\w+)\}/g;

export function isSupportedLanguage(value: string | null | undefined): value is Language {
  return SUPPORTED_LANGUAGES.some((language) => language.code === value);
}

export function resolveLanguage(
  preference: LanguagePreference,
  deviceLanguage: string | null | undefined,
): Language {
  if (preference !== 'system') {
    return preference;
  }

  return isSupportedLanguage(deviceLanguage) ? deviceLanguage : 'en';
}

export function isTranslationKey(value: string): value is TranslationKey {
  return KEYS.has(value);
}

function interpolate(template: string, params: TranslationParams | undefined): string {
  if (!params) {
    return template;
  }

  return template.replace(PLACEHOLDER, (token, name: string) => {
    const value = params[name];
    return value === undefined ? token : String(value);
  });
}

export function translate(
  language: Language,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  const template = CATALOGS[language][key] ?? CATALOGS.en[key] ?? es[key] ?? key;
  return interpolate(template, params);
}

/**
 * Translates a message that may be a translation key (validation errors) or
 * plain text (native errors). Unknown text is returned unchanged.
 */
export function translateMessage(
  language: Language,
  message: string,
  params?: TranslationParams,
): string {
  return isTranslationKey(message) ? translate(language, message, params) : message;
}
