import { useEffect } from 'react';

import { PhoneBot, type PhoneBotCoreModuleEvents } from '@/core/native/phonebot';

/**
 * Subscribes to a native pipeline event.
 *
 * The handler must be stable (wrap it in `useCallback`); changing its identity
 * re-subscribes.
 */
export function useNativeEvent<K extends keyof PhoneBotCoreModuleEvents>(
  event: K,
  handler: PhoneBotCoreModuleEvents[K],
): void {
  useEffect(() => {
    const subscription = PhoneBot.addListener(event, handler);
    return () => subscription.remove();
  }, [event, handler]);
}
