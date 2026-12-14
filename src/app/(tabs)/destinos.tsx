import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Snackbar, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { selectTargets, useConfigStore } from '@/core/stores/config';
import { TargetCard } from '@/features/targets/components/TargetCard';
import { useTranslation } from '@/i18n/useTranslation';

export default function TargetsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const targets = useConfigStore(selectTargets);
  const toggleTarget = useConfigStore((state) => state.toggleTarget);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const { t } = useTranslation();

  const handleToggle = useCallback(
    async (id: string, enabled: boolean) => {
      try {
        await toggleTarget(id, enabled);
      } catch (cause) {
        setSnackbar(cause instanceof Error ? cause.message : t('targets.toggleError'));
      }
    },
    [toggleTarget, t],
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text variant="titleLarge">{t('targets.title')}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {targets.length === 0
              ? t('targets.emptyHeader')
              : targets.length === 1
                ? t('targets.countOne', { count: targets.length })
                : t('targets.countOther', { count: targets.length })}
          </Text>
        </View>
        <Button
          mode="contained"
          icon="plus"
          onPress={() => router.push('/destinos/nueva')}
          compact
        >
          {t('targets.new')}
        </Button>
      </View>

      <FlashList
        data={targets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TargetCard target={item} onToggle={(enabled) => void handleToggle(item.id, enabled)} />
        )}
        ListEmptyComponent={
          <EmptyState
            title={t('targets.emptyTitle')}
            description={t('targets.emptyDescription')}
          />
        }
      />

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={5000}>
        {snackbar ?? ''}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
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
    paddingTop: 12,
  },
  root: {
    flex: 1,
  },
});
