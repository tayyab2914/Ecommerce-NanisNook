import 'server-only';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  getPageParams,
  getPageMeta,
  type PageMeta,
} from '@/lib/utils/pagination';

export interface InventoryItem {
  variantId: string;
  productId: string;
  productName: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  quantity: number;
  reserved: number;
  lowStockThreshold: number;
  trackInventory: boolean;
}

export interface InventoryFilters {
  q?: string;
  lowStockOnly?: boolean;
  page?: string;
}

export interface InventoryListResult {
  items: InventoryItem[];
  meta: PageMeta;
}

// Column-to-column comparison (quantity <= threshold) isn't expressible in the
// Prisma `where`, so we resolve low-stock variant ids with a raw query.
async function getLowStockVariantIds(): Promise<string[]> {
  const rows = await prisma.$queryRaw<Array<{ variantId: string }>>`
    SELECT i."variantId" AS "variantId"
    FROM "Inventory" i
    JOIN "ProductVariant" v ON v.id = i."variantId"
    JOIN "Product" p ON p.id = v."productId"
    WHERE p."deletedAt" IS NULL
      AND i."trackInventory" = true
      AND i.quantity <= i."lowStockThreshold"
  `;
  return rows.map((r) => r.variantId);
}

export async function getInventoryItems(
  filters: InventoryFilters,
): Promise<InventoryListResult> {
  const params = getPageParams(filters.page);

  const where: Prisma.ProductVariantWhereInput = {
    product: { deletedAt: null },
    ...(filters.q
      ? {
          OR: [
            { product: { name: { contains: filters.q, mode: 'insensitive' } } },
            { sku: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  if (filters.lowStockOnly) {
    where.id = { in: await getLowStockVariantIds() };
  }

  const [variants, total] = await Promise.all([
    prisma.productVariant.findMany({
      where,
      include: {
        inventory: true,
        product: {
          select: {
            name: true,
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
      },
      orderBy: [{ product: { name: 'asc' } }, { name: 'asc' }],
      skip: params.skip,
      take: params.take,
    }),
    prisma.productVariant.count({ where }),
  ]);

  const items: InventoryItem[] = variants.map((v) => ({
    variantId: v.id,
    productId: v.productId,
    productName: v.product.name,
    variantName: v.name,
    sku: v.sku,
    imageUrl: v.product.images[0]?.url ?? null,
    quantity: v.inventory?.quantity ?? 0,
    reserved: v.inventory?.reserved ?? 0,
    lowStockThreshold: v.inventory?.lowStockThreshold ?? 0,
    trackInventory: v.inventory?.trackInventory ?? true,
  }));

  return { items, meta: getPageMeta(total, params) };
}

export interface InventoryStats {
  lowStock: number;
  outOfStock: number;
}

export async function getInventoryStats(): Promise<InventoryStats> {
  const rows = await prisma.$queryRaw<
    Array<{ quantity: number; lowStockThreshold: number }>
  >`
    SELECT i.quantity AS "quantity", i."lowStockThreshold" AS "lowStockThreshold"
    FROM "Inventory" i
    JOIN "ProductVariant" v ON v.id = i."variantId"
    JOIN "Product" p ON p.id = v."productId"
    WHERE p."deletedAt" IS NULL AND i."trackInventory" = true
  `;
  let lowStock = 0;
  let outOfStock = 0;
  for (const r of rows) {
    const qty = Number(r.quantity);
    if (qty <= 0) outOfStock += 1;
    if (qty <= Number(r.lowStockThreshold)) lowStock += 1;
  }
  return { lowStock, outOfStock };
}
