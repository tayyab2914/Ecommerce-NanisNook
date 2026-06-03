'use server';

import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth/rbac';
import { settingsSchema, type SettingsFormState } from '@/lib/validation/settings';

export async function updateSettings(
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  // Settings are sensitive — require ADMIN or higher.
  await requireRole('ADMIN');

  const adminEmails = formData
    .getAll('adminEmails')
    .map((v) => (typeof v === 'string' ? v.trim().toLowerCase() : ''))
    .filter(Boolean);

  const parsed = settingsSchema.safeParse({
    storeName:
      typeof formData.get('storeName') === 'string'
        ? (formData.get('storeName') as string).trim()
        : '',
    currency: formData.get('currency'),
    adminEmails: Array.from(new Set(adminEmails)),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  try {
    await prisma.settings.upsert({
      where: { id: 'singleton' },
      create: {
        id: 'singleton',
        storeName: d.storeName,
        currency: d.currency,
        adminEmails: d.adminEmails,
      },
      update: {
        storeName: d.storeName,
        currency: d.currency,
        adminEmails: d.adminEmails,
      },
    });
  } catch {
    return { error: 'Could not save settings. Please try again.' };
  }

  revalidateTag('settings', 'max'); // refresh storefront currency + email branding
  revalidatePath('/admin/settings');
  return { message: 'Settings saved.' };
}
