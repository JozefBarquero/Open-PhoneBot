import { useCallback, useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { PhoneBot, type ServiceState } from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

const INITIAL_STATE: ServiceState = {
  running: false,
  startedAt: null,
  lastHeartbeatAt: null,
  manufacturer: '',
};

type ServiceStateResult = {
  service: ServiceState;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

/**
 * Reads the foreground service state from the native core.
 *
 * The heartbeat is only meaningful while the service runs, so the value is
 * re-read whenever the app returns to the foreground and on demand through
 * `refresh`.
 */
export function useServiceState(): ServiceStateResult {
  const [service, setService] = useState<ServiceState>(INITIAL_STATE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const { t } = useTranslation();

  const refresh = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await PhoneBot.getServiceState();
        if (!active) {
          return;
        }
        setService(next);
        setError(null);
      } catch (cause) {
        if (!active) {
          return;
        }
        setError(cause instanceof Error ? cause.message : t('error.serviceState'));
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

  return { service, loading, error, refresh };
}
