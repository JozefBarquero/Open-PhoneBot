import * as Application from 'expo-application';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Snackbar, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { PhoneBot } from '@/core/native/phonebot';
import { useConfigStore } from '@/core/stores/config';
import { useUiStore } from '@/core/stores/ui';
import { sanitizeConfigSnapshot } from '@/features/targets/export';
import { useTranslation } from '@/i18n/useTranslation';

export default function AdvancedScreen() {
  const theme = useTheme();
  const hydrate = useConfigStore((state) => state.hydrate);
  const resetOnboarding = useUiStore((state) => state.resetOnboarding);
  const { t } = useTranslation();

  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function exportConfig() {
    setBusy(true);
    try {
      const snapshot = await PhoneBot.getConfig();
      const safe = sanitizeConfigSnapshot(snapshot);
      await Clipboard.setStringAsync(JSON.stringify(safe, null, 2));
      setSnackbar(t('advanced.exportSuccess'));
    } catch (cause) {
      setSnackbar(cause instanceof Error ? cause.message : t('advanced.exportError'));
    } finally {
      setBusy(false);
    }
  }

  async function clearLogs() {
    setBusy(true);
    try {
      await PhoneBot.clearLogs();
      await hydrate();
      setSnackbar(t('advanced.clearLogsSuccess'));
    } catch (cause) {
      setSnackbar(
        cause instanceof Error ? cause.message : t('advanced.clearLogsError'),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Screen>
        <SectionCard title={t('advanced.diagnostics.title')}>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('advanced.package')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {Application.applicationId ?? t('advanced.unknown')}
            </Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('advanced.version')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {Application.nativeApplicationVersion ?? '—'} (
              {Application.nativeBuildVersion ?? '—'})
            </Text>
          </View>
        </SectionCard>

        <SectionCard
          title={t('advanced.data.title')}
          description={t('advanced.data.description')}
        >
          <Button
            mode="outlined"
            icon="content-copy"
            onPress={() => void exportConfig()}
            loading={busy}
            disabled={busy}
            style={styles.button}
          >
            {t('advanced.export')}
          </Button>
          <Button
            mode="outlined"
            icon="delete-sweep-outline"
            onPress={() => void clearLogs()}
            loading={busy}
            disabled={busy}
            style={styles.button}
          >
            {t('advanced.clearLogs')}
          </Button>
        </SectionCard>

        <SectionCard title={t('advanced.tutorial.title')}>
          <Button
            mode="text"
            icon="restart"
            onPress={resetOnboarding}
            style={styles.button}
          >
            {t('advanced.resetOnboarding')}
          </Button>
        </SectionCard>
      </Screen>

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={5000}>
        {snackbar ?? ''}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 8,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
