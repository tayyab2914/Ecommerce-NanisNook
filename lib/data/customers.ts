import 'server-only';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { toNumber } from '@/lib/utils/money';
import {
  getPageParams,
  getPageMeta,
  type PageMeta,
} from '@/lib/utils/pagination';

export interface CustomerFilters {
  q?: string;
  page?: string;
}

export interface CustomerListItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isGuest: boolean;
  emailVerified: boolean;
  createdAt: Date;
  orderCount: number;
  totalSpent: number;
}

export interface CustomerListResult {
  items: CustomerListItem[];
  meta: PageMeta;
}

export async function getCustomers(
  filters: CustomerFilters,
): Promise<CustomerListResult> {
  const params = getPageParams(filters.page);

  const where: Prisma.CustomerWhereInput = {
    deletedAt: null,
    ...(filters.q
      ? {
          OR: [
            { email: { contains: filters.q, mode: 'insensitive' } },
            { firstName: { contains: filters.q, mode: 'insensitive' } },
            { lastName: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      include: {
        _count: { select: { orders: true } },
        orders: { select: { grandTotal: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
    }),
    prisma.customer.count({ where }),
  ]);

  const items: CustomerListItem[] = rows.map((c) => ({
    id: c.id,
    email: c.email,
    firstName: c.firstName,
    lastName: c.lastName,
    phone: c.phone,
    isGuest: c.isGuest,
    emailVerified: c.emailVerified,
    createdAt: c.createdAt,
    orderCount: c._count.orders,
    totalSpent: c.orders.reduce((sum, o) => sum + toNumber(o.grandTotal), 0),
  }));

  return { items, meta: getPageMeta(total, params) };
}

export type CustomerDetail = Prisma.CustomerGetPayload<{
  include: {
    addresses: true;
    orders: { include: { items: true } };
  };
}>;

export async function getCustomerById(
  id: string,
): Promise<CustomerDetail | null> {
  return prisma.customer.findFirst({
    where: { id, deletedAt: null },
    include: {
      addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] },
      orders: {
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
}
