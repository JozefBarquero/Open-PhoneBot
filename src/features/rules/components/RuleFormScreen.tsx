import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { useConfigStore, selectRules, selectTemplates } from '@/core/stores/config';
import { RuleForm } from '@/features/rules/components/RuleForm';
import { useTranslation } from '@/i18n/useTranslation';

type RuleFormScreenProps = {
  /** Null creates a new rule. */
  ruleId: string | null;
};

export function RuleFormScreen({ ruleId }: RuleFormScreenProps) {
  const theme = useTheme();
  const status = useConfigStore((state) => state.status);
  const rules = useConfigStore(selectRules);
  const templates = useConfigStore(selectTemplates);
  const { t } = useTranslation();

  if (ruleId !== null && status !== 'ready') {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  const rule = ruleId === null ? null : (rules.find((item) => item.id === ruleId) ?? null);

  if (ruleId !== null && rule === null) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <EmptyState
          title={t('rules.form.notFoundTitle')}
          description={t('rules.form.notFoundDescription')}
        />
      </View>
    );
  }

  const template = rule ? (templates.find((item) => item.id === rule.templateId) ?? null) : null;

  return <RuleForm key={rule?.id ?? 'new'} rule={rule} template={template} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
});
