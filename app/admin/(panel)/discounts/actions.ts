'use server';

import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/rbac';
import {
  discountSchema,
  type DiscountFormState,
} from '@/lib/validation/discount';

function parseDiscountForm(formData: FormData) {
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };
  const optNum = (k: string) => {
    const s = str(k);
    return s === '' ? undefined : s;
  };
  return discountSchema.safeParse({
    code: str('code'),
    type: str('type') || 'PERCENTAGE',
    value: str('value'),
    minOrderAmount: optNum('minOrderAmount'),
    usageLimit: optNum('usageLimit'),
    perCustomerLimit: optNum('perCustomerLimit'),
    startsAt: str('startsAt'),
    expiresAt: str('expiresAt'),
    isActive: formData.get('isActive') === 'on',
  });
}

function toDate(s?: string): Date | null {
  return s ? new Date(s) : null;
}

function prismaErrorMessage(e: unknown): string {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    return 'A discount with this code already exists.';
  }
  return 'Something went wrong while saving the discount.';
}

export async function createDiscount(
  _prev: DiscountFormState,
  formData: FormData,
): Promise<DiscountFormState> {
  await requireRole('ADMIN');

  const parsed = parseDiscountForm(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  try {
    await prisma.coupon.create({
      data: {
        code: d.code.toUpperCase(),
        type: d.type,
        value: d.value,
        minOrderAmount: d.minOrderAmount ?? null,
        usageLimit: d.usageLimit ?? null,
        perCustomerLimit: d.perCustomerLimit ?? null,
        startsAt: toDate(d.startsAt),
        expiresAt: toDate(d.expiresAt),
        isActive: d.isActive ?? true,
      },
    });
  } catch (e) {
    return { error: prismaErrorMessage(e) };
  }

  revalidatePath('/admin/discounts');
  redirect('/admin/discounts');
}

export async function updateDiscount(
  id: string,
  _prev: DiscountFormState,
  formData: FormData,
): Promise<DiscountFormState> {
  await requireRole('ADMIN');

  const parsed = parseDiscountForm(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  try {
    await prisma.coupon.update({
      where: { id },
      data: {
        code: d.code.toUpperCase(),
        type: d.type,
        value: d.value,
        minOrderAmount: d.minOrderAmount ?? null,
        usageLimit: d.usageLimit ?? null,
        perCustomerLimit: d.perCustomerLimit ?? null,
        startsAt: toDate(d.startsAt),
        expiresAt: toDate(d.expiresAt),
        isActive: d.isActive ?? true,
      },
    });
  } catch (e) {
    return { error: prismaErrorMessage(e) };
  }

  revalidatePath('/admin/discounts');
  revalidatePath(`/admin/discounts/${id}/edit`);
  redirect('/admin/discounts');
}

export async function deleteDiscount(id: string): Promise<void> {
  await requireRole('ADMIN');
  await prisma.coupon.delete({ where: { id } });
  revalidatePath('/admin/discounts');
}

export async function toggleDiscount(
  id: string,
  isActive: boolean,
): Promise<void> {
  await requireRole('ADMIN');
  await prisma.coupon.update({ where: { id }, data: { isActive } });
  revalidatePath('/admin/discounts');
}
