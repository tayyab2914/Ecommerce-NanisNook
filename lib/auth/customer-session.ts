import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Customer } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { signCustomerAccessToken, verifyCustomerToken } from './jwt';
import { CUSTOMER_ACCESS_COOKIE } from './constants';

const CUSTOMER_TTL = Number(process.env.CUSTOMER_TOKEN_TTL ?? 604800);
const isProd = process.env.NODE_ENV === 'production';

const baseCookie = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax' as const,
  path: '/',
};

export async function createCustomerSession(customer: {
  id: string;
  tokenVersion: number;
}): Promise<void> {
  const token = await signCustomerAccessToken({
    sub: customer.id,
    tokenVersion: customer.tokenVersion,
  });
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_ACCESS_COOKIE, token, {
    ...baseCookie,
    maxAge: CUSTOMER_TTL,
  });
}

export async function destroyCustomerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(CUSTOMER_ACCESS_COOKIE);
}

/** Current logged-in customer, or null. Validates signature, status, token version. */
export async function getCurrentCustomer(): Promise<Customer | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_ACCESS_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifyCustomerToken(token);
  if (!claims || claims.type !== 'access') return null;

  const customer = await prisma.customer.findUnique({ where: { id: claims.sub } });
  if (!customer || customer.deletedAt) return null;
  if (customer.tokenVersion !== claims.tokenVersion) return null;

  return customer;
}

export async function requireCustomer(): Promise<Customer> {
  const customer = await getCurrentCustomer();
  if (!customer) redirect('/account/login');
  return customer;
}
