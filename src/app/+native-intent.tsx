import { sanitizeDeepLinkPath } from '@/core/deepLink';

/**
 * Expo Router hook for every incoming system URL. Only allowlisted navigation
 * paths survive; unknown routes and malformed IDs fall back to the home screen.
 */
export function redirectSystemPath({
  path,
}: {
  path: string | null;
  initial: boolean;
}): string | null {
  return sanitizeDeepLinkPath(path);
}
