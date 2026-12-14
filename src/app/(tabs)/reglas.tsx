import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Snackbar, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { selectRules, useConfigStore } from '@/core/stores/config';
import { RuleCard } from '@/features/rules/components/RuleCard';
import { useTranslation } from '@/i18n/useTranslation';

export default function RulesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const rules = useConfigStore(selectRules);
  const toggleRule = useConfigStore((state) => state.toggleRule);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const { t } = useTranslation();

  const handleToggle = useCallback(
    async (id: string, enabled: boolean) => {
      try {
        await toggleRule(id, enabled);
      } catch (cause) {
        setSnackbar(cause instanceof Error ? cause.message : t('rules.toggleError'));
      }
    },
    [toggleRule, t],
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text variant="titleLarge">{t('rules.title')}</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {rules.length === 0
              ? t('rules.emptyHeader')
              : rules.length === 1
                ? t('rules.countOne', { count: rules.length })
                : t('rules.countOther', { count: rules.length })}
          </Text>
        </View>
        <Button
          mode="contained"
          icon="plus"
          onPress={() => router.push('/reglas/nueva')}
          compact
        >
          {t('rules.new')}
        </Button>
      </View>

      <FlashList
        data={rules}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <RuleCard rule={item} onToggle={(enabled) => void handleToggle(item.id, enabled)} />
        )}
        ListEmptyComponent={
          <EmptyState
            title={t('rules.emptyTitle')}
            description={t('rules.emptyDescription')}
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
