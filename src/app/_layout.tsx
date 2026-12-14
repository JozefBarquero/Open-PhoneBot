import { StatusBar } from 'expo-status-bar';
import { Stack, ThemeProvider, useRouter } from 'expo-router';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View, useColorScheme } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { Button, PaperProvider, Text, useTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PhoneBot } from '@/core/native/phonebot';
import { useConfigStore } from '@/core/stores/config';
import { useUiStore } from '@/core/stores/ui';
import { darkTheme, lightTheme } from '@/core/theme';
import { toNavigationTheme } from '@/core/theme/navigation';
import { useTranslation } from '@/i18n/useTranslation';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const paperTheme = isDark ? darkTheme : lightTheme;
  const navigationTheme = toNavigationTheme(paperTheme, isDark);

  const preventScreenCapture = useUiStore((state) => state.preventScreenCapture);
  const refreshSystemLanguage = useUiStore((state) => state.refreshSystemLanguage);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        refreshSystemLanguage();
      }
    });

    return () => subscription.remove();
  }, [refreshSystemLanguage]);

  return (
    <SafeAreaProvider>
      <KeyboardProvider>
        <PaperProvider theme={paperTheme}>
          <ThemeProvider value={navigationTheme}>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <RootNavigator />
            {preventScreenCapture ? <ScreenCaptureGuard /> : null}
          </ThemeProvider>
        </PaperProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}

function ScreenCaptureGuard() {
  usePreventScreenCapture();
  return null;
}

function RootNavigator() {
  const status = useConfigStore((state) => state.status);
  const hydrate = useConfigStore((state) => state.hydrate);
  const error = useConfigStore((state) => state.error);
  const onboardingDone = useUiStore((state) => state.onboardingDone);
  const { t, language } = useTranslation();

  const router = useRouter();
  const gateChecked = useRef(false);

  useEffect(() => {
    if (status === 'idle') {
      void hydrate();
    }
  }, [status, hydrate]);

  // Native notifications and background workers cannot read the JS catalogs.
  useEffect(() => {
    void PhoneBot.setLanguage(language).catch((cause) => {
      console.warn('Could not sync the native language', cause);
    });
  }, [language]);

  const configReady = status === 'ready' || status === 'error';

  // Gate only once per session. Re-evaluating on every navigation would bounce
  // the user out of a screen they opened *from* the onboarding flow (creating
  // the first target, for example).
  useEffect(() => {
    if (!configReady || gateChecked.current) {
      return;
    }
    gateChecked.current = true;

    if (!onboardingDone) {
      router.replace('/onboarding/bienvenida');
    }
  }, [configReady, onboardingDone, router]);

  return (
    <View style={styles.root}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen
          name="reglas/nueva"
          options={{ headerShown: true, title: t('nav.newRule') }}
        />
        <Stack.Screen
          name="reglas/[id]"
          options={{ headerShown: true, title: t('nav.editRule') }}
        />
        <Stack.Screen
          name="destinos/nueva"
          options={{ headerShown: true, title: t('nav.newDestination') }}
        />
        <Stack.Screen
          name="destinos/[id]"
          options={{ headerShown: true, title: t('nav.destination') }}
        />
        <Stack.Screen
          name="registros/[id]"
          options={{ headerShown: true, title: t('nav.logDetail') }}
        />
        <Stack.Screen
          name="ajustes/bateria"
          options={{ headerShown: true, title: t('nav.batteryGuide') }}
        />
        <Stack.Screen
          name="ajustes/privacidad"
          options={{ headerShown: true, title: t('nav.privacy') }}
        />
        <Stack.Screen
          name="ajustes/avanzado"
          options={{ headerShown: true, title: t('nav.advanced') }}
        />
        <Stack.Screen
          name="ajustes/acerca"
          options={{ headerShown: true, title: t('nav.about') }}
        />
        <Stack.Screen
          name="ajustes/idioma"
          options={{ headerShown: true, title: t('nav.language') }}
        />
      </Stack>

      {status === 'loading' || status === 'idle' ? (
        <View style={styles.overlay} pointerEvents="auto">
          <ActivityIndicator size="large" />
          <Text variant="bodyMedium" style={styles.overlayText}>
            {t('root.loading')}
          </Text>
        </View>
      ) : null}

      {status === 'error' ? (
        <View style={styles.overlay} pointerEvents="auto">
          <ErrorState message={error} onRetry={() => void hydrate()} />
        </View>
      ) : null}
    </View>
  );
}

function ErrorState({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={[styles.errorCard, { backgroundColor: theme.colors.surface }]}>
      <Text variant="titleMedium">{t('root.errorTitle')}</Text>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {message ?? t('root.errorBody')}
      </Text>
      <Button mode="contained" onPress={onRetry} style={styles.errorButton}>
        {t('root.retry')}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  errorButton: {
    marginTop: 8,
  },
  errorCard: {
    borderRadius: 16,
    gap: 8,
    margin: 24,
    padding: 20,
  },
  overlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    gap: 12,
    justifyContent: 'center',
  },
  overlayText: {
    color: '#FFFFFF',
  },
  root: {
    flex: 1,
  },
});
