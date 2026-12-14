import { StyleSheet, View } from 'react-native';
import { List, RadioButton } from 'react-native-paper';

import { useUiStore } from '@/core/stores/ui';
import { SUPPORTED_LANGUAGES } from '@/i18n/languages';
import type { LanguagePreference } from '@/i18n/types';
import { useTranslation } from '@/i18n/useTranslation';

type LanguagePickerProps = {
  /** Include the "follow system" option. */
  includeSystem?: boolean;
};

export function LanguagePicker({ includeSystem = true }: LanguagePickerProps) {
  const { t } = useTranslation();
  const language = useUiStore((state) => state.language);
  const setLanguage = useUiStore((state) => state.setLanguage);

  const options: { value: LanguagePreference; title: string; description?: string }[] = [
    ...(includeSystem
      ? [
          {
            value: 'system' as const,
            title: t('language.system'),
            description: t('language.systemDescription'),
          },
        ]
      : []),
    ...SUPPORTED_LANGUAGES.map((item) => ({
      value: item.code,
      title: item.nativeName,
    })),
  ];

  return (
    <RadioButton.Group
      value={language}
      onValueChange={(value) => setLanguage(value as LanguagePreference)}
    >
      <View>
        {options.map((option) => (
          <List.Item
            key={option.value}
            title={option.title}
            description={option.description}
            descriptionNumberOfLines={3}
            left={() => <RadioButton.Android value={option.value} />}
            onPress={() => setLanguage(option.value)}
            style={styles.item}
          />
        ))}
      </View>
    </RadioButton.Group>
  );
}

const styles = StyleSheet.create({
  item: {
    paddingHorizontal: 0,
    paddingVertical: 2,
  },
});
