import { resolveLanguage, translate, translateMessage } from '@/i18n/translate';

describe('translate', () => {
  it('interpolates parameters', () => {
    expect(translate('en', 'onboarding.step', { step: 2, total: 4 })).toBe('Step 2 of 4');
    expect(translate('es', 'onboarding.step', { step: 2, total: 4 })).toBe('Paso 2 de 4');
  });

  it('keeps unknown placeholders visible', () => {
    expect(translate('en', 'onboarding.step', { step: 1 })).toBe('Step 1 of {total}');
  });

  it('translates catalog messages and leaves native messages untouched', () => {
    expect(translateMessage('en', 'validation.target.nameRequired')).toBe('Give it a name.');
    expect(translateMessage('en', 'The native module failed')).toBe('The native module failed');
  });
});

describe('resolveLanguage', () => {
  it('follows supported device languages', () => {
    expect(resolveLanguage('system', 'es')).toBe('es');
    expect(resolveLanguage('system', 'en')).toBe('en');
  });

  it('falls back to English for unsupported device languages', () => {
    expect(resolveLanguage('system', 'fr')).toBe('en');
    expect(resolveLanguage('system', null)).toBe('en');
  });

  it('honours an explicit preference', () => {
    expect(resolveLanguage('es', 'en')).toBe('es');
    expect(resolveLanguage('en', 'es')).toBe('en');
  });
});
