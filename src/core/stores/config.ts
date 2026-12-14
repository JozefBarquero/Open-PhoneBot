import { create } from 'zustand';

import {
  PhoneBot,
  type Rule,
  type SecretField,
  type Target,
  type Template,
} from '@/core/native/phonebot';

type ConfigStatus = 'idle' | 'loading' | 'ready' | 'error';

type ConfigState = {
  status: ConfigStatus;
  error: string | null;
  rules: Rule[];
  targets: Target[];
  templates: Template[];

  /** Reads the full snapshot from the native store. */
  hydrate: () => Promise<void>;

  /** Saves the template first, then the rule that references it. */
  saveRule: (rule: Rule, template: Template) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  toggleRule: (id: string, enabled: boolean) => Promise<void>;

  saveTarget: (
    target: Target,
    secret: { field: SecretField; value: string } | null,
  ) => Promise<void>;
  deleteTarget: (id: string) => Promise<void>;
  toggleTarget: (id: string, enabled: boolean) => Promise<void>;
};

function messageOf(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'Se produjo un error inesperado.';
}

export const useConfigStore = create<ConfigState>((set, get) => {
  async function load(showLoading: boolean): Promise<void> {
    if (showLoading) {
      set({ status: 'loading' });
    }

    try {
      const snapshot = await PhoneBot.getConfig();
      set({
        rules: snapshot.rules,
        targets: snapshot.targets,
        templates: snapshot.templates,
        status: 'ready',
        error: null,
      });
    } catch (cause) {
      set({ status: 'error', error: messageOf(cause) });
    }
  }

  async function mutate(action: () => Promise<void>): Promise<void> {
    try {
      await action();
      await load(false);
    } catch (cause) {
      const message = messageOf(cause);
      set({ error: message });
      throw new Error(message);
    }
  }

  return {
    status: 'idle',
    error: null,
    rules: [],
    targets: [],
    templates: [],

    hydrate: () => load(true),

    saveRule: (rule, template) =>
      mutate(async () => {
        await PhoneBot.saveTemplate(template);
        await PhoneBot.saveRule(rule);
      }),

    deleteRule: (id) =>
      mutate(async () => {
        await PhoneBot.deleteRule(id);
      }),

    toggleRule: (id, enabled) =>
      mutate(async () => {
        await PhoneBot.setRuleEnabled(id, enabled);
      }),

    saveTarget: (target, secret) =>
      mutate(async () => {
        // An empty field means "keep the stored secret"; a blank secret on a new
        // target simply means it has none yet.
        if (secret && secret.value.trim().length > 0) {
          await PhoneBot.setSecret(target.id, secret.field, secret.value);
        }
        await PhoneBot.saveTarget(target);
      }),

    deleteTarget: (id) =>
      mutate(async () => {
        await PhoneBot.deleteTarget(id);
      }),

    toggleTarget: (id, enabled) =>
      mutate(async () => {
        await PhoneBot.setTargetEnabled(id, enabled);
      }),
  };
});

/** Convenience selectors used by screens. */
export const selectRules = (state: ConfigState) => state.rules;
export const selectTargets = (state: ConfigState) => state.targets;
export const selectTemplates = (state: ConfigState) => state.templates;
