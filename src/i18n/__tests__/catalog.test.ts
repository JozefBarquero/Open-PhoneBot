import { SUPPORTED_LANGUAGES } from '@/i18n/languages';
import { es } from '@/i18n/locales/es';

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]!).sort();
}

describe('translation catalogs', () => {
  const sourceKeys = Object.keys(es).sort();

  it.each(SUPPORTED_LANGUAGES.map((language) => [language.code, language.catalog] as const))(
    '%s has exactly the source keys',
    (_code, catalog) => {
      expect(Object.keys(catalog).sort()).toEqual(sourceKeys);
    },
  );

  it.each(SUPPORTED_LANGUAGES.map((language) => [language.code, language.catalog] as const))(
    '%s has no empty values',
    (_code, catalog) => {
      for (const value of Object.values(catalog)) {
        expect(value.trim().length).toBeGreaterThan(0);
      }
    },
  );

  it.each(SUPPORTED_LANGUAGES.map((language) => [language.code, language.catalog] as const))(
    '%s keeps the same placeholders as Spanish',
    (_code, catalog) => {
      for (const key of sourceKeys) {
        expect(placeholders(catalog[key as keyof typeof catalog])).toEqual(
          placeholders(es[key as keyof typeof es]),
        );
      }
    },
  );
});
