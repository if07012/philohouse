import { NextResponse } from 'next/server';
import {
  getBadmintonAdminPassword,
  getBadmintonAdminUsername,
} from '@/app/badminton/lib/badmintonEnv';
import {
  BADMINTON_ADMIN_COOKIE,
  createBadmintonSessionToken,
  SESSION_MAX_AGE_SEC,
} from '@/app/badminton/lib/adminAuth';

export async function POST(request: Request) {
  let username = '';
  let password = '';
  try {
    ({ username, password } = await request.json());
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid' }, { status: 400 });
  }

  if (!username || !password) {
    return NextResponse.json({ error: 'Username dan password wajib diisi' }, { status: 400 });
  }

  if (
    username !== getBadmintonAdminUsername() ||
    password !== getBadmintonAdminPassword()
  ) {
    return NextResponse.json({ error: 'Username atau password salah' }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(BADMINTON_ADMIN_COOKIE, createBadmintonSessionToken(), {
    httpOnly: true,
    // `NODE_ENV=production` on plain http (npm start on localhost) would drop the
    // cookie as Secure, and every later API call would 401. Trust the real protocol.
    secure: isHttps(request),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  });
  return res;
}

/** Public scheme, honoring the proxy header when running behind one. */
function isHttps(request: Request): boolean {
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return false;
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(BADMINTON_ADMIN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
