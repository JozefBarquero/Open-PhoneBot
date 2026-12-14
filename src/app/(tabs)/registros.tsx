import { FlashList } from '@shopify/flash-list';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { LogRow } from '@/features/logs/components/LogRow';
import { useLogs } from '@/core/hooks/useLogs';
import { PhoneBot, type DeliveryStatus } from '@/core/native/phonebot';
import { selectTargets, useConfigStore } from '@/core/stores/config';
import { useUiStore, type LogsFilter } from '@/core/stores/ui';
import { useTranslation } from '@/i18n/useTranslation';

export default function LogsScreen() {
  const theme = useTheme();
  const targets = useConfigStore(selectTargets);
  const filter = useUiStore((state) => state.logsFilter);
  const setFilter = useUiStore((state) => state.setLogsFilter);
  const { t } = useTranslation();

  const filters: { value: LogsFilter; label: string }[] = [
    { value: 'all', label: t('logs.filter.all') },
    { value: 'sent', label: t('logs.filter.sent') },
    { value: 'failed', label: t('logs.filter.failed') },
    { value: 'dead', label: t('logs.filter.dead') },
    { value: 'pending', label: t('logs.filter.pending') },
  ];

  const status: DeliveryStatus | null = filter === 'all' ? null : filter;
  const { entries, error, refresh, hasMore, loadMore, loadingMore } = useLogs({
    limit: 60,
    status,
  });

  const [confirmClear, setConfirmClear] = useState(false);

  const clear = useCallback(async () => {
    try {
      await PhoneBot.clearLogs();
      refresh();
    } finally {
      setConfirmClear(false);
    }
  }, [refresh]);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text variant="titleLarge">{t('logs.title')}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('logs.subtitle')}
          </Text>
        </View>
        <Button mode="text" compact onPress={() => setConfirmClear(true)}>
          {t('logs.clear')}
        </Button>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {filters.map((option) => (
          <Chip
            key={option.value}
            selected={filter === option.value}
            showSelectedOverlay
            onPress={() => setFilter(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </ScrollView>

      {confirmClear ? (
        <View style={styles.confirm}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('logs.clearConfirm')}
          </Text>
          <View style={styles.confirmActions}>
            <Button compact onPress={() => setConfirmClear(false)}>
              {t('common.cancel')}
            </Button>
            <Button mode="contained-tonal" compact onPress={() => void clear()}>
              {t('logs.clear')}
            </Button>
          </View>
        </View>
      ) : null}

      {error ? (
        <Text variant="bodySmall" style={[styles.error, { color: theme.colors.error }]}>
          {error}
        </Text>
      ) : null}

      <FlashList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const target = targets.find((candidate) => candidate.id === item.targetId);
          return (
            <LogRow
              entry={item}
              targetName={target?.name ?? t('common.destinationDeleted')}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title={t('logs.emptyTitle')}
            description={t('logs.emptyDescription')}
          />
        }
        ListFooterComponent={
          hasMore ? (
            <Button
              mode="text"
              loading={loadingMore}
              disabled={loadingMore}
              onPress={loadMore}
              style={styles.more}
            >
              {t('common.loadMore')}
            </Button>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  confirm: {
    alignItems: 'flex-start',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 8,
  },
  error: {
    paddingHorizontal: 16,
  },
  filters: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  list: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  more: {
    marginVertical: 8,
  },
  root: {
    flex: 1,
  },
});
