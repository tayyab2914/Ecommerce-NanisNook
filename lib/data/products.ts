import 'server-only';
import type { Prisma, ProductStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  getPageParams,
  getPageMeta,
  type PageMeta,
} from '@/lib/utils/pagination';

export interface ProductFilters {
  q?: string;
  status?: ProductStatus;
  categoryId?: string;
  page?: string;
}

export type ProductListItem = Prisma.ProductGetPayload<{
  include: {
    category: { select: { id: true; name: true } };
    images: true;
    _count: { select: { variants: true } };
  };
}>;

export interface ProductListResult {
  items: ProductListItem[];
  meta: PageMeta;
}

export async function getProducts(
  filters: ProductFilters,
): Promise<ProductListResult> {
  const params = getPageParams(filters.page);

  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(filters.q
      ? { name: { contains: filters.q, mode: 'insensitive' } }
      : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true } },
        images: { where: { isPrimary: true }, take: 1 },
        _count: { select: { variants: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, meta: getPageMeta(total, params) };
}

export type ProductDetail = Prisma.ProductGetPayload<{
  include: {
    images: true;
    variants: { include: { inventory: true } };
    category: true;
  };
}>;

export async function getProductById(id: string): Promise<ProductDetail | null> {
  return prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: {
      images: { orderBy: { position: 'asc' } },
      variants: { include: { inventory: true } },
      category: true,
    },
  });
}

export async function getCategoryOptions() {
  return prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });
}
