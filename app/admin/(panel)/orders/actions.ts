'use server';

import { revalidatePath } from 'next/cache';
import type { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/rbac';
import { sendOrderStatusEmail } from '@/lib/email';

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  await requireAdmin();

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { customer: { select: { email: true } } },
  });

  // Keep payment records in sync with terminal money states.
  // COMPLETED = the order is delivered AND paid → mark its payment(s) completed.
  if (status === 'COMPLETED') {
    await prisma.payment.updateMany({
      where: { orderId },
      data: { status: 'COMPLETED' },
    });
  } else if (status === 'REFUNDED') {
    await prisma.payment.updateMany({
      where: { orderId },
      data: { status: 'REFUNDED' },
    });
  }

  // Notify the customer of the status change (best-effort; no-op if SMTP unset).
  try {
    await sendOrderStatusEmail(order.customer.email, {
      orderNumber: order.orderNumber,
      status,
      carrier: order.carrier,
      trackingNumber: order.trackingNumber,
    });
  } catch {
    // ignore email failures
  }

  revalidatePath('/admin/orders');
  revalidatePath('/admin/orders/' + orderId);
}

export async function setOrderTracking(
  orderId: string,
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const carrierRaw = formData.get('carrier');
  const trackingRaw = formData.get('trackingNumber');
  const carrier = typeof carrierRaw === 'string' ? carrierRaw.trim() : '';
  const trackingNumber =
    typeof trackingRaw === 'string' ? trackingRaw.trim() : '';

  await prisma.order.update({
    where: { id: orderId },
    data: {
      carrier: carrier || null,
      trackingNumber: trackingNumber || null,
    },
  });

  revalidatePath('/admin/orders');
  revalidatePath('/admin/orders/' + orderId);
}
