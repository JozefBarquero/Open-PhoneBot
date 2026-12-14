import { useCallback } from 'react';

import { useUiStore } from '@/core/stores/ui';

import { resolveLanguage, translate, translateMessage } from './translate';
import type {
  Language,
  MessageTranslator,
  TranslationKey,
  TranslationParams,
  Translator,
} from './types';

type UseTranslationResult = {
  language: Language;
  t: Translator;
  tMessage: MessageTranslator;
};

export function useTranslation(): UseTranslationResult {
  const preference = useUiStore((state) => state.language);
  const systemLanguage = useUiStore((state) => state.systemLanguage);
  const language = resolveLanguage(preference, systemLanguage);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(language, key, params),
    [language],
  );

  const tMessage = useCallback(
    (message: string, params?: TranslationParams) => translateMessage(language, message, params),
    [language],
  );

  return { language, t, tMessage };
}
