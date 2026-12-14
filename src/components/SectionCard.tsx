import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';

type SectionCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
  /** Optional element rendered at the right edge of the header. */
  trailing?: ReactNode;
};

/** Card with a consistent header used across the app. */
export function SectionCard({ title, description, children, trailing }: SectionCardProps) {
  return (
    <Card mode="contained" style={styles.card}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text variant="titleMedium">{title}</Text>
            {description ? (
              <Text variant="bodySmall" style={styles.description}>
                {description}
              </Text>
            ) : null}
          </View>
          {trailing}
        </View>
        <View style={styles.body}>{children}</View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  body: {
    marginTop: 12,
  },
  description: {
    marginTop: 2,
    opacity: 0.7,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
  },
});
