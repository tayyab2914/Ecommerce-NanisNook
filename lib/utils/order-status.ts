import type { OrderStatus } from '@prisma/client';

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export const orderStatusTone: Record<OrderStatus, Tone> = {
  PENDING: 'warning',
  SHIPPED: 'primary',
  DELIVERED: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
  REFUNDED: 'danger',
};

export function orderStatusLabel(status: OrderStatus): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
