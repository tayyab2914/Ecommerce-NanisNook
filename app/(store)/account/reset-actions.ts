'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth/password';
import { generateToken, hashToken } from '@/lib/auth/tokens';
import { sendPasswordResetEmail } from '@/lib/email';
import { createCustomerSession } from '@/lib/auth/customer-session';
import {
  getClientIp,
  enforceRateLimits,
  retryMessage,
} from '@/lib/security/rate-limit';

export interface ResetFormState {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

const requestSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
});

const performSchema = z.object({
  token: z.string().min(1, { error: 'This reset link is invalid or has expired.' }),
  password: z
    .string()
    .min(8, { error: 'Password must be at least 8 characters.' })
    .max(200),
});

const GENERIC_SUCCESS =
  "If an account exists, we've sent a link to reset your password.";

export async function requestPasswordReset(
  _prev: ResetFormState,
  formData: FormData,
): Promise<ResetFormState> {
  const parsed = requestSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { email } = parsed.data;

  const rl = await enforceRateLimits([
    { key: `reset:ip:${await getClientIp()}`, limit: 6, windowSeconds: 900 },
    { key: `reset:email:${email}`, limit: 4, windowSeconds: 3600 },
  ]);
  if (!rl.ok) return { error: retryMessage(rl.retryAfterSeconds) };

  const customer = await prisma.customer.findUnique({ where: { email } });
  if (customer && customer.passwordHash && !customer.deletedAt) {
    const { token, hash } = generateToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.customer.update({
      where: { id: customer.id },
      data: { resetTokenHash: hash, resetTokenExpiresAt: expiresAt },
    });
    await sendPasswordResetEmail(email, token);
  }

  return { message: GENERIC_SUCCESS };
}

export async function performPasswordReset(
  _prev: ResetFormState,
  formData: FormData,
): Promise<ResetFormState> {
  const parsed = performSchema.safeParse({
    token: formData.get('token'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { token, password } = parsed.data;

  const hash = hashToken(token);
  const customer = await prisma.customer.findFirst({
    where: {
      resetTokenHash: hash,
      resetTokenExpiresAt: { gt: new Date() },
      deletedAt: null,
    },
  });
  if (!customer) {
    return { error: 'This reset link is invalid or has expired.' };
  }

  const passwordHash = await hashPassword(password);
  const updated = await prisma.customer.update({
    where: { id: customer.id },
    data: {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      tokenVersion: { increment: 1 },
    },
  });

  await createCustomerSession({
    id: updated.id,
    tokenVersion: updated.tokenVersion,
  });
  redirect('/account');
}
