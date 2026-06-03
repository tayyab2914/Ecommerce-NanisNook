import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { ACCESS_COOKIE } from '@/lib/auth/constants';

// Next.js 16 renamed `middleware` -> `proxy` (Node.js runtime). This is a COARSE
// gate that only protects the /admin/* area; the storefront is fully public.
// The admin layout + server actions re-verify via getCurrentAdmin() (defense in
// depth). Customer auth is NOT handled here — /account/* re-checks the customer
// session in its layout.

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

async function isAdmin(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ACCESS_COOKIE)?.value; // 'admin_at'
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.type === 'access';
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Everything outside /admin is public storefront — pass straight through.
  if (!pathname.startsWith('/admin')) return NextResponse.next();

  const isLogin =
    pathname === '/admin/login' || pathname.startsWith('/admin/login/');
  const authed = await isAdmin(req);

  if (!authed && !isLogin) {
    const url = new URL('/admin/login', req.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if (authed && isLogin) {
    return NextResponse.redirect(new URL('/admin/dashboard', req.url));
  }
  return NextResponse.next();
}

export const config = {
  // Only run on admin routes; storefront routes never hit the proxy.
  matcher: ['/admin', '/admin/:path*'],
};
