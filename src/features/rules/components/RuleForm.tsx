import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, Snackbar, Switch, Text, useTheme } from 'react-native-paper';

import { FormTextInput } from '@/components/FormTextInput';
import { OptionList } from '@/components/OptionList';
import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import {
  TRIGGER_DESCRIPTION_KEYS,
  TRIGGER_LABEL_KEYS,
  TRIGGER_TYPES,
} from '@/core/format/labels';
import { PhoneBot, type Rule, type Template } from '@/core/native/phonebot';
import { selectTargets, useConfigStore } from '@/core/stores/config';
import { TargetSelector } from '@/features/rules/components/TargetSelector';
import { TriggerFields } from '@/features/rules/components/TriggerFields';
import { buildRule, buildTemplate, emptyRuleForm, ruleToForm } from '@/features/rules/model';
import { ruleFormSchema, type RuleFormValues } from '@/features/rules/validation';
import { TemplateEditor } from '@/features/templates/components/TemplateEditor';
import { smallestMessageLimit } from '@/features/targets/limits';
import { useTranslation } from '@/i18n/useTranslation';

type RuleFormProps = {
  rule: Rule | null;
  template: Template | null;
};

export function RuleForm({ rule, template }: RuleFormProps) {
  const theme = useTheme();
  const router = useRouter();
  const targets = useConfigStore(selectTargets);
  const saveRule = useConfigStore((state) => state.saveRule);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const { t, tMessage } = useTranslation();

  const triggerOptions = TRIGGER_TYPES.map((value) => ({
    value,
    label: t(TRIGGER_LABEL_KEYS[value]),
    description: t(TRIGGER_DESCRIPTION_KEYS[value]),
  }));

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RuleFormValues>({
    defaultValues: rule
      ? ruleToForm(rule, template ?? undefined, t('template.defaultBody'))
      : emptyRuleForm(t('template.defaultBody')),
    resolver: zodResolver(ruleFormSchema),
  });

  const triggerType = useWatch({ control, name: 'triggerType' });
  const targetIds = useWatch({ control, name: 'targetIds' });
  const quietEnabled = useWatch({ control, name: 'quietEnabled' });

  const selectedTargets = targets.filter((target) => targetIds.includes(target.id));
  const maxLength = smallestMessageLimit(selectedTargets);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const templateId = rule?.templateId ?? (await PhoneBot.createId());
      const ruleId = rule?.id ?? (await PhoneBot.createId());

      const nextTemplate = buildTemplate(values, {
        templateId,
        createdAt: template?.createdAt,
      });
      const nextRule = buildRule(values, {
        ruleId,
        templateId,
        createdAt: rule?.createdAt,
        lastFiredAt: rule?.lastFiredAt,
      });

      await saveRule(nextRule, nextTemplate);
      router.back();
    } catch (cause) {
      setSnackbar(cause instanceof Error ? cause.message : t('rules.form.saveError'));
    }
  });

  return (
    <>
      <Screen>
        <SectionCard
          title={t('rules.form.name.title')}
          description={t('rules.form.name.description')}
        >
          <Controller
            control={control}
            name="name"
            render={({ field, fieldState }) => (
              <FormTextInput
                label={t('rules.form.name.label')}
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                maxLength={60}
              />
            )}
          />
          <View style={styles.switchRow}>
            <Text variant="bodyMedium">{t('rules.form.enabled')}</Text>
            <Controller
              control={control}
              name="enabled"
              render={({ field }) => (
                <Switch value={field.value} onValueChange={field.onChange} />
              )}
            />
          </View>
        </SectionCard>

        <SectionCard
          title={t('rules.form.trigger.title')}
          description={t('rules.form.trigger.description')}
        >
          <Controller
            control={control}
            name="triggerType"
            render={({ field }) => (
              <OptionList
                options={triggerOptions}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </SectionCard>

        <SectionCard title={t('rules.form.conditions.title')}>
          <TriggerFields control={control} triggerType={triggerType} />
        </SectionCard>

        <SectionCard
          title={t('rules.form.message.title')}
          description={t('rules.form.message.description')}
        >
          <Controller
            control={control}
            name="body"
            render={({ field, fieldState }) => (
              <TemplateEditor
                body={field.value}
                onChangeBody={field.onChange}
                error={fieldState.error?.message}
                maxLength={maxLength}
              />
            )}
          />
        </SectionCard>

        <SectionCard
          title={t('rules.form.targets.title')}
          description={t('rules.form.targets.description')}
        >
          <Controller
            control={control}
            name="targetIds"
            render={({ field, fieldState }) => (
              <TargetSelector
                targets={targets}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </SectionCard>

        <SectionCard
          title={t('rules.form.frequency.title')}
          description={t('rules.form.frequency.description')}
        >
          <Controller
            control={control}
            name="cooldownSec"
            render={({ field, fieldState }) => (
              <FormTextInput
                label={t('rules.form.cooldown.label')}
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                keyboardType="numeric"
                helper={t('rules.form.cooldown.helper')}
              />
            )}
          />

          <View style={styles.switchRow}>
            <Text variant="bodyMedium">{t('rules.form.quiet')}</Text>
            <Controller
              control={control}
              name="quietEnabled"
              render={({ field }) => (
                <Switch value={field.value} onValueChange={field.onChange} />
              )}
            />
          </View>

          {quietEnabled ? (
            <View style={styles.hoursRow}>
              <Controller
                control={control}
                name="quietStart"
                render={({ field, fieldState }) => (
                  <View style={styles.hourField}>
                    <FormTextInput
                      label={t('rules.form.quietFrom')}
                      value={field.value}
                      onChangeText={field.onChange}
                      error={fieldState.error?.message}
                      placeholder="22:00"
                      maxLength={5}
                    />
                  </View>
                )}
              />
              <Controller
                control={control}
                name="quietEnd"
                render={({ field, fieldState }) => (
                  <View style={styles.hourField}>
                    <FormTextInput
                      label={t('rules.form.quietTo')}
                      value={field.value}
                      onChangeText={field.onChange}
                      error={fieldState.error?.message}
                      placeholder="07:00"
                      maxLength={5}
                    />
                  </View>
                )}
              />
            </View>
          ) : null}
        </SectionCard>

        <Button
          mode="contained"
          icon="content-save-outline"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          style={styles.save}
          contentStyle={styles.saveContent}
        >
          {rule ? t('rules.form.saveChanges') : t('rules.form.create')}
        </Button>

        {errors.root?.message ? (
          <Text variant="bodySmall" style={{ color: theme.colors.error }}>
            {tMessage(errors.root.message)}
          </Text>
        ) : null}

        <Text
          variant="bodySmall"
          style={[styles.footnote, { color: theme.colors.onSurfaceVariant }]}
        >
          {t('rules.form.footnote')}
        </Text>
      </Screen>

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={5000}>
        {snackbar ?? ''}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  footnote: {
    marginTop: 8,
  },
  hourField: {
    flex: 1,
  },
  hoursRow: {
    flexDirection: 'row',
    gap: 12,
  },
  save: {
    marginTop: 8,
  },
  saveContent: {
    paddingVertical: 6,
  },
  switchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
});
