import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from '@/i18n/useTranslation';

type OnboardingPageProps = {
  step: number;
  total: number;
  title: string;
  description: string;
  children?: ReactNode;
  footer: ReactNode;
};

export function OnboardingPage({
  step,
  total,
  title,
  description,
  children,
  footer,
}: OnboardingPageProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top,
        },
      ]}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
          {t('onboarding.step', { step, total })}
        </Text>
        <Text variant="headlineSmall">{title}</Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {description}
        </Text>
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <View
        style={[
          styles.footer,
          {
            borderTopColor: theme.colors.outlineVariant,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        {footer}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    marginTop: 8,
  },
  content: {
    gap: 10,
    padding: 20,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  root: {
    flex: 1,
  },
});
