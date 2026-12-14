import type { Control, FieldPath, FieldPathValue } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { List, SegmentedButtons, Switch, Text, useTheme } from 'react-native-paper';

import { FormTextInput } from '@/components/FormTextInput';
import type { RuleFormValues } from '@/features/rules/validation';
import { AppSelector } from '@/features/rules/components/AppSelector';
import { useTranslation } from '@/i18n/useTranslation';

type FieldProps<N extends FieldPath<RuleFormValues>> = {
  control: Control<RuleFormValues>;
  name: N;
  label: string;
  helper?: string;
  keyboardType?: 'default' | 'numeric' | 'url';
  multiline?: boolean;
  maxLength?: number;
};

type FormControl = Control<RuleFormValues>;

function TextField<N extends FieldPath<RuleFormValues>>({
  control,
  name,
  label,
  helper,
  keyboardType,
  multiline,
  maxLength,
}: FieldProps<N>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormTextInput
          label={label}
          value={String(field.value ?? '')}
          onChangeText={field.onChange}
          error={fieldState.error?.message}
          helper={helper}
          keyboardType={keyboardType}
          multiline={multiline}
          maxLength={maxLength}
        />
      )}
    />
  );
}

function SwitchField<N extends FieldPath<RuleFormValues>>({
  control,
  name,
  label,
  helper,
}: Pick<FieldProps<N>, 'control' | 'name' | 'label' | 'helper'>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <List.Item
          title={label}
          description={helper}
          right={() => (
            <Switch value={Boolean(field.value)} onValueChange={field.onChange} />
          )}
          style={styles.switchItem}
        />
      )}
    />
  );
}

function SegmentedField<N extends FieldPath<RuleFormValues>>({
  control,
  name,
  buttons,
}: {
  control: FormControl;
  name: N;
  buttons: { value: string; label: string }[];
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SegmentedButtons
          value={String(field.value)}
          onValueChange={field.onChange}
          buttons={buttons}
          style={styles.segmented}
        />
      )}
    />
  );
}

type TriggerFieldsProps = {
  control: FormControl;
  triggerType: RuleFormValues['triggerType'];
};

/** Fields that depend on the selected trigger. */
export function TriggerFields({ control, triggerType }: TriggerFieldsProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  if (triggerType === 'battery_low') {
    return (
      <View style={styles.container}>
        <SegmentedField
          control={control}
          name="thresholdPercent"
          buttons={[
            { value: '15', label: '15 %' },
            { value: '30', label: '30 %' },
          ]}
        />
        <TextField
          control={control}
          name="rearmDeltaPercent"
          label={t('rules.trigger.rearmUp.label')}
          helper={t('rules.trigger.rearmUp.helper')}
          keyboardType="numeric"
        />
      </View>
    );
  }

  if (triggerType === 'battery_full') {
    return (
      <View style={styles.container}>
        <TextField
          control={control}
          name="batteryFullPercent"
          label={t('rules.trigger.batteryLevel.label')}
          helper={t('rules.trigger.batteryLevel.helper')}
          keyboardType="numeric"
        />
        <TextField
          control={control}
          name="rearmDeltaPercent"
          label={t('rules.trigger.rearmDown.label')}
          helper={t('rules.trigger.rearmDown.helper')}
          keyboardType="numeric"
        />
      </View>
    );
  }

  if (triggerType === 'wifi_connected' || triggerType === 'wifi_disconnected') {
    return (
      <View style={styles.container}>
        <TextField
          control={control}
          name="ssid"
          label={t('rules.trigger.ssid.label')}
          helper={t('rules.trigger.ssid.helper')}
        />
        <SwitchField
          control={control}
          name="matchCase"
          label={t('rules.trigger.matchCase.label')}
          helper={t('rules.trigger.matchCase.helper')}
        />
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('rules.trigger.wifiNote')}
        </Text>
      </View>
    );
  }

  if (triggerType === 'notification') {
    return (
      <View style={styles.container}>
        <Controller
          control={control}
          name="packageNames"
          render={({ field, fieldState }) => (
            <AppSelector
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <SwitchField
          control={control}
          name="excludeOngoing"
          label={t('rules.trigger.excludeOngoing.label')}
          helper={t('rules.trigger.excludeOngoing.helper')}
        />
        <TextField
          control={control}
          name="titleContains"
          label={t('rules.trigger.titleContains.label')}
          maxLength={80}
        />
        <TextField
          control={control}
          name="textContains"
          label={t('rules.trigger.textContains.label')}
          maxLength={80}
        />
      </View>
    );
  }

  return (
    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
      {triggerType === 'boot'
        ? t('rules.trigger.bootNote')
        : t('rules.trigger.noConfig')}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  segmented: {
    marginBottom: 8,
  },
  switchItem: {
    paddingHorizontal: 0,
    paddingVertical: 2,
  },
});

// Keeps the generic value type imported for consumers that need it.
export type RuleFieldValue<N extends FieldPath<RuleFormValues>> = FieldPathValue<
  RuleFormValues,
  N
>;
