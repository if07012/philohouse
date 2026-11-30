import { NextResponse } from 'next/server';
import { BADMINTON_ADMIN_COOKIE, verifyBadmintonSession } from '@/app/badminton/lib/adminAuth';

/** Debug aid: shows whether the browser actually kept the session cookie. */
export async function GET(request: Request) {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const token = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${BADMINTON_ADMIN_COOKIE}=`))
    ?.split('=')
    .slice(1)
    .join('=');

  return NextResponse.json({
    cookiePresent: Boolean(token),
    authenticated: verifyBadmintonSession(token) !== null,
    https: new URL(request.url).protocol === 'https:',
    forwardedProto: request.headers.get('x-forwarded-proto'),
  });
}
