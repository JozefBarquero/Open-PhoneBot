import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  Divider,
  IconButton,
  Snackbar,
  Text,
  useTheme,
} from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { LogRow } from '@/features/logs/components/LogRow';
import { useLogs } from '@/core/hooks/useLogs';
import { useNativeEvent } from '@/core/hooks/useNativeEvent';
import { usePermissionState } from '@/core/hooks/usePermissionState';
import { useServiceState } from '@/core/hooks/useServiceState';
import { PermissionRow } from '@/components/PermissionRow';
import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { StatusBadge, type StatusTone } from '@/components/StatusBadge';
import { PhoneBot, type SystemSettingsTarget } from '@/core/native/phonebot';
import { selectRules, selectTargets, useConfigStore } from '@/core/stores/config';
import { useTranslation } from '@/i18n/useTranslation';

export default function DashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  const rules = useConfigStore(selectRules);
  const targets = useConfigStore(selectTargets);

  const { permissions, error: permissionError, refresh: refreshPermissions } = usePermissionState();
  const { service, error: serviceError, refresh: refreshService } = useServiceState();
  const { entries, refresh: refreshLogs } = useLogs({ limit: 3 });

  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const openSettings = useCallback(
    async (target: SystemSettingsTarget) => {
      try {
        await PhoneBot.openSystemSettings(target);
      } catch {
        setSnackbar(t('dashboard.service.settingsError'));
      }
    },
    [t],
  );

  const refreshAll = useCallback(() => {
    refreshPermissions();
    refreshService();
    refreshLogs();
  }, [refreshPermissions, refreshService, refreshLogs]);

  // Coming back from the rule editor can start or stop the service.
  useFocusEffect(refreshAll);

  // A delivery can finish while the panel is open.
  const onDeliveryFinished = useCallback(() => {
    refreshLogs();
    refreshService();
  }, [refreshLogs, refreshService]);

  useNativeEvent('onDeliveryFinished', onDeliveryFinished);

  async function toggleService() {
    setBusy(true);
    try {
      if (service.running) {
        await PhoneBot.stopMonitoring();
      } else {
        await PhoneBot.startMonitoring();
      }
      refreshService();
    } catch (cause) {
      setSnackbar(cause instanceof Error ? cause.message : t('dashboard.service.startError'));
    } finally {
      setBusy(false);
    }
  }

  const enabledRules = rules.filter((rule) => rule.enabled).length;
  const enabledTargets = targets.filter((target) => target.enabled).length;
  const serviceTone: StatusTone = service.running ? 'ok' : 'disabled';

  return (
    <>
      <Screen>
        <View style={styles.headerRow}>
          <View>
            <Text variant="headlineSmall">{t('dashboard.title')}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {t('dashboard.subtitle')}
            </Text>
          </View>
        </View>

        <SectionCard
          title={t('dashboard.service.title')}
          description={t('dashboard.service.description')}
          trailing={
            <IconButton
              icon="refresh"
              size={20}
              onPress={refreshAll}
              accessibilityLabel={t('dashboard.service.refresh')}
            />
          }
        >
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('dashboard.service.status')}</Text>
            <StatusBadge
              tone={serviceTone}
              label={
                service.running
                  ? t('dashboard.service.running')
                  : t('dashboard.service.stopped')
              }
            />
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('dashboard.service.manufacturer')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {service.manufacturer.length > 0
                ? service.manufacturer
                : t('dashboard.service.unknown')}
            </Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text variant="headlineSmall">{enabledRules}</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {t('dashboard.service.activeRules')}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text variant="headlineSmall">{enabledTargets}</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {t('dashboard.service.activeTargets')}
              </Text>
            </View>
          </View>

          <Button
            mode="outlined"
            icon={service.running ? 'stop-circle-outline' : 'play-circle-outline'}
            onPress={() => void toggleService()}
            loading={busy}
            disabled={busy}
          >
            {service.running
              ? t('dashboard.service.stop')
              : t('dashboard.service.start')}
          </Button>

          {serviceError ? (
            <Text variant="bodySmall" style={{ color: theme.colors.error }}>
              {serviceError}
            </Text>
          ) : null}
        </SectionCard>

        <SectionCard
          title={t('dashboard.permissions.title')}
          description={t('dashboard.permissions.description')}
        >
          {permissionError ? (
            <Text variant="bodySmall" style={{ color: theme.colors.error }}>
              {permissionError}
            </Text>
          ) : null}
          <PermissionRow
            title={t('dashboard.permission.notifications.title')}
            description={t('dashboard.permission.notifications.description')}
            granted={permissions.notifications}
            onPress={() => void openSettings('app-notifications')}
          />
          <Divider />
          <PermissionRow
            title={t('dashboard.permission.listener.title')}
            description={t('dashboard.permission.listener.description')}
            granted={permissions.notificationListener}
            onPress={() => void openSettings('notification-listener')}
          />
          <Divider />
          <PermissionRow
            title={t('dashboard.permission.battery.title')}
            description={t('dashboard.permission.battery.description')}
            granted={permissions.batteryOptimizationsIgnored}
            grantedLabel={t('dashboard.permission.battery.granted')}
            missingLabel={t('dashboard.permission.battery.missing')}
            onPress={() => void openSettings('battery-optimization')}
          />
          <Divider />
          <PermissionRow
            title={t('dashboard.permission.wifi.title')}
            description={t('dashboard.permission.wifi.description')}
            granted={permissions.nearbyWifi}
            onPress={() => void openSettings('app-details')}
          />
        </SectionCard>

        <SectionCard
          title={t('dashboard.logs.title')}
          description={t('dashboard.logs.description')}
          trailing={
            <Button compact mode="text" onPress={() => router.push('/registros')}>
              {t('dashboard.logs.viewAll')}
            </Button>
          }
        >
          {entries.length === 0 ? (
            <EmptyState
              title={t('dashboard.logs.emptyTitle')}
              description={t('dashboard.logs.emptyDescription')}
            />
          ) : (
            entries.map((entry) => {
              const target = targets.find((item) => item.id === entry.targetId);
              return (
                <LogRow
                  key={entry.id}
                  entry={entry}
                  targetName={target?.name ?? t('common.destinationDeleted')}
                />
              );
            })
          )}
        </SectionCard>

        <SectionCard
          title={t('dashboard.start.title')}
          description={t('dashboard.start.description')}
        >
          <View style={styles.actions}>
            <Button
              mode="contained"
              icon="plus"
              onPress={() => router.push('/reglas/nueva')}
              style={styles.action}
            >
              {t('dashboard.start.newRule')}
            </Button>
            <Button
              mode="outlined"
              icon="send-outline"
              onPress={() => router.push('/destinos/nueva')}
              style={styles.action}
            >
              {t('dashboard.start.newTarget')}
            </Button>
          </View>
        </SectionCard>
      </Screen>

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={5000}>
        {snackbar ?? ''}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
  },
  stats: {
    flexDirection: 'row',
    marginVertical: 12,
  },
});
