import * as Application from 'expo-application';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Divider, List, Switch, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useServiceState } from '@/core/hooks/useServiceState';
import { useUiStore } from '@/core/stores/ui';
import { SUPPORTED_LANGUAGES } from '@/i18n/languages';
import { useTranslation } from '@/i18n/useTranslation';

export default function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { service } = useServiceState();
  const resetOnboarding = useUiStore((state) => state.resetOnboarding);
  const preventScreenCapture = useUiStore((state) => state.preventScreenCapture);
  const setPreventScreenCapture = useUiStore((state) => state.setPreventScreenCapture);
  const { t, language } = useTranslation();

  const version = Application.nativeApplicationVersion ?? t('common.unknown');
  const build = Application.nativeBuildVersion ?? '—';
  const languageName =
    SUPPORTED_LANGUAGES.find((item) => item.code === language)?.nativeName ?? language;

  return (
    <Screen>
      <SectionCard title={t('settings.status.title')} description={t('settings.status.description')}>
        <View style={styles.row}>
          <Text variant="bodyMedium">{t('settings.status.monitoring')}</Text>
          <StatusBadge
            tone={service.running ? 'ok' : 'disabled'}
            label={
              service.running
                ? t('settings.status.running')
                : t('settings.status.stopped')
            }
          />
        </View>
        <View style={styles.row}>
          <Text variant="bodyMedium">{t('settings.status.manufacturer')}</Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {service.manufacturer.length > 0
              ? service.manufacturer
              : t('settings.status.unknown')}
          </Text>
        </View>
        <View style={styles.row}>
          <Text variant="bodyMedium">{t('settings.status.version')}</Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {version} ({build})
          </Text>
        </View>
      </SectionCard>

      <SectionCard title={t('settings.device.title')}>
        <List.Item
          title={t('settings.device.language.title')}
          description={t('language.current', { language: languageName })}
          left={() => <List.Icon icon="translate" />}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => router.push('/ajustes/idioma')}
        />
        <Divider />
        <List.Item
          title={t('settings.device.battery.title')}
          description={t('settings.device.battery.description')}
          left={() => <List.Icon icon="battery-heart-variant" />}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => router.push('/ajustes/bateria')}
        />
        <Divider />
        <List.Item
          title={t('settings.device.about.title')}
          description={t('settings.device.about.description')}
          left={() => <List.Icon icon="information-outline" />}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => router.push('/ajustes/acerca')}
        />
        <Divider />
        <List.Item
          title={t('settings.device.advanced.title')}
          description={t('settings.device.advanced.description')}
          left={() => <List.Icon icon="tune-variant" />}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => router.push('/ajustes/avanzado')}
        />
        <Divider />
        <List.Item
          title={t('settings.device.repeat.title')}
          description={t('settings.device.repeat.description')}
          left={() => <List.Icon icon="restart" />}
          onPress={() => {
            resetOnboarding();
            router.replace('/onboarding/bienvenida');
          }}
        />
      </SectionCard>

      <SectionCard title={t('settings.privacy.title')}>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text variant="bodyMedium">{t('settings.privacy.screenCapture.title')}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {t('settings.privacy.screenCapture.description')}
            </Text>
          </View>
          <Switch
            value={preventScreenCapture}
            onValueChange={setPreventScreenCapture}
            accessibilityLabel={t('settings.privacy.screenCapture.title')}
          />
        </View>
        <Divider />
        <List.Item
          title={t('settings.privacy.policy')}
          description={t('settings.device.privacy.description')}
          left={() => <List.Icon icon="shield-lock-outline" />}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => router.push('/ajustes/privacidad')}
        />
      </SectionCard>

      <Text variant="bodySmall" style={[styles.footer, { color: theme.colors.onSurfaceVariant }]}>
        {t('settings.footer')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 8,
    textAlign: 'center',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  switchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 6,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
});
