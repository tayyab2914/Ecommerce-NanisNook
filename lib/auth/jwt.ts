import 'server-only';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import type { AdminRole } from '@prisma/client';

const rawSecret = process.env.AUTH_SECRET;
if (!rawSecret) {
  throw new Error('Missing AUTH_SECRET environment variable.');
}
const secret = new TextEncoder().encode(rawSecret);

const ACCESS_TTL = Number(process.env.ACCESS_TOKEN_TTL ?? 900);
const REFRESH_TTL = Number(process.env.REFRESH_TOKEN_TTL ?? 604800);
const CUSTOMER_TTL = Number(process.env.CUSTOMER_TOKEN_TTL ?? 604800);

// Audience isolates admin vs customer tokens even though both use AUTH_SECRET:
// a customer token can never satisfy admin verification, and vice-versa.
const ADMIN_AUDIENCE = 'admin';
const CUSTOMER_AUDIENCE = 'customer';

export type TokenType = 'access' | 'refresh';

// ---------------------------------------------------------------------------
// Admin tokens
// ---------------------------------------------------------------------------

export interface AdminTokenClaims extends JWTPayload {
  sub: string;
  role: AdminRole;
  tokenVersion: number;
  type: TokenType;
}

interface AdminSignInput {
  sub: string;
  role: AdminRole;
  tokenVersion: number;
}

function signAdmin(
  input: AdminSignInput,
  type: TokenType,
  ttlSeconds: number,
): Promise<string> {
  return new SignJWT({ role: input.role, tokenVersion: input.tokenVersion, type })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.sub)
    .setAudience(ADMIN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secret);
}

export function signAccessToken(input: AdminSignInput): Promise<string> {
  return signAdmin(input, 'access', ACCESS_TTL);
}

export function signRefreshToken(input: AdminSignInput): Promise<string> {
  return signAdmin(input, 'refresh', REFRESH_TTL);
}

export async function verifyToken(token: string): Promise<AdminTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secret, {
      audience: ADMIN_AUDIENCE,
    });
    return payload as AdminTokenClaims;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Customer tokens
// ---------------------------------------------------------------------------

export interface CustomerTokenClaims extends JWTPayload {
  sub: string;
  tokenVersion: number;
  type: 'access';
}

export function signCustomerAccessToken(input: {
  sub: string;
  tokenVersion: number;
}): Promise<string> {
  return new SignJWT({ tokenVersion: input.tokenVersion, type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.sub)
    .setAudience(CUSTOMER_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${CUSTOMER_TTL}s`)
    .sign(secret);
}

export async function verifyCustomerToken(
  token: string,
): Promise<CustomerTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secret, {
      audience: CUSTOMER_AUDIENCE,
    });
    return payload as CustomerTokenClaims;
  } catch {
    return null;
  }
}
