'use server';

import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin, requireRole } from '@/lib/auth/rbac';
import { productSchema, type ProductFormState } from '@/lib/validation/product';
import { slugify } from '@/lib/utils/slug';
import {
  uploadProductImageFile,
  removeStorageObjects,
} from '@/lib/storage/product-images';

function parseProductForm(formData: FormData) {
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };
  const optNum = (k: string) => {
    const s = str(k);
    return s === '' ? undefined : s;
  };
  return productSchema.safeParse({
    name: str('name'),
    slug: str('slug'),
    description: str('description'),
    status: str('status') || 'DRAFT',
    basePrice: str('basePrice'),
    compareAtPrice: optNum('compareAtPrice'),
    categoryId: str('categoryId'),
    sku: str('sku'),
    stock: optNum('stock'),
    metaTitle: str('metaTitle'),
    metaDescription: str('metaDescription'),
  });
}

function isUploadable(entry: FormDataEntryValue): entry is File {
  return entry instanceof File && entry.size > 0;
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const root = base || 'product';
  let candidate = root;
  let n = 1;
  // Bounded loop guards against pathological collisions.
  while (n < 1000) {
    const existing = await prisma.product.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${root}-${n++}`;
  }
  return `${root}-${crypto.randomUUID().slice(0, 8)}`;
}

function generateSku(slug: string): string {
  return `${slug.toUpperCase().slice(0, 16)}-${crypto.randomUUID().slice(0, 6)}`;
}

function prismaErrorMessage(e: unknown): string {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    const target = (e.meta?.target as string[] | undefined)?.join(', ');
    return `A product with this ${target ?? 'value'} already exists.`;
  }
  return 'Something went wrong while saving the product.';
}

export async function createProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;
  const slug = await uniqueSlug(d.slug || slugify(d.name));
  const sku = d.sku || generateSku(slug);

  let productId: string;
  try {
    const product = await prisma.product.create({
      data: {
        name: d.name,
        slug,
        description: d.description || null,
        status: d.status,
        basePrice: d.basePrice,
        compareAtPrice: d.compareAtPrice ?? null,
        categoryId: d.categoryId || null,
        metaTitle: d.metaTitle || null,
        metaDescription: d.metaDescription || null,
        variants: {
          create: {
            name: 'Default',
            sku,
            isDefault: true,
            inventory: { create: { quantity: d.stock ?? 0 } },
          },
        },
      },
    });
    productId = product.id;
  } catch (e) {
    return { error: prismaErrorMessage(e) };
  }

  // Upload images after the product exists. If storage fails, the product is
  // still created — the user can add images later from the edit page.
  const files = formData.getAll('images').filter(isUploadable);
  for (let i = 0; i < files.length; i++) {
    try {
      const { url, path } = await uploadProductImageFile(productId, files[i]);
      await prisma.productImage.create({
        data: { productId, url, path, position: i, isPrimary: i === 0 },
      });
    } catch {
      // Swallow per-image errors so a bad upload doesn't lose the product.
    }
  }

  revalidatePath('/admin/products');
  revalidateTag('products', 'max'); // refresh cached storefront merchandising rows
  redirect('/admin/products');
}

export async function updateProduct(
  id: string,
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;
  const slug = await uniqueSlug(d.slug || slugify(d.name), id);

  try {
    await prisma.product.update({
      where: { id },
      data: {
        name: d.name,
        slug,
        description: d.description || null,
        status: d.status,
        basePrice: d.basePrice,
        compareAtPrice: d.compareAtPrice ?? null,
        categoryId: d.categoryId || null,
        metaTitle: d.metaTitle || null,
        metaDescription: d.metaDescription || null,
      },
    });

    // Keep the default variant's SKU / stock in sync with the simple form.
    if (d.sku || d.stock !== undefined) {
      const variant = await prisma.productVariant.findFirst({
        where: { productId: id, isDefault: true },
        select: { id: true },
      });
      if (variant) {
        if (d.sku) {
          await prisma.productVariant.update({
            where: { id: variant.id },
            data: { sku: d.sku },
          });
        }
        if (d.stock !== undefined) {
          await prisma.inventory.upsert({
            where: { variantId: variant.id },
            update: { quantity: d.stock },
            create: { variantId: variant.id, quantity: d.stock },
          });
        }
      }
    }
  } catch (e) {
    return { error: prismaErrorMessage(e) };
  }

  revalidatePath('/admin/products');
  revalidatePath(`/admin/products/${id}/edit`);
  revalidateTag('products', 'max');
  redirect('/admin/products');
}

export async function deleteProduct(id: string): Promise<void> {
  // Destructive — require ADMIN or higher.
  await requireRole('ADMIN');
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidatePath('/admin/products');
  revalidateTag('products', 'max');
}

export async function uploadProductImage(
  productId: string,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();
  const files = formData.getAll('images').filter(isUploadable);
  try {
    const existing = await prisma.productImage.count({ where: { productId } });
    for (let i = 0; i < files.length; i++) {
      const { url, path } = await uploadProductImageFile(productId, files[i]);
      await prisma.productImage.create({
        data: {
          productId,
          url,
          path,
          position: existing + i,
          isPrimary: existing === 0 && i === 0,
        },
      });
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Image upload failed.' };
  }
  revalidatePath(`/admin/products/${productId}/edit`);
  return {};
}

export async function deleteProductImage(imageId: string): Promise<void> {
  await requireAdmin();
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) return;

  await removeStorageObjects([image.path]);
  await prisma.productImage.delete({ where: { id: imageId } });

  // Promote the next image to primary if we removed the primary one.
  if (image.isPrimary) {
    const next = await prisma.productImage.findFirst({
      where: { productId: image.productId },
      orderBy: { position: 'asc' },
    });
    if (next) {
      await prisma.productImage.update({
        where: { id: next.id },
        data: { isPrimary: true },
      });
    }
  }
  revalidatePath(`/admin/products/${image.productId}/edit`);
}

export async function reorderProductImages(
  productId: string,
  orderedIds: string[],
): Promise<void> {
  await requireAdmin();
  await prisma.$transaction(
    orderedIds.map((id, i) =>
      prisma.productImage.update({
        where: { id },
        data: { position: i },
      }),
    ),
  );
  revalidatePath(`/admin/products/${productId}/edit`);
}

export async function moveProductImage(
  imageId: string,
  direction: 'earlier' | 'later',
): Promise<void> {
  await requireAdmin();
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) return;

  const siblings = await prisma.productImage.findMany({
    where: { productId: image.productId },
    orderBy: { position: 'asc' },
  });
  const index = siblings.findIndex((s) => s.id === imageId);
  const target = direction === 'earlier' ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= siblings.length) return;

  const a = siblings[index];
  const b = siblings[target];
  await prisma.$transaction([
    prisma.productImage.update({
      where: { id: a.id },
      data: { position: b.position },
    }),
    prisma.productImage.update({
      where: { id: b.id },
      data: { position: a.position },
    }),
  ]);
  revalidatePath(`/admin/products/${image.productId}/edit`);
}

export async function setPrimaryImage(imageId: string): Promise<void> {
  await requireAdmin();
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) return;

  await prisma.$transaction([
    prisma.productImage.updateMany({
      where: { productId: image.productId },
      data: { isPrimary: false },
    }),
    prisma.productImage.update({
      where: { id: imageId },
      data: { isPrimary: true },
    }),
  ]);
  revalidatePath(`/admin/products/${image.productId}/edit`);
}
