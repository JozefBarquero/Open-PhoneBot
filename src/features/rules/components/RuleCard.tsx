import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Switch, Text, useTheme } from 'react-native-paper';

import { formatRelative } from '@/core/format/dates';
import { triggerLabel } from '@/core/format/labels';
import type { Rule } from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

type RuleCardProps = {
  rule: Rule;
  onToggle: (enabled: boolean) => void;
};

export function RuleCard({ rule, onToggle }: RuleCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t, language } = useTranslation();

  const targetCount =
    rule.targetIds.length === 1
      ? t('rules.card.targetsOne', { count: rule.targetIds.length })
      : t('rules.card.targetsOther', { count: rule.targetIds.length });

  return (
    <Card mode="contained" style={styles.card}>
      <Card.Content>
        <View style={styles.row}>
          <Pressable
            style={styles.textArea}
            onPress={() => router.push(`/reglas/${rule.id}`)}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.editRule', { name: rule.name })}
          >
            <Text variant="titleMedium" numberOfLines={1}>
              {rule.name}
            </Text>
            <Text
              variant="bodySmall"
              style={{ color: theme.colors.onSurfaceVariant }}
              numberOfLines={1}
            >
              {triggerLabel(t, rule.triggerType)} · {targetCount}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {rule.lastFiredAt
                ? t('rules.card.lastDelivery', {
                    relative: formatRelative(rule.lastFiredAt, language),
                  })
                : t('rules.card.neverRun')}
            </Text>
          </Pressable>

          <Switch value={rule.enabled} onValueChange={onToggle} />
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 8,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  textArea: {
    flex: 1,
    gap: 2,
    minHeight: 56,
    justifyContent: 'center',
  },
});
