import crypto from 'crypto';
import { getBadmintonSessionSecret } from './badmintonEnv';

export const BADMINTON_ADMIN_COOKIE = 'badminton_admin_session';

export type BadmintonAdminSession = { role: 'admin'; exp: number };

function sign(payload: BadmintonAdminSession, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function createBadmintonSessionToken(maxAgeSec = 60 * 60 * 8): string {
  const exp = Math.floor(Date.now() / 1000) + maxAgeSec;
  return sign({ role: 'admin', exp }, getBadmintonSessionSecret());
}

export function verifyBadmintonSession(token: string | undefined): BadmintonAdminSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getBadmintonSessionSecret())
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as BadmintonAdminSession;
    if (p.role !== 'admin' || typeof p.exp !== 'number') return null;
    if (Date.now() / 1000 > p.exp) return null;
    return p;
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE_SEC = 60 * 60 * 8;
