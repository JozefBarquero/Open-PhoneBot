import * as Application from 'expo-application';
import { useRouter } from 'expo-router';
import { Image, Linking, StyleSheet, View } from 'react-native';
import { Button, Divider, List, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import {
  ISSUES_URL,
  LICENSE_URL,
  REPO_URL,
  THIRD_PARTY_NOTICES_URL,
  WEBSITE_URL,
} from '@/core/links';
import { useTranslation } from '@/i18n/useTranslation';

function open(url: string) {
  void Linking.openURL(url);
}

export default function AboutScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  const version = Application.nativeApplicationVersion ?? t('about.unknown');
  const build = Application.nativeBuildVersion ?? '—';
  const appId = Application.applicationId ?? t('advanced.unknown');

  return (
    <Screen>
      <SectionCard
        title={t('about.app.title')}
        description={t('about.app.description')}
      >
        <View style={styles.identity}>
          <Image source={require('../../../assets/icon.png')} style={styles.icon} />
          <View style={styles.identityText}>
            <Text variant="bodyMedium">{t('about.app.body')}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {t('about.app.privacy')}
            </Text>
          </View>
        </View>
        <View style={styles.row}>
          <Text variant="bodyMedium">{t('about.version')}</Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {version} ({build})
          </Text>
        </View>
        <View style={styles.row}>
          <Text variant="bodyMedium">{t('about.package')}</Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {appId}
          </Text>
        </View>
      </SectionCard>

      <SectionCard title={t('about.project.title')}>
        <List.Item
          title={t('about.project.source')}
          description={t('about.project.sourceDescription')}
          left={() => <List.Icon icon="source-branch" />}
          right={() => <List.Icon icon="open-in-new" />}
          onPress={() => open(REPO_URL)}
        />
        <Divider />
        <List.Item
          title={t('about.project.issues')}
          description={t('about.project.issuesDescription')}
          left={() => <List.Icon icon="bug-outline" />}
          right={() => <List.Icon icon="open-in-new" />}
          onPress={() => open(ISSUES_URL)}
        />
        <Divider />
        <List.Item
          title={t('about.project.website')}
          description={t('about.project.websiteDescription')}
          left={() => <List.Icon icon="web" />}
          right={() => <List.Icon icon="open-in-new" />}
          onPress={() => open(WEBSITE_URL)}
        />
        <Divider />
        <List.Item
          title={t('about.project.privacy')}
          description={t('about.project.privacyDescription')}
          left={() => <List.Icon icon="shield-lock-outline" />}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => router.push('/ajustes/privacidad')}
        />
      </SectionCard>

      <SectionCard title={t('about.license.title')}>
        <Text variant="bodyMedium">MIT © 2026 Jozef Barquero (Blunnix)</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('about.license.body')}
        </Text>
        <View style={styles.actions}>
          <Button mode="outlined" icon="file-document-outline" onPress={() => open(LICENSE_URL)}>
            {t('about.license.view')}
          </Button>
          <Button
            mode="text"
            icon="format-list-bulleted"
            onPress={() => open(THIRD_PARTY_NOTICES_URL)}
          >
            {t('about.license.thirdParty')}
          </Button>
        </View>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 8,
    marginTop: 8,
  },
  icon: {
    borderRadius: 18,
    height: 72,
    width: 72,
  },
  identity: {
    flexDirection: 'row',
    gap: 14,
    paddingBottom: 8,
  },
  identityText: {
    flex: 1,
    gap: 6,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
