import 'server-only';
import { prisma } from '@/lib/prisma';

export type WishlistEntry = Awaited<ReturnType<typeof getWishlist>>[number];

export function getWishlist(customerId: string) {
  return prisma.wishlistItem.findMany({
    where: { customerId },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          basePrice: true,
          images: { where: { isPrimary: true }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function isWished(
  customerId: string,
  productId: string,
): Promise<boolean> {
  const item = await prisma.wishlistItem.findUnique({
    where: { customerId_productId: { customerId, productId } },
    select: { id: true },
  });
  return item !== null;
}
