import {
  MD3DarkTheme,
  MD3LightTheme,
  type MD3Theme,
} from 'react-native-paper';

/**
 * Single source of truth for the app palette.
 *
 * React Native Paper's MD3 themes already cover typography, elevation and
 * component tokens; we only override the brand colours so every screen stays
 * consistent.
 */

const brand = {
  primary: '#1B6C6F',
  secondary: '#4A6365',
  tertiary: '#5C5B7D',
} as const;

export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: brand.primary,
    onPrimary: '#FFFFFF',
    primaryContainer: '#A7EFF2',
    onPrimaryContainer: '#002021',
    secondary: brand.secondary,
    secondaryContainer: '#CCE8EA',
    onSecondaryContainer: '#051F21',
    tertiary: brand.tertiary,
    tertiaryContainer: '#E2DFFF',
    onTertiaryContainer: '#181834',
    background: '#F6FAFA',
    surface: '#F6FAFA',
    surfaceVariant: '#DAE4E5',
    outline: '#6F797A',
    error: '#BA1A1A',
  },
};

export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#8BD3D6',
    onPrimary: '#003739',
    primaryContainer: '#005051',
    onPrimaryContainer: '#A7EFF2',
    secondary: '#B0CCCE',
    secondaryContainer: '#334B4D',
    onSecondaryContainer: '#CCE8EA',
    tertiary: '#C5C2EA',
    tertiaryContainer: '#444363',
    onTertiaryContainer: '#E2DFFF',
    background: '#0E1414',
    surface: '#0E1414',
    surfaceVariant: '#3F4949',
    outline: '#8A9494',
    error: '#FFB4AB',
  },
};
