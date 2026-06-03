'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth/password';
import { createSession, destroySession } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validation/auth';
import {
  getClientIp,
  enforceRateLimits,
  retryMessage,
} from '@/lib/security/rate-limit';

export interface AuthFormState {
  error?: string;
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { error: 'Please enter a valid email and password.' };
  }

  const { email, password } = parsed.data;

  const rl = await enforceRateLimits([
    { key: `alogin:ip:${await getClientIp()}`, limit: 8, windowSeconds: 900 },
    { key: `alogin:email:${email}`, limit: 5, windowSeconds: 900 },
  ]);
  if (!rl.ok) return { error: retryMessage(rl.retryAfterSeconds) };

  const admin = await prisma.adminUser.findUnique({ where: { email } });

  // Generic message — never reveal which field was wrong.
  const invalid: AuthFormState = { error: 'Invalid email or password.' };
  if (!admin || !admin.isActive) return invalid;

  const ok = await verifyPassword(password, admin.passwordHash);
  if (!ok) return invalid;

  await createSession({
    id: admin.id,
    role: admin.role,
    tokenVersion: admin.tokenVersion,
  });

  const next = formData.get('next');
  redirect(
    typeof next === 'string' && next.startsWith('/admin') ? next : '/admin/dashboard',
  );
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/admin/login');
}
