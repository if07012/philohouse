import { NextResponse, type NextRequest } from 'next/server';
import { BADMINTON_ADMIN_COOKIE, verifyBadmintonSession } from '@/app/badminton/lib/adminAuth';

/**
 * Guards the badminton API. Pages gate themselves in the server component and
 * render the login screen, so only /api/badminton/* needs a hard stop here —
 * otherwise the login is cosmetic and the data is one curl away.
 */
export function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith('/api/badminton/auth/')) {
    return NextResponse.next();
  }

  const authed =
    verifyBadmintonSession(req.cookies.get(BADMINTON_ADMIN_COOKIE)?.value) !== null;

  if (authed) return NextResponse.next();

  return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
}

export const config = {
  matcher: ['/api/badminton/:path*'],
};
