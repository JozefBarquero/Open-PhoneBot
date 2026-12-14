import { create } from 'zustand';

import type { DeliveryStatus } from '@/core/native/phonebot';
import { readBoolean, readString, writeBoolean, writeString } from '@/core/storage/mmkv';
import { detectDeviceLanguage } from '@/i18n/device';
import type { Language, LanguagePreference } from '@/i18n/types';

export type LogsFilter = DeliveryStatus | 'all';

type UiState = {
  onboardingDone: boolean;
  logsFilter: LogsFilter;
  language: LanguagePreference;
  systemLanguage: Language;
  preventScreenCapture: boolean;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  setLogsFilter: (filter: LogsFilter) => void;
  setLanguage: (language: LanguagePreference) => void;
  setPreventScreenCapture: (enabled: boolean) => void;
  refreshSystemLanguage: () => void;
};

const ONBOARDING_KEY = 'ui.onboarding_done';
const LANGUAGE_KEY = 'ui.language';
const SCREEN_CAPTURE_KEY = 'ui.prevent_screen_capture';

function readLanguagePreference(): LanguagePreference {
  const stored = readString(LANGUAGE_KEY);
  return stored === 'es' || stored === 'en' || stored === 'system' ? stored : 'system';
}

export const useUiStore = create<UiState>((set) => ({
  onboardingDone: readBoolean(ONBOARDING_KEY) ?? false,
  logsFilter: 'all',
  language: readLanguagePreference(),
  systemLanguage: detectDeviceLanguage(),
  preventScreenCapture: readBoolean(SCREEN_CAPTURE_KEY) ?? true,

  completeOnboarding: () => {
    writeBoolean(ONBOARDING_KEY, true);
    set({ onboardingDone: true });
  },

  resetOnboarding: () => {
    writeBoolean(ONBOARDING_KEY, false);
    set({ onboardingDone: false });
  },

  setLogsFilter: (filter) => set({ logsFilter: filter }),

  setLanguage: (language) => {
    writeString(LANGUAGE_KEY, language);
    set({ language });
  },

  setPreventScreenCapture: (enabled) => {
    writeBoolean(SCREEN_CAPTURE_KEY, enabled);
    set({ preventScreenCapture: enabled });
  },

  refreshSystemLanguage: () => {
    set({ systemLanguage: detectDeviceLanguage() });
  },
}));
