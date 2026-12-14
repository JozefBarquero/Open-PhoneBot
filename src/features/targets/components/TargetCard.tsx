import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Switch, Text, useTheme } from 'react-native-paper';

import { targetLabel } from '@/core/format/labels';
import type { Target } from '@/core/native/phonebot';
import { secretFieldFor } from '@/features/targets/model';
import { useTranslation } from '@/i18n/useTranslation';

type TargetCardProps = {
  target: Target;
  onToggle: (enabled: boolean) => void;
};

export function TargetCard({ target, onToggle }: TargetCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  const needsSecret = target.type === 'telegram' || target.type === 'smtp';
  const ready = !needsSecret || target.hasSecret;
  const secretLabel =
    secretFieldFor(target.type) === 'password'
      ? t('targets.card.password')
      : t('targets.card.token');

  return (
    <Card mode="contained" style={styles.card}>
      <Card.Content>
        <View style={styles.row}>
          <Pressable
            style={styles.textArea}
            onPress={() => router.push(`/destinos/${target.id}`)}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.editTarget', { name: target.name })}
          >
            <Text variant="titleMedium" numberOfLines={1}>
              {target.name}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {targetLabel(t, target.type)}
            </Text>
            <Text
              variant="bodySmall"
              style={{ color: ready ? theme.colors.primary : theme.colors.error }}
            >
              {ready
                ? t('targets.card.configured')
                : t('targets.card.missingSecret', { secret: secretLabel })}
            </Text>
          </Pressable>

          <Switch value={target.enabled} onValueChange={onToggle} />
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
    justifyContent: 'center',
    minHeight: 56,
  },
});
