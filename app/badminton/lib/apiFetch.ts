import { cookies } from 'next/headers';
import { BADMINTON_ADMIN_COOKIE } from './adminAuth';

/**
 * Server-side fetch that carries the admin session cookie.
 * proxy.ts guards /api/badminton/*, and a server component's fetch does not
 * forward the incoming cookie on its own.
 */
export async function badmintonApiFetch(path: string): Promise<Response> {
  const jar = await cookies();
  const token = jar.get(BADMINTON_ADMIN_COOKIE)?.value ?? '';
  const baseUrl = (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

  return fetch(`${baseUrl}${path}`, {
    cache: 'no-store',
    headers: { cookie: `${BADMINTON_ADMIN_COOKIE}=${token}` },
  });
}
