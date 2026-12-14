import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button, Divider, Snackbar, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDateTime } from '@/core/format/dates';
import { STATUS_TONES, statusLabel, triggerLabel } from '@/core/format/labels';
import { PhoneBot, type LogEntry } from '@/core/native/phonebot';
import { selectTargets, useConfigStore } from '@/core/stores/config';
import { useTranslation } from '@/i18n/useTranslation';

export default function LogDetailScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const targets = useConfigStore(selectTargets);
  const { t, language } = useTranslation();

  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError(t('logs.detail.missingId'));
        setLoading(false);
        return;
      }

      try {
        const result = await PhoneBot.getLog(id);
        if (!active) {
          return;
        }
        if (result === null) {
          setError(t('logs.detail.notFound'));
        } else {
          setEntry(result);
          setError(null);
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : t('logs.detail.readError'),
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [id, t]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text variant="bodyMedium">{error ?? t('logs.detail.notAvailable')}</Text>
      </View>
    );
  }

  const target = targets.find((candidate) => candidate.id === entry.targetId);

  async function retry() {
    if (!entry) {
      return;
    }
    setRetrying(true);
    try {
      const result = await PhoneBot.retryDelivery(entry.id);
      setSnackbar(
        result.ok
          ? t('logs.detail.retrySuccess', { latency: result.latencyMs })
          : t('logs.detail.retryFailure', {
              error: result.errorMessage ?? t('logs.detail.unknownError'),
            }),
      );
    } catch (cause) {
      setSnackbar(
        cause instanceof Error ? cause.message : t('logs.detail.retryError'),
      );
    } finally {
      setRetrying(false);
    }
  }

  async function copy() {
    if (!entry) {
      return;
    }

    const lines = [
      t('logs.copy.status', { status: statusLabel(t, entry.status) }),
      t('logs.copy.event', { event: triggerLabel(t, entry.triggerType) }),
      t('logs.copy.target', { target: target?.name ?? entry.targetId }),
      t('logs.copy.date', { date: formatDateTime(entry.createdAt, language) }),
      t('logs.copy.attempts', { attempts: entry.attempts }),
      entry.httpStatus !== null ? t('logs.copy.http', { http: entry.httpStatus }) : null,
      entry.latencyMs !== null ? t('logs.copy.latency', { latency: entry.latencyMs }) : null,
      entry.errorCode ? t('logs.copy.code', { code: entry.errorCode }) : null,
      entry.errorMessage ? t('logs.copy.error', { error: entry.errorMessage }) : null,
      '',
      entry.renderedPreview,
    ].filter((line) => line !== null);

    await Clipboard.setStringAsync(lines.join('\n'));
    setSnackbar(t('logs.detail.copySuccess'));
  }

  return (
    <>
      <Screen>
        <SectionCard title={t('logs.detail.title')}>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.status')}</Text>
            <StatusBadge
              tone={STATUS_TONES[entry.status]}
              label={statusLabel(t, entry.status)}
            />
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.target')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {target?.name ?? t('common.destinationDeleted')}
            </Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.event')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {triggerLabel(t, entry.triggerType)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.date')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {formatDateTime(entry.createdAt, language)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.attempts')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {entry.attempts}
            </Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.http')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {entry.httpStatus ?? '—'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">{t('logs.detail.latency')}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {entry.latencyMs !== null ? `${entry.latencyMs} ms` : '—'}
            </Text>
          </View>
        </SectionCard>

        <SectionCard
          title={t('logs.detail.message')}
          description={t('logs.detail.messageDescription')}
        >
          <Text variant="bodyMedium">{entry.renderedPreview || t('common.empty')}</Text>
        </SectionCard>

        {entry.errorMessage ? (
          <SectionCard title={t('logs.detail.error')}>
            <Text variant="bodySmall" style={{ color: theme.colors.error }}>
              {entry.errorCode ?? t('logs.detail.error')}
            </Text>
            <Divider style={styles.divider} />
            <Text variant="bodyMedium">{entry.errorMessage}</Text>
          </SectionCard>
        ) : null}

        {entry.status === 'failed' || entry.status === 'dead' ? (
          <Button
            mode="contained"
            icon="refresh"
            onPress={() => void retry()}
            loading={retrying}
            disabled={retrying}
            style={styles.action}
          >
            {t('logs.detail.retry')}
          </Button>
        ) : null}

        <Button mode="outlined" icon="content-copy" onPress={() => void copy()}>
          {t('logs.detail.copy')}
        </Button>
      </Screen>

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={3000}>
        {snackbar ?? ''}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  action: {
    marginBottom: 8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  divider: {
    marginVertical: 8,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
