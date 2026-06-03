'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/rbac';

export async function updateInventory(
  variantId: string,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();

  const quantity = Number(formData.get('quantity'));
  const lowStockThreshold = Number(formData.get('lowStockThreshold'));
  const trackInventory = formData.get('trackInventory') === 'on';

  if (!Number.isFinite(quantity) || quantity < 0) {
    return { error: 'Quantity must be 0 or more.' };
  }
  if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) {
    return { error: 'Low-stock threshold must be 0 or more.' };
  }

  await prisma.inventory.upsert({
    where: { variantId },
    update: {
      quantity: Math.floor(quantity),
      lowStockThreshold: Math.floor(lowStockThreshold),
      trackInventory,
    },
    create: {
      variantId,
      quantity: Math.floor(quantity),
      lowStockThreshold: Math.floor(lowStockThreshold),
      trackInventory,
    },
  });

  revalidatePath('/admin/inventory');
  return {};
}
