import { en } from './locales/en';
import { es } from './locales/es';
import type { Language, TranslationCatalog } from './types';

export type SupportedLanguage = {
  code: Language;
  nativeName: string;
  catalog: TranslationCatalog;
};

export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = [
  { code: 'es', nativeName: 'Español', catalog: es },
  { code: 'en', nativeName: 'English', catalog: en },
];
