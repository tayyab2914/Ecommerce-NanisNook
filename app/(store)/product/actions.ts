'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireCustomer } from '@/lib/auth/customer-session';

export interface ReviewFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  success?: boolean;
}

const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int({ error: 'Choose a rating.' })
    .min(1, { error: 'Choose a rating.' })
    .max(5, { error: 'Rating must be between 1 and 5.' }),
  title: z.string().max(120).optional().or(z.literal('')),
  body: z.string().max(2000).optional().or(z.literal('')),
});

export async function submitReview(
  productId: string,
  _prev: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const customer = await requireCustomer();

  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };

  const parsed = reviewSchema.safeParse({
    rating: str('rating'),
    title: str('title'),
    body: str('body'),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });
  if (!product) return { error: 'Product not found.' };

  const { rating, title, body } = parsed.data;

  await prisma.review.upsert({
    where: { productId_customerId: { productId, customerId: customer.id } },
    update: { rating, title: title || null, body: body || null },
    create: {
      productId,
      customerId: customer.id,
      rating,
      title: title || null,
      body: body || null,
    },
  });

  revalidatePath('/product/' + product.slug);
  return { success: true };
}

export async function deleteReview(
  reviewId: string,
): Promise<{ error?: string; success?: boolean }> {
  const customer = await requireCustomer();

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { customerId: true, product: { select: { slug: true } } },
  });
  if (!review || review.customerId !== customer.id) {
    return { error: 'Review not found.' };
  }

  await prisma.review.delete({ where: { id: reviewId } });
  revalidatePath('/product/' + review.product.slug);
  return { success: true };
}

export async function toggleWishlist(
  productId: string,
): Promise<{ wished: boolean }> {
  const customer = await requireCustomer();

  const existing = await prisma.wishlistItem.findUnique({
    where: { customerId_productId: { customerId: customer.id, productId } },
    select: { id: true, product: { select: { slug: true } } },
  });

  let wished: boolean;
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    wished = false;
    revalidatePath('/product/' + existing.product.slug);
  } else {
    const created = await prisma.wishlistItem.create({
      data: { customerId: customer.id, productId },
      select: { product: { select: { slug: true } } },
    });
    wished = true;
    revalidatePath('/product/' + created.product.slug);
  }

  revalidatePath('/account/wishlist');
  return { wished };
}
