import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { selectTargets, useConfigStore } from '@/core/stores/config';
import { TargetForm } from '@/features/targets/components/TargetForm';
import { useTranslation } from '@/i18n/useTranslation';

type TargetFormScreenProps = {
  /** Null creates a new target. */
  targetId: string | null;
};

export function TargetFormScreen({ targetId }: TargetFormScreenProps) {
  const theme = useTheme();
  const status = useConfigStore((state) => state.status);
  const targets = useConfigStore(selectTargets);
  const { t } = useTranslation();

  if (targetId !== null && status !== 'ready') {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  const target =
    targetId === null ? null : (targets.find((item) => item.id === targetId) ?? null);

  if (targetId !== null && target === null) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <EmptyState
          title={t('targets.form.notFoundTitle')}
          description={t('targets.form.notFoundDescription')}
        />
      </View>
    );
  }

  return <TargetForm key={target?.id ?? 'new'} target={target} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
});
