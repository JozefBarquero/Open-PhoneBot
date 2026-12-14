import { useCallback, useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { PhoneBot, type PermissionState } from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

const INITIAL_STATE: PermissionState = {
  notifications: false,
  notificationListener: false,
  batteryOptimizationsIgnored: false,
  nearbyWifi: false,
};

type PermissionStateResult = {
  permissions: PermissionState;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

/**
 * Reads the Android permission state from the native core.
 *
 * Permissions change outside the app (the user leaves to Settings), so the
 * state is re-read whenever the app comes back to the foreground and on demand
 * through `refresh`.
 */
export function usePermissionState(): PermissionStateResult {
  const [permissions, setPermissions] = useState<PermissionState>(INITIAL_STATE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const { t } = useTranslation();

  const refresh = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await PhoneBot.getPermissionState();
        if (!active) {
          return;
        }
        setPermissions(next);
        setError(null);
      } catch (cause) {
        if (!active) {
          return;
        }
        setError(cause instanceof Error ? cause.message : t('error.permissionState'));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    const subscription = AppState.addEventListener('change', (status: AppStateStatus) => {
      if (status === 'active') {
        void load();
      }
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [reloadToken, t]);

  return { permissions, loading, error, refresh };
}
