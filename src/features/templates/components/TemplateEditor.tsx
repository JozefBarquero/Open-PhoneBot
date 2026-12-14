import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, TextInput, useTheme } from 'react-native-paper';

import { VariableChips } from '@/features/templates/components/VariableChips';
import {
  hasMalformedBraces,
  renderTemplate,
} from '@/features/templates/renderTemplate';
import { sampleContext } from '@/features/templates/variables';
import { useTranslation } from '@/i18n/useTranslation';

type TemplateEditorProps = {
  body: string;
  onChangeBody: (value: string) => void;
  error?: string;
  /** Smallest message size allowed by the selected channels. */
  maxLength?: number;
};

export function TemplateEditor({ body, onChangeBody, error, maxLength }: TemplateEditorProps) {
  const theme = useTheme();
  const { t, tMessage } = useTranslation();
  const [caret, setCaret] = useState(0);
  const [forcedSelection, setForcedSelection] = useState<{ start: number; end: number } | null>(
    null,
  );

  const preview = useMemo(() => renderTemplate(body, sampleContext(t)), [body, t]);
  const malformed = useMemo(() => hasMalformedBraces(body), [body]);

  function insert(token: string) {
    const position = Math.min(caret, body.length);
    const next = `${body.slice(0, position)}${token}${body.slice(position)}`;
    const nextCaret = position + token.length;

    onChangeBody(next);
    setCaret(nextCaret);
    setForcedSelection({ start: nextCaret, end: nextCaret });
  }

  const overLimit = maxLength !== undefined && body.length > maxLength;

  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        label={t('template.message.label')}
        value={body}
        onChangeText={onChangeBody}
        error={Boolean(error) || overLimit}
        multiline
        numberOfLines={6}
        style={styles.input}
        onSelectionChange={(event) => {
          setCaret(event.nativeEvent.selection.start);
          if (forcedSelection !== null) {
            setForcedSelection(null);
          }
        }}
        selection={forcedSelection ?? undefined}
        accessibilityLabel={t('template.message.a11y')}
      />

      <View style={styles.meta}>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {maxLength !== undefined
            ? t('template.charactersLimit', { count: body.length, limit: maxLength })
            : t('template.characters', { count: body.length })}
        </Text>
      </View>

      {error ? (
        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
          {tMessage(error)}
        </Text>
      ) : null}

      <VariableChips onInsert={insert} />

      <Card mode="contained" style={styles.preview}>
        <Card.Content>
          <Text variant="labelLarge" style={styles.previewTitle}>
            {t('template.preview')}
          </Text>
          <Text variant="bodyMedium" style={styles.previewBody}>
            {preview.text.length > 0 ? preview.text : t('template.empty')}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('template.sampleData')}
          </Text>
        </Card.Content>
      </Card>

      {preview.unknownVariables.length > 0 ? (
        <Text variant="bodySmall" style={[styles.warning, { color: theme.colors.tertiary }]}>
          {t('template.unknownVariables', {
            variables: preview.unknownVariables.join(', '),
          })}
        </Text>
      ) : null}

      {malformed ? (
        <Text variant="bodySmall" style={[styles.warning, { color: theme.colors.tertiary }]}>
          {t('template.malformed')}
        </Text>
      ) : null}

      {overLimit ? (
        <Text variant="bodySmall" style={[styles.warning, { color: theme.colors.tertiary }]}>
          {t('template.overLimit', { max: maxLength })}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  input: {
    minHeight: 120,
  },
  meta: {
    alignItems: 'flex-end',
  },
  preview: {
    marginTop: 4,
  },
  previewBody: {
    marginBottom: 6,
    marginTop: 4,
  },
  previewTitle: {
    opacity: 1,
  },
  warning: {},
});
