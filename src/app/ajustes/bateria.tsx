import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Snackbar, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { usePermissionState } from '@/core/hooks/usePermissionState';
import { useServiceState } from '@/core/hooks/useServiceState';
import { PhoneBot } from '@/core/native/phonebot';
import { guideFor } from '@/features/onboarding/oem-guide';
import { useTranslation } from '@/i18n/useTranslation';

export default function BatteryGuideScreen() {
  const theme = useTheme();
  const { service } = useServiceState();
  const { permissions, refresh } = usePermissionState();
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const { t } = useTranslation();

  const guide = guideFor(service.manufacturer);

  async function check() {
    try {
      const state = await PhoneBot.getPermissionState();
      setSnackbar(
        state.batteryOptimizationsIgnored
          ? t('battery.check.excludedMessage')
          : t('battery.check.stillOptimized'),
      );
      refresh();
    } catch {
      setSnackbar(t('battery.check.error'));
    }
  }

  return (
    <>
      <Screen>
        <SectionCard title={t(guide.vendorKey)} description={t(guide.summaryKey)}>
          <View style={styles.steps}>
            {guide.stepKeys.map((stepKey, index) => (
              <View key={stepKey} style={styles.step}>
                <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
                  {index + 1}
                </Text>
                <Text variant="bodyMedium" style={styles.stepText}>
                  {t(stepKey)}
                </Text>
              </View>
            ))}
          </View>
        </SectionCard>

        <SectionCard
          title={t('battery.check.title')}
          description={t('battery.check.description')}
        >
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('battery.check.battery')}</Text>
            <Text
              variant="bodyMedium"
              style={{
                color: permissions.batteryOptimizationsIgnored
                  ? theme.colors.primary
                  : theme.colors.error,
              }}
            >
              {permissions.batteryOptimizationsIgnored
                ? t('battery.check.excluded')
                : t('battery.check.active')}
            </Text>
          </View>
        </SectionCard>

        <Button
          mode="contained"
          icon="battery-off-outline"
          onPress={() => void PhoneBot.openSystemSettings('battery-optimization')}
          style={styles.button}
        >
          {t('battery.openBattery')}
        </Button>
        <Button
          mode="outlined"
          icon="cog-outline"
          onPress={() => void PhoneBot.openSystemSettings('app-details')}
          style={styles.button}
        >
          {t('battery.openApp')}
        </Button>
        <Button mode="text" icon="check" onPress={() => void check()} style={styles.button}>
          {t('battery.recheck')}
        </Button>

        <Text variant="bodySmall" style={[styles.note, { color: theme.colors.onSurfaceVariant }]}>
          {t('battery.note')}
        </Text>
      </Screen>

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={4000}>
        {snackbar ?? ''}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 8,
  },
  note: {
    marginTop: 12,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  step: {
    flexDirection: 'row',
    gap: 10,
  },
  stepText: {
    flex: 1,
  },
  steps: {
    gap: 12,
  },
});
