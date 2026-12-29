import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  SegmentedButtons,
  Snackbar,
  Switch,
  Text,
  useTheme,
} from 'react-native-paper';

import { FormTextInput } from '@/components/FormTextInput';
import { OptionList } from '@/components/OptionList';
import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import {
  TARGET_DESCRIPTION_KEYS,
  TARGET_LABEL_KEYS,
  TARGET_TYPES,
} from '@/core/format/labels';
import { PhoneBot, type Target } from '@/core/native/phonebot';
import { useConfigStore } from '@/core/stores/config';
import {
  buildTarget,
  emptyTargetForm,
  secretFieldFor,
  secretLabelKeyFor,
  targetToForm,
} from '@/features/targets/model';
import { targetFormSchema, type TargetFormValues } from '@/features/targets/validation';
import { useTranslation } from '@/i18n/useTranslation';

type TargetFormProps = {
  target: Target | null;
};

export function TargetForm({ target }: TargetFormProps) {
  const theme = useTheme();
  const router = useRouter();
  const saveTarget = useConfigStore((state) => state.saveTarget);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const { t } = useTranslation();

  const typeOptions = TARGET_TYPES.map((value) => ({
    value,
    label: t(TARGET_LABEL_KEYS[value]),
    description: t(TARGET_DESCRIPTION_KEYS[value]),
  }));

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<TargetFormValues>({
    defaultValues: target ? targetToForm(target) : emptyTargetForm('telegram'),
    resolver: zodResolver(targetFormSchema),
  });

  const type = useWatch({ control, name: 'type' });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const id = target?.id ?? (await PhoneBot.createId());
      const nextTarget = buildTarget(values, {
        id,
        createdAt: target?.createdAt,
        hasSecret: target?.hasSecret ?? false,
      });

      await saveTarget(nextTarget, {
        field: secretFieldFor(values.type),
        value: values.secret,
      });

      router.back();
    } catch (cause) {
      setSnackbar(
        cause instanceof Error ? cause.message : t('targets.form.saveError'),
      );
    }
  });

  async function test() {
    if (!target) {
      return;
    }
    setTesting(true);
    try {
      const result = await PhoneBot.testTarget(target.id);
      setSnackbar(
        result.ok
          ? t('targets.form.testSuccess', { latency: result.latencyMs })
          : t('targets.form.testFailure', {
              error: result.errorMessage ?? t('targets.form.unknownError'),
            }),
      );
    } catch (cause) {
      setSnackbar(
        cause instanceof Error ? cause.message : t('targets.form.testError'),
      );
    } finally {
      setTesting(false);
    }
  }

  return (
    <>
      <Screen>
        <SectionCard
          title={t('targets.form.type.title')}
          description={t('targets.form.type.description')}
        >
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <OptionList options={typeOptions} value={field.value} onChange={field.onChange} />
            )}
          />
        </SectionCard>

        <SectionCard title={t('targets.form.details.title')}>
          <Controller
            control={control}
            name="name"
            render={({ field, fieldState }) => (
              <FormTextInput
                label={t('targets.form.name.label')}
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                maxLength={60}
              />
            )}
          />

          <View style={styles.switchRow}>
            <Text variant="bodyMedium">{t('targets.form.enabled')}</Text>
            <Controller
              control={control}
              name="enabled"
              render={({ field }) => (
                <Switch value={field.value} onValueChange={field.onChange} />
              )}
            />
          </View>
        </SectionCard>

        {type === 'telegram' ? (
          <SectionCard title={t('targets.form.telegram.title')}>
            <Controller
              control={control}
              name="chatId"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.chatId.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  helper={t('targets.form.chatId.helper')}
                  autoCapitalize="none"
                />
              )}
            />
            <Controller
              control={control}
              name="parseMode"
              render={({ field }) => (
                <View style={styles.field}>
                  <Text variant="bodySmall" style={styles.label}>
                    {t('targets.form.format.label')}
                  </Text>
                  <SegmentedButtons
                    value={field.value}
                    onValueChange={field.onChange}
                    buttons={[
                      { value: 'none', label: t('targets.form.format.plain') },
                      { value: 'HTML', label: t('targets.form.format.html') },
                    ]}
                  />
                </View>
              )}
            />
          </SectionCard>
        ) : null}

        {type === 'ntfy' ? (
          <SectionCard title={t('targets.form.ntfy.title')}>
            <Controller
              control={control}
              name="serverUrl"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.server.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  helper={t('targets.form.ntfy.server.helper')}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              )}
            />
            <Controller
              control={control}
              name="topic"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.topic.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  helper={t('targets.form.topic.helper')}
                  autoCapitalize="none"
                />
              )}
            />
            <Controller
              control={control}
              name="priority"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.priority.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  keyboardType="numeric"
                  helper={t('targets.form.priority.helper')}
                />
              )}
            />
            <Controller
              control={control}
              name="tags"
              render={({ field }) => (
                <FormTextInput
                  label={t('targets.form.tags.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  helper={t('targets.form.tags.helper')}
                  autoCapitalize="none"
                />
              )}
            />
          </SectionCard>
        ) : null}

        {type === 'smtp' ? (
          <SectionCard title={t('targets.form.smtp.title')}>
            <Controller
              control={control}
              name="host"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.server.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  autoCapitalize="none"
                  placeholder={t('targets.form.smtp.host.placeholder')}
                />
              )}
            />
            <Controller
              control={control}
              name="port"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.port.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  keyboardType="numeric"
                  helper={t('targets.form.port.helper')}
                />
              )}
            />
            <Controller
              control={control}
              name="security"
              render={({ field }) => (
                <View style={styles.field}>
                  <Text variant="bodySmall" style={styles.label}>
                    {t('targets.form.security.label')}
                  </Text>
                  <SegmentedButtons
                    value={field.value}
                    onValueChange={field.onChange}
                    buttons={[
                      { value: 'starttls', label: 'STARTTLS' },
                      { value: 'ssl', label: 'SSL' },
                    ]}
                  />
                </View>
              )}
            />
            <Controller
              control={control}
              name="username"
              render={({ field }) => (
                <FormTextInput
                  label={t('targets.form.username.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  autoCapitalize="none"
                />
              )}
            />
            <Controller
              control={control}
              name="from"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.from.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              )}
            />
            <Controller
              control={control}
              name="to"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.to.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  helper={t('targets.form.to.helper')}
                  autoCapitalize="none"
                  multiline
                />
              )}
            />
            <Controller
              control={control}
              name="subjectTemplate"
              render={({ field }) => (
                <FormTextInput
                  label={t('targets.form.subject.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  helper={t('targets.form.subject.helper')}
                />
              )}
            />
          </SectionCard>
        ) : null}

        {type === 'webhook' ? (
          <SectionCard title={t('targets.form.webhook.title')}>
            <Controller
              control={control}
              name="url"
              render={({ field, fieldState }) => (
                <FormTextInput
                  label={t('targets.form.url.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              )}
            />
            <Controller
              control={control}
              name="preset"
              render={({ field }) => (
                <View style={styles.field}>
                  <Text variant="bodySmall" style={styles.label}>
                    {t('targets.form.bodyFormat.label')}
                  </Text>
                  <SegmentedButtons
                    value={field.value}
                    onValueChange={field.onChange}
                    buttons={[
                      { value: 'generic', label: t('targets.form.bodyFormat.text') },
                      { value: 'discord', label: 'Discord' },
                      { value: 'slack', label: 'Slack' },
                    ]}
                  />
                </View>
              )}
            />
            <Controller
              control={control}
              name="method"
              render={({ field }) => (
                <View style={styles.field}>
                  <Text variant="bodySmall" style={styles.label}>
                    {t('targets.form.method.label')}
                  </Text>
                  <SegmentedButtons
                    value={field.value}
                    onValueChange={field.onChange}
                    buttons={[
                      { value: 'POST', label: 'POST' },
                      { value: 'PUT', label: 'PUT' },
                    ]}
                  />
                </View>
              )}
            />
            <Controller
              control={control}
              name="contentType"
              render={({ field }) => (
                <FormTextInput
                  label={t('targets.form.contentType.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  autoCapitalize="none"
                />
              )}
            />
            <Controller
              control={control}
              name="headers"
              render={({ field }) => (
                <FormTextInput
                  label={t('targets.form.headers.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  helper={t('targets.form.headers.helper')}
                  multiline
                  numberOfLines={3}
                  autoCapitalize="none"
                />
              )}
            />
            <Controller
              control={control}
              name="bodyTemplate"
              render={({ field }) => (
                <FormTextInput
                  label={t('targets.form.bodyTemplate.label')}
                  value={field.value}
                  onChangeText={field.onChange}
                  helper={t('targets.form.bodyTemplate.helper')}
                  multiline
                  numberOfLines={3}
                  autoCapitalize="none"
                />
              )}
            />
          </SectionCard>
        ) : null}

        <SectionCard
          title={t('targets.form.credential.title')}
          description={t('targets.form.credential.description')}
        >
          <Controller
            control={control}
            name="secret"
            render={({ field }) => (
              <FormTextInput
                label={t(secretLabelKeyFor(type))}
                value={field.value}
                onChangeText={field.onChange}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                importantForAutofill="no"
                helper={
                  target?.hasSecret
                    ? t('targets.form.credential.existing')
                    : type === 'telegram' || type === 'smtp'
                      ? t('targets.form.credential.required')
                      : t('targets.form.credential.optional')
                }
              />
            )}
          />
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
          {target ? t('targets.form.saveChanges') : t('targets.form.create')}
        </Button>

        <Button
          mode="outlined"
          icon="send-check-outline"
          onPress={() => void test()}
          loading={testing}
          disabled={!target || testing}
          style={styles.test}
        >
          {t('targets.form.sendTest')}
        </Button>

        {!target ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('targets.form.saveFirst')}
          </Text>
        ) : null}
      </Screen>

      <Snackbar visible={snackbar !== null} onDismiss={() => setSnackbar(null)} duration={6000}>
        {snackbar ?? ''}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
    marginBottom: 12,
  },
  label: {
    opacity: 0.8,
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
  test: {
    marginTop: 8,
  },
});
