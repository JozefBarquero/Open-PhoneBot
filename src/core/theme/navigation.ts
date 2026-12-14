import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import type { MD3Theme } from 'react-native-paper';

/**
 * Maps the Paper MD3 palette onto the navigation theme so headers, tab bars
 * and screen backgrounds share the same colours as the components.
 */
export function toNavigationTheme(paper: MD3Theme, isDark: boolean): Theme {
  const base = isDark ? DarkTheme : DefaultTheme;

  return {
    ...base,
    dark: isDark,
    colors: {
      ...base.colors,
      primary: paper.colors.primary,
      background: paper.colors.background,
      card: paper.colors.surface,
      text: paper.colors.onSurface,
      border: paper.colors.outlineVariant,
      notification: paper.colors.error,
    },
  };
}
