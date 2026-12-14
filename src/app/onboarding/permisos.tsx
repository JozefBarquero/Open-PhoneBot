import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Divider, Text, useTheme } from 'react-native-paper';

import { PermissionRow } from '@/components/PermissionRow';
import { usePermissionState } from '@/core/hooks/usePermissionState';
import { PhoneBot } from '@/core/native/phonebot';
import { OnboardingPage } from '@/features/onboarding/components/OnboardingPage';
import { useTranslation } from '@/i18n/useTranslation';

export default function PermissionsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { permissions } = usePermissionState();
  const { t } = useTranslation();

  return (
    <OnboardingPage
      step={2}
      total={4}
      title={t('onboarding.permissions.title')}
      description={t('onboarding.permissions.description')}
      footer={
        <Button mode="contained" onPress={() => router.push('/onboarding/primer-destino')}>
          {t('onboarding.permissions.continue')}
        </Button>
      }
    >
      <View>
        <PermissionRow
          title={t('onboarding.permission.notifications.title')}
          description={t('onboarding.permission.notifications.description')}
          granted={permissions.notifications}
          onPress={() => void PhoneBot.openSystemSettings('app-notifications')}
        />
        <Divider />
        <PermissionRow
          title={t('onboarding.permission.listener.title')}
          description={t('onboarding.permission.listener.description')}
          granted={permissions.notificationListener}
          onPress={() => void PhoneBot.openSystemSettings('notification-listener')}
        />
        <Divider />
        <PermissionRow
          title={t('onboarding.permission.battery.title')}
          description={t('onboarding.permission.battery.description')}
          granted={permissions.batteryOptimizationsIgnored}
          grantedLabel={t('onboarding.permission.battery.granted')}
          missingLabel={t('onboarding.permission.battery.missing')}
          onPress={() => void PhoneBot.openSystemSettings('battery-optimization')}
        />
        <Divider />
        <PermissionRow
          title={t('onboarding.permission.wifi.title')}
          description={t('onboarding.permission.wifi.description')}
          granted={permissions.nearbyWifi}
          onPress={() => void PhoneBot.openSystemSettings('app-details')}
        />
      </View>

      <View style={[styles.note, { backgroundColor: theme.colors.secondaryContainer }]}>
        <Text variant="titleSmall" style={{ color: theme.colors.onSecondaryContainer }}>
          {t('onboarding.permission.manual.title')}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSecondaryContainer }}>
          {t('onboarding.permission.manual.body')}
        </Text>
      </View>
    </OnboardingPage>
  );
}

const styles = StyleSheet.create({
  note: {
    borderRadius: 12,
    gap: 4,
    marginTop: 16,
    padding: 12,
  },
});
