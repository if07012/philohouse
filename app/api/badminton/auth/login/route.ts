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
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(BADMINTON_ADMIN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
