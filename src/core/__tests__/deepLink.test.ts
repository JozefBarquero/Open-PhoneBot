import { sanitizeDeepLinkPath } from '@/core/deepLink';

const UUID = '550e8400-e29b-41d4-a716-446655440000';

describe('sanitizeDeepLinkPath', () => {
  it('accepts allowlisted static routes', () => {
    expect(sanitizeDeepLinkPath('/ajustes/avanzado')).toBe('/ajustes/avanzado');
    expect(sanitizeDeepLinkPath('openphonebot://destinos/nueva')).toBe('/destinos/nueva');
    expect(sanitizeDeepLinkPath('exp+open-phonebot://onboarding/bienvenida')).toBe(
      '/onboarding/bienvenida',
    );
    expect(sanitizeDeepLinkPath('/reglas/')).toBe('/reglas');
  });

  it('accepts detail routes only with a valid UUID', () => {
    expect(sanitizeDeepLinkPath(`openphonebot://reglas/${UUID}`)).toBe(`/reglas/${UUID}`);
    expect(sanitizeDeepLinkPath(`/destinos/${UUID}?from=link`)).toBe(`/destinos/${UUID}`);
    expect(sanitizeDeepLinkPath(`/registros/${UUID}`)).toBe(`/registros/${UUID}`);
  });

  it('rejects malformed, unknown and traversal paths', () => {
    expect(sanitizeDeepLinkPath(null)).toBe('/');
    expect(sanitizeDeepLinkPath('')).toBe('/');
    expect(sanitizeDeepLinkPath('/reglas/not-a-uuid')).toBe('/');
    expect(sanitizeDeepLinkPath('/destinos/../../etc/passwd')).toBe('/');
    expect(sanitizeDeepLinkPath('/unknown')).toBe('/');
    expect(sanitizeDeepLinkPath('openphonebot://reglas/%2e%2e%2fadmin')).toBe('/');
    expect(sanitizeDeepLinkPath('/reglas/not-a-uuid\\extra')).toBe('/');
  });

  it('drops query and fragment data even on allowed routes', () => {
    expect(sanitizeDeepLinkPath('openphonebot://ajustes?token=secret')).toBe('/ajustes');
    expect(sanitizeDeepLinkPath('/ajustes/privacidad#frag')).toBe('/ajustes/privacidad');
  });
});
