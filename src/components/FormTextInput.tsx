import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { KeyboardTypeOptions } from 'react-native';
import { Text, TextInput, useTheme } from 'react-native-paper';

import { useTranslation } from '@/i18n/useTranslation';

type FormTextInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  helper?: string;
  placeholder?: string;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  secureTextEntry?: boolean;
  maxLength?: number;
  right?: ReactNode;
};

export function FormTextInput({
  label,
  value,
  onChangeText,
  error,
  helper,
  placeholder,
  multiline,
  numberOfLines,
  keyboardType,
  autoCapitalize,
  autoCorrect,
  secureTextEntry,
  maxLength,
  right,
}: FormTextInputProps) {
  const theme = useTheme();
  const { tMessage } = useTranslation();
  const errorText = error ? tMessage(error) : undefined;

  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        label={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        error={Boolean(error)}
        multiline={multiline}
        numberOfLines={numberOfLines}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        secureTextEntry={secureTextEntry}
        maxLength={maxLength}
        right={right}
      />
      {errorText ? (
        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
          {errorText}
        </Text>
      ) : helper ? (
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {helper}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
    marginBottom: 12,
  },
});
