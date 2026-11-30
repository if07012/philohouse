import { cookies } from 'next/headers';
import { BADMINTON_ADMIN_COOKIE } from './adminAuth';

/**
 * Base URL for server-side calls to our own API.
 * Defaulting to localhost is only right in dev — on Vercel (or any host) an
 * unset APP_BASE_URL made every server component fetch fail against
 * http://localhost:3000, so the page rendered with empty data.
 */
function appBaseUrl(): string {
  const explicit = process.env.APP_BASE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const vercel = (
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    ''
  ).trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, '')}`;

  return 'http://localhost:3000';
}

/**
 * Server-side fetch that carries the admin session cookie.
 * proxy.ts guards /api/badminton/*, and a server component's fetch does not
 * forward the incoming cookie on its own.
 */
export async function badmintonApiFetch(path: string): Promise<Response> {
  const jar = await cookies();
  const token = jar.get(BADMINTON_ADMIN_COOKIE)?.value ?? '';

  return fetch(`${appBaseUrl()}${path}`, {
    cache: 'no-store',
    headers: { cookie: `${BADMINTON_ADMIN_COOKIE}=${token}` },
  });
}
