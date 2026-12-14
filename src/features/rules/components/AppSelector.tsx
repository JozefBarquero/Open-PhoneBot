import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Checkbox, Chip, List, Searchbar, Text, useTheme } from 'react-native-paper';

import { PhoneBot, type InstalledApp } from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

type AppSelectorProps = {
  value: string[];
  onChange: (packageNames: string[]) => void;
  error?: string;
};

/**
 * Lists launchable apps so the notification trigger does not require typing a
 * package name by hand. Visibility is scoped by the module's `<queries>` block,
 * so no QUERY_ALL_PACKAGES permission is needed.
 */
export function AppSelector({ value, onChange, error }: AppSelectorProps) {
  const theme = useTheme();
  const { t, tMessage } = useTranslation();
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const list = await PhoneBot.getInstalledApps();
        if (active) {
          setApps(list);
          setLoadError(null);
        }
      } catch (cause) {
        if (active) {
          setLoadError(
            cause instanceof Error ? cause.message : 'rules.apps.loadError',
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  const byPackage = useMemo(() => {
    const map = new Map<string, InstalledApp>();
    apps.forEach((app) => map.set(app.packageName, app));
    return map;
  }, [apps]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches =
      needle.length === 0
        ? apps
        : apps.filter(
            (app) =>
              app.label.toLowerCase().includes(needle) ||
              app.packageName.toLowerCase().includes(needle),
          );

    return matches.slice(0, 30);
  }, [apps, query]);

  function toggle(packageName: string) {
    if (value.includes(packageName)) {
      onChange(value.filter((item) => item !== packageName));
      return;
    }
    onChange([...value, packageName]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text variant="bodySmall">{t('rules.apps.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loadError ? (
        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
          {tMessage(loadError)}
        </Text>
      ) : null}

      {value.length > 0 ? (
        <View style={styles.selected}>
          {value.map((packageName) => (
            <Chip
              key={packageName}
              compact
              onClose={() => toggle(packageName)}
              closeIcon="close"
            >
              {byPackage.get(packageName)?.label ?? packageName}
            </Chip>
          ))}
        </View>
      ) : (
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('rules.apps.noneSelected')}
        </Text>
      )}

      <Searchbar
        placeholder={t('rules.apps.search')}
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <ScrollView style={styles.list} nestedScrollEnabled>
        {filtered.length === 0 ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('rules.apps.noMatches')}
          </Text>
        ) : (
          filtered.map((app) => (
            <List.Item
              key={app.packageName}
              title={app.label}
              description={app.packageName}
              descriptionNumberOfLines={1}
              onPress={() => toggle(app.packageName)}
              left={() => (
                <Checkbox
                  status={value.includes(app.packageName) ? 'checked' : 'unchecked'}
                  onPress={() => toggle(app.packageName)}
                />
              )}
              style={styles.item}
            />
          ))
        )}
      </ScrollView>

      {error ? (
        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
          {tMessage(error)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  container: {
    gap: 8,
  },
  item: {
    paddingVertical: 0,
  },
  list: {
    maxHeight: 280,
  },
  search: {
    elevation: 0,
  },
  selected: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
