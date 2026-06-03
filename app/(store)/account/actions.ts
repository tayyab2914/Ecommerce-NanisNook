'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import {
  createCustomerSession,
  destroyCustomerSession,
} from '@/lib/auth/customer-session';
import { generateToken, hashToken } from '@/lib/auth/tokens';
import { sendVerificationEmail } from '@/lib/email';
import {
  getClientIp,
  rateLimit,
  enforceRateLimits,
  retryMessage,
} from '@/lib/security/rate-limit';
import { verifyCaptcha, captchaToken } from '@/lib/security/captcha';
import {
  customerRegisterSchema,
  customerLoginSchema,
  type CustomerAuthFormState,
} from '@/lib/validation/customer-auth';

export async function registerAction(
  _prev: CustomerAuthFormState,
  formData: FormData,
): Promise<CustomerAuthFormState> {
  const parsed = customerRegisterSchema.safeParse({
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    email: formData.get('email'),
    password: formData.get('password'),
    phone: formData.get('phone'),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  const rl = await rateLimit(`register:ip:${await getClientIp()}`, 6, 3600);
  if (!rl.ok) return { error: retryMessage(rl.retryAfterSeconds) };

  if (!(await verifyCaptcha(captchaToken(formData)))) {
    return { error: 'Captcha verification failed. Please try again.' };
  }

  const existing = await prisma.customer.findUnique({
    where: { email: d.email },
  });
  if (existing?.passwordHash) {
    return {
      fieldErrors: { email: ['An account with this email already exists.'] },
    };
  }

  const passwordHash = await hashPassword(d.password);
  const customer = existing
    ? await prisma.customer.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          isGuest: false,
          firstName: d.firstName,
          lastName: d.lastName,
          phone: d.phone || null,
        },
      })
    : await prisma.customer.create({
        data: {
          email: d.email,
          firstName: d.firstName,
          lastName: d.lastName,
          phone: d.phone || null,
          passwordHash,
          isGuest: false,
        },
      });

  const { token, hash } = generateToken();
  await prisma.customer.update({
    where: { id: customer.id },
    data: {
      verifyTokenHash: hash,
      verifyTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      emailVerified: false,
    },
  });
  await sendVerificationEmail(customer.email, token);

  await createCustomerSession({
    id: customer.id,
    tokenVersion: customer.tokenVersion,
  });
  redirect('/account');
}

export async function verifyEmailAction(
  token: string,
): Promise<{ ok: boolean }> {
  const hash = hashToken(token);
  const customer = await prisma.customer.findFirst({
    where: {
      verifyTokenHash: hash,
      verifyTokenExpiresAt: { gt: new Date() },
    },
  });
  if (!customer) return { ok: false };

  await prisma.customer.update({
    where: { id: customer.id },
    data: {
      emailVerified: true,
      verifyTokenHash: null,
      verifyTokenExpiresAt: null,
    },
  });
  return { ok: true };
}

export async function loginAction(
  _prev: CustomerAuthFormState,
  formData: FormData,
): Promise<CustomerAuthFormState> {
  const parsed = customerLoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { email, password } = parsed.data;

  const rl = await enforceRateLimits([
    { key: `clogin:ip:${await getClientIp()}`, limit: 10, windowSeconds: 900 },
    { key: `clogin:email:${email}`, limit: 6, windowSeconds: 900 },
  ]);
  if (!rl.ok) return { error: retryMessage(rl.retryAfterSeconds) };

  const customer = await prisma.customer.findUnique({ where: { email } });
  const invalid: CustomerAuthFormState = {
    error: 'Invalid email or password.',
  };
  if (!customer || !customer.passwordHash || customer.deletedAt) return invalid;

  const ok = await verifyPassword(password, customer.passwordHash);
  if (!ok) return invalid;

  await createCustomerSession({
    id: customer.id,
    tokenVersion: customer.tokenVersion,
  });

  const next = formData.get('next');
  redirect(
    typeof next === 'string' &&
      next.startsWith('/') &&
      !next.startsWith('/admin')
      ? next
      : '/account',
  );
}

export async function logoutAction(): Promise<void> {
  await destroyCustomerSession();
  redirect('/');
}
