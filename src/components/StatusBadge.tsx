import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { useTranslation } from '@/i18n/useTranslation';

export type StatusTone = 'ok' | 'warning' | 'error' | 'disabled';

const DEFAULT_LABEL_KEYS = {
  ok: 'status.ok',
  warning: 'status.warning',
  error: 'status.error',
  disabled: 'status.disabled',
} as const;

type StatusBadgeProps = {
  tone: StatusTone;
  /** Overrides the default label for the tone. */
  label?: string;
};

/**
 * Small semantic badge. Always renders text, never colour alone, so the state
 * stays readable for colour-blind users and screen readers.
 */
export function StatusBadge({ tone, label }: StatusBadgeProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  const palette: Record<StatusTone, { background: string; foreground: string }> = {
    ok: {
      background: theme.colors.primaryContainer,
      foreground: theme.colors.onPrimaryContainer,
    },
    warning: {
      background: theme.colors.tertiaryContainer,
      foreground: theme.colors.onTertiaryContainer,
    },
    error: {
      background: theme.colors.errorContainer,
      foreground: theme.colors.onErrorContainer,
    },
    disabled: {
      background: theme.colors.surfaceVariant,
      foreground: theme.colors.onSurfaceVariant,
    },
  };

  const { background, foreground } = palette[tone];
  const text = label ?? t(DEFAULT_LABEL_KEYS[tone]);

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Text variant="labelSmall" style={{ color: foreground }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 24,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
