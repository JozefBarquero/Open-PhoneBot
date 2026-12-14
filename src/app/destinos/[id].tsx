import { useLocalSearchParams } from 'expo-router';

import { TargetFormScreen } from '@/features/targets/components/TargetFormScreen';

export default function EditTargetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <TargetFormScreen targetId={id ?? null} />;
}
