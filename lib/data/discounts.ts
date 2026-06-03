import 'server-only';
import type { Coupon, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  getPageParams,
  getPageMeta,
  type PageMeta,
} from '@/lib/utils/pagination';

export interface DiscountFilters {
  q?: string;
  status?: string; // 'active' | 'inactive'
  page?: string;
}

export interface DiscountListResult {
  items: Coupon[];
  meta: PageMeta;
}

export async function getDiscounts(
  filters: DiscountFilters,
): Promise<DiscountListResult> {
  const params = getPageParams(filters.page);

  const where: Prisma.CouponWhereInput = {
    ...(filters.q
      ? { code: { contains: filters.q, mode: 'insensitive' } }
      : {}),
    ...(filters.status === 'active' ? { isActive: true } : {}),
    ...(filters.status === 'inactive' ? { isActive: false } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.coupon.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
    }),
    prisma.coupon.count({ where }),
  ]);

  return { items, meta: getPageMeta(total, params) };
}

export function getDiscountById(id: string) {
  return prisma.coupon.findUnique({ where: { id } });
}
