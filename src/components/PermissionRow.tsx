import { StyleSheet, View } from 'react-native';
import { Button, List, useTheme } from 'react-native-paper';

import { StatusBadge } from '@/components/StatusBadge';
import { useTranslation } from '@/i18n/useTranslation';

type PermissionRowProps = {
  title: string;
  description: string;
  granted: boolean;
  /** Short label for the state when granted, e.g. "Concedido". */
  grantedLabel?: string;
  /** Short label for the state when missing, e.g. "Falta". */
  missingLabel?: string;
  onPress: () => void;
  actionLabel?: string;
};

/**
 * One permission with its live state and a shortcut to the system screen that
 * controls it.
 */
export function PermissionRow({
  title,
  description,
  granted,
  grantedLabel,
  missingLabel,
  onPress,
  actionLabel,
}: PermissionRowProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  const resolvedGrantedLabel = grantedLabel ?? t('permission.granted');
  const resolvedMissingLabel = missingLabel ?? t('permission.missing');
  const resolvedActionLabel = actionLabel ?? t('common.settings');

  return (
    <List.Item
      title={title}
      description={description}
      titleNumberOfLines={2}
      descriptionNumberOfLines={3}
      style={styles.item}
      right={() => (
        <View style={styles.actions}>
          <StatusBadge
            tone={granted ? 'ok' : 'error'}
            label={granted ? resolvedGrantedLabel : resolvedMissingLabel}
          />
          <Button
            mode="text"
            compact
            onPress={onPress}
            accessibilityLabel={t('a11y.openSettings', { title })}
            textColor={theme.colors.primary}
          >
            {resolvedActionLabel}
          </Button>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  item: {
    paddingVertical: 4,
  },
  actions: {
    alignItems: 'flex-end',
    gap: 4,
    justifyContent: 'center',
    marginLeft: 8,
  },
});
