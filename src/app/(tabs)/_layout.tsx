import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTranslation } from '@/i18n/useTranslation';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const ICONS: Record<string, IconName> = {
  index: 'view-dashboard-outline',
  reglas: 'robot-outline',
  destinos: 'send-outline',
  registros: 'text-box-search-outline',
  ajustes: 'cog-outline',
};

export default function TabsLayout() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: theme.colors.surface }]}>
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name={ICONS[route.name] ?? 'circle-outline'}
              color={typeof color === 'string' ? color : undefined}
              size={size}
            />
          ),
        })}
      >
        <Tabs.Screen name="index" options={{ title: t('nav.dashboard') }} />
        <Tabs.Screen name="reglas" options={{ title: t('nav.rules') }} />
        <Tabs.Screen name="destinos" options={{ title: t('nav.destinations') }} />
        <Tabs.Screen name="registros" options={{ title: t('nav.logs') }} />
        <Tabs.Screen name="ajustes" options={{ title: t('nav.settings') }} />
      </Tabs>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
