'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireCustomer } from '@/lib/auth/customer-session';
import {
  addressSchema,
  type AddressFormState,
} from '@/lib/validation/address';

function parseAddress(formData: FormData) {
  return addressSchema.safeParse({
    line1: formData.get('line1'),
    line2: formData.get('line2'),
    city: formData.get('city'),
    state: formData.get('state'),
    postalCode: formData.get('postalCode'),
    country: formData.get('country'),
    type: formData.get('type'),
    isDefault: formData.get('isDefault') === 'on' || formData.get('isDefault') === 'true',
  });
}

export async function addAddress(
  _prev: AddressFormState,
  formData: FormData,
): Promise<AddressFormState> {
  const customer = await requireCustomer();

  const parsed = parseAddress(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  await prisma.$transaction(async (tx) => {
    if (d.isDefault) {
      await tx.address.updateMany({
        where: { customerId: customer.id, type: d.type, isDefault: true },
        data: { isDefault: false },
      });
    }
    await tx.address.create({
      data: {
        customerId: customer.id,
        type: d.type,
        line1: d.line1,
        line2: d.line2 || null,
        city: d.city,
        state: d.state || null,
        postalCode: d.postalCode,
        country: d.country,
        isDefault: Boolean(d.isDefault),
      },
    });
  });

  revalidatePath('/account/addresses');
  return {};
}

export async function updateAddress(
  id: string,
  _prev: AddressFormState,
  formData: FormData,
): Promise<AddressFormState> {
  const customer = await requireCustomer();

  const existing = await prisma.address.findUnique({ where: { id } });
  if (!existing || existing.customerId !== customer.id) {
    return { error: 'Address not found.' };
  }

  const parsed = parseAddress(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  await prisma.$transaction(async (tx) => {
    if (d.isDefault) {
      await tx.address.updateMany({
        where: {
          customerId: customer.id,
          type: d.type,
          isDefault: true,
          id: { not: id },
        },
        data: { isDefault: false },
      });
    }
    await tx.address.update({
      where: { id },
      data: {
        type: d.type,
        line1: d.line1,
        line2: d.line2 || null,
        city: d.city,
        state: d.state || null,
        postalCode: d.postalCode,
        country: d.country,
        isDefault: Boolean(d.isDefault),
      },
    });
  });

  revalidatePath('/account/addresses');
  return {};
}

export async function deleteAddress(id: string): Promise<AddressFormState> {
  const customer = await requireCustomer();

  const existing = await prisma.address.findUnique({ where: { id } });
  if (!existing || existing.customerId !== customer.id) {
    return { error: 'Address not found.' };
  }

  await prisma.address.delete({ where: { id } });

  revalidatePath('/account/addresses');
  return {};
}

export async function setDefaultAddress(id: string): Promise<AddressFormState> {
  const customer = await requireCustomer();

  const existing = await prisma.address.findUnique({ where: { id } });
  if (!existing || existing.customerId !== customer.id) {
    return { error: 'Address not found.' };
  }

  await prisma.$transaction(async (tx) => {
    await tx.address.updateMany({
      where: {
        customerId: customer.id,
        type: existing.type,
        isDefault: true,
        id: { not: id },
      },
      data: { isDefault: false },
    });
    await tx.address.update({
      where: { id },
      data: { isDefault: true },
    });
  });

  revalidatePath('/account/addresses');
  return {};
}
