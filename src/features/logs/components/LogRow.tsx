import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { List, Text, useTheme } from 'react-native-paper';

import { StatusBadge } from '@/components/StatusBadge';
import { formatRelative } from '@/core/format/dates';
import { STATUS_TONES, statusLabel, triggerLabel } from '@/core/format/labels';
import type { LogEntry } from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

type LogRowProps = {
  entry: LogEntry;
  targetName: string;
};

export function LogRow({ entry, targetName }: LogRowProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t, language } = useTranslation();

  return (
    <List.Item
      title={entry.renderedPreview || t('common.noContent')}
      titleNumberOfLines={2}
      description={`${targetName} · ${triggerLabel(t, entry.triggerType)}`}
      descriptionNumberOfLines={1}
      onPress={() => router.push(`/registros/${entry.id}`)}
      right={() => (
        <View style={styles.right}>
          <StatusBadge
            tone={STATUS_TONES[entry.status]}
            label={statusLabel(t, entry.status)}
          />
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {formatRelative(entry.createdAt, language)}
          </Text>
        </View>
      )}
      style={styles.item}
    />
  );
}

const styles = StyleSheet.create({
  item: {
    paddingVertical: 8,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
    justifyContent: 'center',
    marginLeft: 8,
  },
});
