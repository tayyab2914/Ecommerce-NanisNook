import 'server-only';
import { cookies } from 'next/headers';
import type { AdminRole, AdminUser } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
} from './jwt';
import { ACCESS_COOKIE, REFRESH_COOKIE } from './constants';

export { ACCESS_COOKIE, REFRESH_COOKIE };

const ACCESS_TTL = Number(process.env.ACCESS_TOKEN_TTL ?? 900);
const REFRESH_TTL = Number(process.env.REFRESH_TOKEN_TTL ?? 604800);
const isProd = process.env.NODE_ENV === 'production';

interface SessionAdmin {
  id: string;
  role: AdminRole;
  tokenVersion: number;
}

const baseCookie = {
  httpOnly: true,
  secure: isProd, // false on http://localhost so the cookie is accepted in dev
  sameSite: 'lax' as const,
  path: '/',
};

/** Issues fresh access + refresh cookies for the given admin. */
export async function createSession(admin: SessionAdmin): Promise<void> {
  const claims = {
    sub: admin.id,
    role: admin.role,
    tokenVersion: admin.tokenVersion,
  };
  const [access, refresh] = await Promise.all([
    signAccessToken(claims),
    signRefreshToken(claims),
  ]);
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_COOKIE, access, { ...baseCookie, maxAge: ACCESS_TTL });
  cookieStore.set(REFRESH_COOKIE, refresh, { ...baseCookie, maxAge: REFRESH_TTL });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

/**
 * Returns the authenticated admin from the access cookie, or null.
 * Validates the token signature, account status, and token version.
 */
export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifyToken(token);
  if (!claims || claims.type !== 'access') return null;

  const admin = await prisma.adminUser.findUnique({ where: { id: claims.sub } });
  if (!admin || !admin.isActive) return null;
  if (admin.tokenVersion !== claims.tokenVersion) return null;

  return admin;
}
