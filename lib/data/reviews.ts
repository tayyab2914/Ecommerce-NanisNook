import 'server-only';
import { prisma } from '@/lib/prisma';

export type ProductReview = Awaited<
  ReturnType<typeof getProductReviews>
>[number];

export function getProductReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId },
    include: { customer: { select: { firstName: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export interface ReviewSummary {
  average: number;
  count: number;
}

export async function getReviewSummary(
  productId: string,
): Promise<ReviewSummary> {
  const agg = await prisma.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: { _all: true },
  });
  return {
    average: agg._avg.rating ?? 0,
    count: agg._count._all,
  };
}

export function getCustomerReviewForProduct(
  customerId: string,
  productId: string,
) {
  return prisma.review.findUnique({
    where: { productId_customerId: { productId, customerId } },
  });
}
