import { useLocalSearchParams } from 'expo-router';

import { RuleFormScreen } from '@/features/rules/components/RuleFormScreen';

export default function EditRuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <RuleFormScreen ruleId={id ?? null} />;
}
