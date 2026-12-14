import { createMMKV } from 'react-native-mmkv';

/**
 * Synchronous, encrypted-at-rest-optional key/value store for UI state.
 *
 * Only non-sensitive preferences live here: onboarding flag, filters and the
 * last selected tab. Credentials never touch MMKV; they live in the native
 * encrypted store.
 */
export const storage = createMMKV({ id: 'open-phonebot' });

export function readString(key: string): string | undefined {
  return storage.getString(key);
}

export function writeString(key: string, value: string | undefined): void {
  if (value === undefined) {
    storage.remove(key);
    return;
  }
  storage.set(key, value);
}

export function readBoolean(key: string): boolean | undefined {
  return storage.getBoolean(key);
}

export function writeBoolean(key: string, value: boolean | undefined): void {
  if (value === undefined) {
    storage.remove(key);
    return;
  }
  storage.set(key, value);
}
