import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { toNumber } from '@/lib/utils/money';
import {
  getPageParams,
  getPageMeta,
  type PageMeta,
} from '@/lib/utils/pagination';

export type ProductSort = 'newest' | 'price-asc' | 'price-desc' | 'name';

export interface StorefrontFilters {
  q?: string;
  categorySlug?: string;
  page?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
}

function sortOrderBy(sort?: string): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case 'price-asc':
      return { basePrice: 'asc' };
    case 'price-desc':
      return { basePrice: 'desc' };
    case 'name':
      return { name: 'asc' };
    default:
      return { createdAt: 'desc' };
  }
}

export async function getStorefrontProducts(filters: StorefrontFilters) {
  const params = getPageParams(filters.page);

  const min = filters.minPrice ? Number(filters.minPrice) : undefined;
  const max = filters.maxPrice ? Number(filters.maxPrice) : undefined;
  const priceFilter: Prisma.DecimalFilter = {};
  if (min !== undefined && Number.isFinite(min)) priceFilter.gte = min;
  if (max !== undefined && Number.isFinite(max)) priceFilter.lte = max;

  const where: Prisma.ProductWhereInput = {
    status: 'ACTIVE',
    deletedAt: null,
    ...(filters.q
      ? { name: { contains: filters.q, mode: 'insensitive' } }
      : {}),
    ...(filters.categorySlug
      ? { category: { slug: filters.categorySlug } }
      : {}),
    ...(Object.keys(priceFilter).length ? { basePrice: priceFilter } : {}),
    ...(filters.inStock
      ? { variants: { some: { inventory: { quantity: { gt: 0 } } } } }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: {
          orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
          take: 2,
        },
        category: { select: { name: true, slug: true } },
        variants: {
          orderBy: { isDefault: 'desc' },
          take: 1,
          select: {
            id: true,
            inventory: {
              select: { quantity: true, reserved: true, trackInventory: true },
            },
          },
        },
      },
      orderBy: sortOrderBy(filters.sort),
      skip: params.skip,
      take: params.take,
    }),
    prisma.product.count({ where }),
  ]);
  return { items, meta: getPageMeta(total, params) };
}

const NEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export interface ProductCardData {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  secondImageUrl: string | null;
  available: number | null;
  isNew: boolean;
}

interface CardSource {
  id: string;
  slug: string;
  name: string;
  basePrice: Prisma.Decimal;
  compareAtPrice: Prisma.Decimal | null;
  createdAt: Date;
  images: { url: string }[];
  variants: {
    id: string;
    inventory: {
      quantity: number;
      reserved: number;
      trackInventory: boolean;
    } | null;
  }[];
}

/** Maps a product (with card includes) to plain, client-safe card props. */
export function toProductCardData(p: CardSource): ProductCardData {
  const variant = p.variants[0] ?? null;
  const inv = variant?.inventory ?? null;
  const available =
    inv && inv.trackInventory ? Math.max(0, inv.quantity - inv.reserved) : null;
  return {
    productId: p.id,
    variantId: variant?.id ?? null,
    slug: p.slug,
    name: p.name,
    price: toNumber(p.basePrice),
    compareAtPrice: p.compareAtPrice != null ? toNumber(p.compareAtPrice) : null,
    imageUrl: p.images[0]?.url ?? null,
    secondImageUrl: p.images[1]?.url ?? null,
    available,
    isNew: Date.now() - new Date(p.createdAt).getTime() < NEW_WINDOW_MS,
  };
}

