import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text, useTheme } from 'react-native-paper';

import { targetLabel } from '@/core/format/labels';
import type { Target } from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

type TargetSelectorProps = {
  targets: Target[];
  value: string[];
  onChange: (targetIds: string[]) => void;
  error?: string;
};

export function TargetSelector({ targets, value, onChange, error }: TargetSelectorProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t, tMessage } = useTranslation();

  function toggle(id: string) {
    if (value.includes(id)) {
      onChange(value.filter((item) => item !== id));
      return;
    }
    onChange([...value, id]);
  }

  if (targets.length === 0) {
    return (
      <View style={styles.empty}>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('rules.targets.empty')}
        </Text>
        <Button mode="outlined" icon="plus" onPress={() => router.push('/destinos/nueva')}>
          {t('rules.targets.create')}
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        {targets.map((target) => {
          const selected = value.includes(target.id);
          const disabled = !target.enabled;

          return (
            <Chip
              key={target.id}
              selected={selected}
              disabled={disabled}
              icon={selected ? 'check' : 'send-outline'}
              onPress={() => toggle(target.id)}
              accessibilityLabel={t('a11y.targetChip', {
                name: target.name,
                type: targetLabel(t, target.type),
              })}
            >
              {`${target.name} · ${targetLabel(t, target.type)}`}
            </Chip>
          );
        })}
      </View>

      {targets.every((target) => !target.enabled) ? (
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('rules.targets.allDisabled')}
        </Text>
      ) : null}

      <Button
        mode="text"
        icon="plus"
        compact
        onPress={() => router.push('/destinos/nueva')}
        style={styles.addButton}
      >
        {t('rules.targets.add')}
      </Button>

      {error ? (
        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
          {tMessage(error)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignSelf: 'flex-start',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  container: {
    gap: 6,
  },
  empty: {
    gap: 12,
  },
});
