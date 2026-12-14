import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  PhoneBot,
  type DeliveryStatus,
  type LogEntry,
  type LogsQuery,
} from '@/core/native/phonebot';
import { useTranslation } from '@/i18n/useTranslation';

type UseLogsOptions = {
  limit: number;
  status?: DeliveryStatus | null;
  ruleId?: string | null;
};

type UseLogsResult = {
  entries: LogEntry[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  refresh: () => void;
  loadMore: () => void;
};

/**
 * Reads the delivery log from the native core.
 *
 * The first page is loaded whenever the screen gains focus (the native side may
 * have written new rows while it was away); older pages are appended through
 * the `nextCursor` returned by the module.
 */
export function useLogs({ limit, status, ruleId }: UseLogsOptions): UseLogsResult {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const { t } = useTranslation();

  const refresh = useCallback(() => setReloadToken((token) => token + 1), []);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function load() {
        const query: LogsQuery = {
          limit,
          status: status ?? null,
          ruleId: ruleId ?? null,
        };

        try {
          const page = await PhoneBot.getLogs(query);
          if (!active) {
            return;
          }
          setEntries(page.entries);
          setCursor(page.nextCursor);
          setError(null);
        } catch (cause) {
          if (!active) {
            return;
          }
          setError(cause instanceof Error ? cause.message : t('logs.error'));
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void load();

      return () => {
        active = false;
      };
      // `reloadToken` is a nonce: it is not read in the body on purpose.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [limit, status, ruleId, reloadToken, t]),
  );

  const loadMore = useCallback(async () => {
    if (cursor === null || loadingMore) {
      return;
    }

    setLoadingMore(true);
    try {
      const page = await PhoneBot.getLogs({
        limit,
        cursor,
        status: status ?? null,
        ruleId: ruleId ?? null,
      });

      setEntries((previous) => [...previous, ...page.entries]);
      setCursor(page.nextCursor);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('logs.loadMoreError'));
    } finally {
      setLoadingMore(false);
    }
  }, [cursor, loadingMore, limit, status, ruleId, t]);

  return {
    entries,
    loading,
    loadingMore,
    hasMore: cursor !== null,
    error,
    refresh,
    loadMore: () => void loadMore(),
  };
}
