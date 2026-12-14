import { Linking, StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { LanguagePicker } from '@/components/LanguagePicker';
import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { TRANSLATIONS_URL } from '@/core/links';
import { useTranslation } from '@/i18n/useTranslation';

export default function LanguageScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Screen>
      <SectionCard title={t('language.title')} description={t('language.description')}>
        <LanguagePicker includeSystem />
      </SectionCard>

      <SectionCard
        title={t('language.contribute')}
        description={t('language.contributeDescription')}
      >
        <Button
          mode="outlined"
          icon="open-in-new"
          onPress={() => void Linking.openURL(TRANSLATIONS_URL)}
        >
          {t('language.openGuide')}
        </Button>
      </SectionCard>

      <View style={styles.footer}>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          Open-PhoneBot · MIT
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingTop: 8,
  },
});
