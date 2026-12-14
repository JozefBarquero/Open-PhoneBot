import { Linking, StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { ISSUES_URL, REPO_URL } from '@/core/links';
import { useTranslation } from '@/i18n/useTranslation';

const POINTS = [
  { title: 'privacy.read.title', body: 'privacy.read.body' },
  { title: 'privacy.notRead.title', body: 'privacy.notRead.body' },
  { title: 'privacy.data.title', body: 'privacy.data.body' },
  { title: 'privacy.credentials.title', body: 'privacy.credentials.body' },
  { title: 'privacy.logs.title', body: 'privacy.logs.body' },
] as const;

export default function PrivacyScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Screen>
      {POINTS.map((point) => (
        <SectionCard key={point.title} title={t(point.title)}>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {t(point.body)}
          </Text>
        </SectionCard>
      ))}

      <View style={styles.footer}>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('privacy.footer')}
        </Text>
        <Button
          mode="text"
          icon="open-in-new"
          style={styles.link}
          onPress={() => void Linking.openURL(REPO_URL)}
        >
          {t('privacy.source')}
        </Button>
        <Button
          mode="text"
          icon="bug-outline"
          style={styles.link}
          onPress={() => void Linking.openURL(ISSUES_URL)}
        >
          {t('privacy.issue')}
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  link: {
    marginTop: 12,
  },
});
