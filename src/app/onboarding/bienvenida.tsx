import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, List, Text, useTheme } from 'react-native-paper';

import { LanguagePicker } from '@/components/LanguagePicker';
import { SectionCard } from '@/components/SectionCard';
import { OnboardingPage } from '@/features/onboarding/components/OnboardingPage';
import { useTranslation } from '@/i18n/useTranslation';

const HIGHLIGHTS = [
  {
    icon: 'battery-alert-variant-outline',
    title: 'onboarding.highlight.battery.title',
    body: 'onboarding.highlight.battery.body',
  },
  {
    icon: 'wifi-alert',
    title: 'onboarding.highlight.wifi.title',
    body: 'onboarding.highlight.wifi.body',
  },
  {
    icon: 'bell-outline',
    title: 'onboarding.highlight.notifications.title',
    body: 'onboarding.highlight.notifications.body',
  },
] as const;

export default function WelcomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <OnboardingPage
      step={1}
      total={4}
      title={t('onboarding.welcome.title')}
      description={t('onboarding.welcome.description')}
      footer={
        <Button mode="contained" onPress={() => router.push('/onboarding/permisos')}>
          {t('onboarding.welcome.start')}
        </Button>
      }
    >
      <SectionCard
        title={t('onboarding.language.title')}
        description={t('onboarding.language.description')}
      >
        <LanguagePicker includeSystem />
      </SectionCard>

      <View style={styles.list}>
        {HIGHLIGHTS.map((item) => (
          <View key={item.title} style={styles.item}>
            <List.Icon icon={item.icon} color={theme.colors.primary} />
            <View style={styles.itemText}>
              <Text variant="titleSmall">{t(item.title)}</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {t(item.body)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </OnboardingPage>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    gap: 4,
  },
  itemText: {
    flex: 1,
    gap: 2,
    paddingTop: 8,
  },
  list: {
    gap: 8,
  },
});
