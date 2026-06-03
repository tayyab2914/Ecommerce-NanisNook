import 'server-only';
import type { Prisma, OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  getPageParams,
  getPageMeta,
  type PageMeta,
} from '@/lib/utils/pagination';

export interface AdminOrderFilters {
  q?: string;
  status?: OrderStatus;
  page?: string;
}

export type AdminOrderListItem = Prisma.OrderGetPayload<{
  include: {
    customer: { select: { firstName: true; lastName: true; email: true } };
    _count: { select: { items: true } };
  };
}>;

export interface AdminOrderListResult {
  items: AdminOrderListItem[];
  meta: PageMeta;
}

export async function getAdminOrders(
  filters: AdminOrderFilters,
): Promise<AdminOrderListResult> {
  const params = getPageParams(filters.page);

  const where: Prisma.OrderWhereInput = {
    ...(filters.q
      ? {
          OR: [
            { orderNumber: { contains: filters.q, mode: 'insensitive' } },
            {
              customer: {
                email: { contains: filters.q, mode: 'insensitive' },
              },
            },
          ],
        }
      : {}),
    ...(filters.status ? { status: filters.status } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        customer: {
          select: { firstName: true, lastName: true, email: true },
        },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
    }),
    prisma.order.count({ where }),
  ]);

  return { items, meta: getPageMeta(total, params) };
}

export type AdminOrderDetail = Prisma.OrderGetPayload<{
  include: {
    items: true;
    customer: true;
    shippingAddress: true;
    billingAddress: true;
    payments: true;
    coupon: true;
  };
}>;

export async function getAdminOrderById(
  id: string,
): Promise<AdminOrderDetail | null> {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      customer: true,
      shippingAddress: true,
      billingAddress: true,
      payments: true,
      coupon: true,
    },
  });
}
