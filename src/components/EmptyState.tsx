import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

type EmptyStateProps = {
  title: string;
  description: string;
};

/** Placeholder used by every screen that has no data yet. */
export function EmptyState({ title, description }: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      <Text
        variant="bodyMedium"
        style={[styles.description, { color: theme.colors.onSurfaceVariant }]}
      >
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  description: {
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
  },
});
