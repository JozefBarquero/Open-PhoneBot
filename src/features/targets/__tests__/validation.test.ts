import { emptyTargetForm } from '@/features/targets/model';
import { targetFormSchema } from '@/features/targets/validation';

function parse(
  type: Parameters<typeof emptyTargetForm>[0],
  overrides: Partial<ReturnType<typeof emptyTargetForm>>,
) {
  return targetFormSchema.safeParse({ ...emptyTargetForm(type), name: 'Destino', ...overrides });
}

describe('targetFormSchema', () => {
  it('accepts a valid telegram target', () => {
    const result = parse('telegram', { chatId: '123456789' });

    expect(result.success).toBe(true);
  });

  it('requires the chat id for telegram', () => {
    const result = parse('telegram', { chatId: '  ' });

    expect(result.success).toBe(false);
  });

  it('requires an https server for ntfy', () => {
    expect(parse('ntfy', { serverUrl: 'ntfy.sh', topic: 'casa' }).success).toBe(false);
    expect(
      parse('ntfy', { serverUrl: 'http://192.168.1.10:8080', topic: 'casa' }).success,
    ).toBe(false);
  });

  it('accepts a self-hosted ntfy server over https', () => {
    const result = parse('ntfy', {
      serverUrl: 'https://192.168.1.10:8443',
      topic: 'casa',
    });

    expect(result.success).toBe(true);
  });

  it('validates the smtp port and sender', () => {
    expect(parse('smtp', { host: 'smtp.x.com', from: 'no-es-email', to: 'a@b.com' }).success).toBe(
      false,
    );
    expect(parse('smtp', { host: 'smtp.x.com', port: '70000', from: 'a@b.com', to: 'a@b.com' }).success).toBe(
      false,
    );
    expect(parse('smtp', { host: 'smtp.x.com', from: 'a@b.com', to: 'a@b.com' }).success).toBe(true);
  });

  it('requires an https webhook url', () => {
    expect(parse('webhook', { url: 'ftp://x' }).success).toBe(false);
    expect(parse('webhook', { url: 'http://example.com/hook' }).success).toBe(false);
    expect(parse('webhook', { url: 'https://example.com/hook' }).success).toBe(true);
  });
});
