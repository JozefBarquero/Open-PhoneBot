import type { es } from './locales/es';

/** Languages shipped with the app. Add the code here and in `languages.ts`. */
export type Language = 'es' | 'en';

/** User preference. `system` follows the device locale. */
export type LanguagePreference = 'system' | Language;

export type TranslationKey = keyof typeof es;

export type TranslationParams = Record<string, string | number>;

/** Every catalog must contain exactly the keys of the Spanish one. */
export type TranslationCatalog = Record<TranslationKey, string>;

export type Translator = (key: TranslationKey, params?: TranslationParams) => string;

export type MessageTranslator = (message: string, params?: TranslationParams) => string;
