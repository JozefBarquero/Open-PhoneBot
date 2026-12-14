import { headersToText, parseHeaders } from '@/features/targets/model';

describe('webhook headers', () => {
  it('parses one header per line', () => {
    const headers = parseHeaders('X-Origen: Open-PhoneBot\nX-Entorno: casa\n');

    expect(headers).toEqual({ 'X-Origen': 'Open-PhoneBot', 'X-Entorno': 'casa' });
  });

  it('ignores malformed lines and comments', () => {
    const headers = parseHeaders('# comentario\nsin separador\n: vacio\nClave: valor');

    expect(headers).toEqual({ Clave: 'valor' });
  });

  it('roundtrips to text', () => {
    const text = headersToText({ 'X-Uno': 'a', 'X-Dos': 'b' });

    expect(text).toBe('X-Uno: a\nX-Dos: b');
  });

  it('returns an empty string for non-object values', () => {
    expect(headersToText(null)).toBe('');
    expect(headersToText('x')).toBe('');
    expect(headersToText([1, 2])).toBe('');
  });
});
