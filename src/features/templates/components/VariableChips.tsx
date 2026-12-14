import { StyleSheet, View } from 'react-native';
import { Chip } from 'react-native-paper';

import { TEMPLATE_VARIABLES } from '@/features/templates/variables';
import { useTranslation } from '@/i18n/useTranslation';

type VariableChipsProps = {
  onInsert: (token: string) => void;
};

/**
 * Tap-to-insert variable chips.
 *
 * The caret position is tracked by the editor, so chips insert where the user
 * left the cursor instead of always appending.
 */
export function VariableChips({ onInsert }: VariableChipsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.wrap}>
      {TEMPLATE_VARIABLES.map((variable) => {
        const label = t(variable.labelKey);
        return (
          <Chip
            key={variable.key}
            compact
            icon="plus"
            onPress={() => onInsert(`{{${variable.key}}}`)}
            accessibilityLabel={t('a11y.insertVariable', { label })}
          >
            {label}
          </Chip>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