export function getFeaturedProducts(limit = 8) {
  return prisma.product.findMany({
    where: { status: 'ACTIVE', deletedAt: null },
    include: {
      images: {
        orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
        take: 2,
      },
      variants: {
        orderBy: { isDefault: 'desc' },
        take: 1,
        select: {
          id: true,
          inventory: {
            select: { quantity: true, reserved: true, trackInventory: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

/**
 * Top sellers by total units sold (excludes cancelled/refunded orders).
 * Column ranking isn't expressible in the Prisma `where`, so we resolve the
 * ordered product ids with a raw query, then hydrate with the card include.
 * Returns `[]` when there are no qualifying orders (the section then hides).
 */
export async function getBestSellers(limit = 8) {
  const rows = await prisma.$queryRaw<Array<{ productId: string }>>`
    SELECT v."productId" AS "productId"
    FROM "OrderItem" oi
    JOIN "ProductVariant" v ON v.id = oi."variantId"
    JOIN "Product" p ON p.id = v."productId"
    JOIN "Order" o ON o.id = oi."orderId"
    WHERE p."deletedAt" IS NULL
      AND p.status = 'ACTIVE'
      AND o.status NOT IN ('CANCELLED', 'REFUNDED')
    GROUP BY v."productId"
    ORDER BY SUM(oi.quantity) DESC
    LIMIT ${limit}
  `;
  const ids = rows.map((r) => r.productId);
  if (ids.length === 0) return [];

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, status: 'ACTIVE', deletedAt: null },
    include: {
      images: {
        orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
        take: 2,
      },
      variants: {
        orderBy: { isDefault: 'desc' },
        take: 1,
        select: {
          id: true,
          inventory: {
            select: { quantity: true, reserved: true, trackInventory: true },
          },
        },
      },
    },
  });
  // Re-rank to match the sales order (findMany doesn't preserve `IN` order).
  const byId = new Map(products.map((p) => [p.id, p]));
  return ids
    .map((id) => byId.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
}

/**
 * Products marked down (compareAtPrice greater than the live price). Prisma
 * can't compare two columns in `where`, so we over-fetch candidates with a
 * non-null compareAtPrice and filter in JS (same nuance as the in-stock filter).
 */
export async function getOnSaleProducts(limit = 8) {
  const candidates = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      deletedAt: null,
      compareAtPrice: { not: null },
    },
    include: {
      images: {
        orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
        take: 2,
      },
      variants: {
        orderBy: { isDefault: 'desc' },
        take: 1,
        select: {
          id: true,
          inventory: {
            select: { quantity: true, reserved: true, trackInventory: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit * 4,
  });
  return candidates
    .filter(
      (p) =>
        p.compareAtPrice != null &&
        toNumber(p.compareAtPrice) > toNumber(p.basePrice),
    )
    .slice(0, limit);
}

// Wrapped in React cache(): the product page resolves the same slug twice per
// request (generateMetadata + the page body) — this dedupes it to one query.
// Left request-scoped (not cross-request cached) so stock/price stay live.
export const getStorefrontProductBySlug = cache((slug: string) =>
  prisma.product.findFirst({
    where: { slug, status: 'ACTIVE', deletedAt: null },
    include: {
      images: { orderBy: { position: 'asc' } },
      variants: { include: { inventory: true }, orderBy: { isDefault: 'desc' } },
      category: { select: { name: true, slug: true } },
    },
  }),
);

export function getRelatedProducts(
  productId: string,
  categoryId: string | null,
  limit = 4,
) {
  if (!categoryId) return Promise.resolve([]);
  return prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      deletedAt: null,
      categoryId,
      id: { not: productId },
    },
    include: {
      images: {
        orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
        take: 2,
      },
      variants: {
        orderBy: { isDefault: 'desc' },
        take: 1,
        select: {
          id: true,
          inventory: {
            select: { quantity: true, reserved: true, trackInventory: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

// Categories are read on nearly every storefront page (header + filters +
// home), change rarely, and are plain (no Decimal/Date) — safe to cache across
// requests. Invalidated by `revalidateTag('categories')` in the category admin
// actions; the revalidate window is a self-healing backstop. The outer React
// cache() also dedupes the layout + page calls within a single request.
const getCachedCategories = unstable_cache(
  () =>
    prisma.category.findMany({
      where: { products: { some: { status: 'ACTIVE', deletedAt: null } } },
      select: { id: true, name: true, slug: true, imageUrl: true },
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
    }),
  ['storefront-categories'],
  { tags: ['categories'], revalidate: 300 },
);

export const getStorefrontCategories = cache(() => getCachedCategories());

export const getStorefrontCategoryBySlug = cache((slug: string) =>
  prisma.category.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
    },
  }),
);

// Plain, client-safe card lists for the homepage merchandising rows. Mapped to
// ProductCardData (numbers/strings/booleans) BEFORE caching so nothing relies
// on a Prisma Decimal/Date surviving cache serialization. Tagged 'products' and
// revalidated on a short window; admin product mutations bust the tag.
export const getFeaturedCards = unstable_cache(
  async (limit = 8) => (await getFeaturedProducts(limit)).map(toProductCardData),
  ['storefront-featured-cards'],
  { tags: ['products'], revalidate: 300 },
);

export const getBestSellerCards = unstable_cache(
  async (limit = 8) => (await getBestSellers(limit)).map(toProductCardData),
  ['storefront-bestseller-cards'],
  { tags: ['products'], revalidate: 300 },
);

export const getOnSaleCards = unstable_cache(
  async (limit = 8) => (await getOnSaleProducts(limit)).map(toProductCardData),
  ['storefront-onsale-cards'],
  { tags: ['products'], revalidate: 300 },
);

export interface CartLine {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPrice: number;
  compareAtPrice: number | null;
  available: number | null; // null = untracked (treated as unlimited)
  imageUrl: string | null;
}

/** Authoritative cart pricing/stock — converts Decimals to numbers for the client. */
export async function getCartLineData(variantIds: string[]): Promise<CartLine[]> {
  if (variantIds.length === 0) return [];
  const variants = await prisma.productVariant.findMany({
    where: {
      id: { in: variantIds },
      product: { status: 'ACTIVE', deletedAt: null },
    },
    include: {
      inventory: true,
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          basePrice: true,
          compareAtPrice: true,
          images: { where: { isPrimary: true }, take: 1 },
        },
      },
    },
  });
  return variants.map((v) => ({
    variantId: v.id,
    productId: v.product.id,
    slug: v.product.slug,
    productName: v.product.name,
    variantName: v.name,
    sku: v.sku,
    unitPrice: toNumber(v.price ?? v.product.basePrice),
    compareAtPrice:
      v.product.compareAtPrice != null
        ? toNumber(v.product.compareAtPrice)
        : null,
    available:
      v.inventory && v.inventory.trackInventory
        ? Math.max(0, v.inventory.quantity - v.inventory.reserved)
        : null,
    imageUrl: v.product.images[0]?.url ?? null,
  }));
}

export function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, shippingAddress: true, payments: true },
  });
}

export function getCustomerOrders(customerId: string) {
  return prisma.order.findMany({
    where: { customerId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
}

export type { PageMeta };
