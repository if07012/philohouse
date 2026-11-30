import { cookies } from 'next/headers';
import { BADMINTON_ADMIN_COOKIE, verifyBadmintonSession } from './adminAuth';

/** True when the request carries a valid badminton admin session cookie. */
export async function isBadmintonAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifyBadmintonSession(jar.get(BADMINTON_ADMIN_COOKIE)?.value) !== null;
}
