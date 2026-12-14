import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, List, Text, useTheme } from 'react-native-paper';

import { usePermissionState } from '@/core/hooks/usePermissionState';
import { useServiceState } from '@/core/hooks/useServiceState';
import { selectRules, selectTargets, useConfigStore } from '@/core/stores/config';
import { useUiStore } from '@/core/stores/ui';
import { OnboardingPage } from '@/features/onboarding/components/OnboardingPage';
import { useTranslation } from '@/i18n/useTranslation';

export default function ChecklistScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { permissions } = usePermissionState();
  const { service } = useServiceState();
  const rules = useConfigStore(selectRules);
  const targets = useConfigStore(selectTargets);
  const completeOnboarding = useUiStore((state) => state.completeOnboarding);
  const { t } = useTranslation();

  const items = [
    {
      label: t('onboarding.checklist.notifications'),
      ok: permissions.notifications,
      required: true,
    },
    {
      label: t('onboarding.checklist.listener'),
      ok: permissions.notificationListener,
      required: false,
    },
    {
      label: t('onboarding.checklist.battery'),
      ok: permissions.batteryOptimizationsIgnored,
      required: true,
    },
    {
      label: t('onboarding.checklist.target'),
      ok: targets.length > 0,
      required: true,
    },
    {
      label: t('onboarding.checklist.rule'),
      ok: rules.length > 0,
      required: false,
    },
  ];

  const pendingRequired = items.filter((item) => item.required && !item.ok).length;
  const pendingMessage =
    pendingRequired === 0
      ? t('onboarding.checklist.allDone')
      : pendingRequired === 1
        ? t('onboarding.checklist.missingOne', { count: pendingRequired })
        : t('onboarding.checklist.missingOther', { count: pendingRequired });

  return (
    <OnboardingPage
      step={4}
      total={4}
      title={t('onboarding.checklist.title')}
      description={t('onboarding.checklist.description')}
      footer={
        <View style={styles.footer}>
          <Button
            mode="contained"
            onPress={() => {
              completeOnboarding();
              router.replace('/');
            }}
          >
            {t('onboarding.checklist.finish')}
          </Button>
          <Button mode="text" onPress={() => router.push('/onboarding/permisos')}>
            {t('onboarding.checklist.reviewPermissions')}
          </Button>
        </View>
      }
    >
      <View>
        {items.map((item) => (
          <List.Item
            key={item.label}
            title={item.label}
            description={
              item.required
                ? t('onboarding.checklist.required')
                : t('onboarding.checklist.optional')
            }
            left={() => (
              <List.Icon
                icon={item.ok ? 'check-circle-outline' : 'alert-circle-outline'}
                color={item.ok ? theme.colors.primary : theme.colors.error}
              />
            )}
          />
        ))}
      </View>

      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {pendingMessage}{' '}
        {t('onboarding.checklist.service', {
          state: service.running
            ? t('onboarding.checklist.serviceRunning')
            : t('onboarding.checklist.serviceStopped'),
        })}
      </Text>
    </OnboardingPage>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: 4,
  },
});
