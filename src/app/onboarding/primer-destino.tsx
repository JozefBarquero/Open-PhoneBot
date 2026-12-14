import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text, useTheme } from 'react-native-paper';

import { targetLabel } from '@/core/format/labels';
import { selectTargets, useConfigStore } from '@/core/stores/config';
import { OnboardingPage } from '@/features/onboarding/components/OnboardingPage';
import { useTranslation } from '@/i18n/useTranslation';

export default function FirstTargetScreen() {
  const theme = useTheme();
  const router = useRouter();
  const targets = useConfigStore(selectTargets);
  const { t } = useTranslation();

  return (
    <OnboardingPage
      step={3}
      total={4}
      title={t('onboarding.firstTarget.title')}
      description={t('onboarding.firstTarget.description')}
      footer={
        <View style={styles.footer}>
          <Button
            mode="contained"
            icon="plus"
            onPress={() => router.push('/destinos/nueva')}
          >
            {t('onboarding.firstTarget.create')}
          </Button>
          <Button mode="text" onPress={() => router.push('/onboarding/lista')}>
            {t('onboarding.firstTarget.notNow')}
          </Button>
        </View>
      }
    >
      {targets.length > 0 ? (
        <View style={styles.existing}>
          <Text variant="bodyMedium">{t('onboarding.firstTarget.existing')}</Text>
          <View style={styles.chips}>
            {targets.map((target) => (
              <Chip key={target.id} icon="check">
                {`${target.name} · ${targetLabel(t, target.type)}`}
              </Chip>
            ))}
          </View>
        </View>
      ) : (
        <View style={[styles.note, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('onboarding.firstTarget.telegramHelp')}
          </Text>
        </View>
      )}
    </OnboardingPage>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  existing: {
    gap: 8,
  },
  footer: {
    gap: 4,
  },
  note: {
    borderRadius: 12,
    padding: 12,
  },
});
