jest.mock('react-native-mmkv', () => {
  const values = new Map<string, string | boolean>();

  return {
    createMMKV: () => ({
      getString: (key: string) => {
        const value = values.get(key);
        return typeof value === 'string' ? value : undefined;
      },
      getBoolean: (key: string) => {
        const value = values.get(key);
        return typeof value === 'boolean' ? value : undefined;
      },
      set: (key: string, value: string | boolean) => {
        values.set(key, value);
      },
      remove: (key: string) => {
        values.delete(key);
      },
    }),
  };
});

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'es', languageTag: 'es-ES' }],
}));
