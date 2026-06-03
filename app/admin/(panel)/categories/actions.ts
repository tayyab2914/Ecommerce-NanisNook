'use server';

import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin, requireRole } from '@/lib/auth/rbac';
import {
  categorySchema,
  type CategoryFormState,
} from '@/lib/validation/category';
import { slugify } from '@/lib/utils/slug';
import {
  uploadImageFile,
  removeStorageObjects,
  storagePathFromPublicUrl,
} from '@/lib/storage/images';
import { getCategoryDescendantIds } from '@/lib/data/categories';

function parseCategoryForm(formData: FormData) {
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };
  return categorySchema.safeParse({
    name: str('name'),
    slug: str('slug'),
    description: str('description'),
    parentId: str('parentId'),
  });
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const root = base || 'category';
  let candidate = root;
  let n = 1;
  while (n < 1000) {
    const existing = await prisma.category.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${root}-${n++}`;
  }
  return `${root}-${crypto.randomUUID().slice(0, 8)}`;
}

function prismaErrorMessage(e: unknown): string {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    return 'A category with this slug already exists.';
  }
  return 'Something went wrong while saving the category.';
}

function getImageFile(formData: FormData): File | null {
  const file = formData.get('image');
  return file instanceof File && file.size > 0 ? file : null;
}

export async function createCategory(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();

  const parsed = parseCategoryForm(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;
  const slug = await uniqueSlug(d.slug || slugify(d.name));

  let categoryId: string;
  try {
    const category = await prisma.category.create({
      data: {
        name: d.name,
        slug,
        description: d.description || null,
        parentId: d.parentId || null,
      },
    });
    categoryId = category.id;
  } catch (e) {
    return { error: prismaErrorMessage(e) };
  }

  const file = getImageFile(formData);
  if (file) {
    try {
      const { url } = await uploadImageFile(`categories/${categoryId}`, file);
      await prisma.category.update({
        where: { id: categoryId },
        data: { imageUrl: url },
      });
    } catch {
      // Category created; image can be added later from the edit page.
    }
  }

  revalidatePath('/admin/categories');
  revalidateTag('categories', 'max'); // refresh cached storefront nav/tiles
  redirect('/admin/categories');
}

export async function updateCategory(
  id: string,
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();

  const parsed = parseCategoryForm(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  // Prevent cycles.
  if (d.parentId) {
    if (d.parentId === id) {
      return { error: 'A category cannot be its own parent.' };
    }
    const descendants = await getCategoryDescendantIds(id);
    if (descendants.has(d.parentId)) {
      return {
        error: 'Cannot move a category under one of its own subcategories.',
      };
    }
  }

  const slug = await uniqueSlug(d.slug || slugify(d.name), id);

  try {
    await prisma.category.update({
      where: { id },
      data: {
        name: d.name,
        slug,
        description: d.description || null,
        parentId: d.parentId || null,
      },
    });
  } catch (e) {
    return { error: prismaErrorMessage(e) };
  }

  // Replace image if a new one was provided.
  const file = getImageFile(formData);
  if (file) {
    try {
      const current = await prisma.category.findUnique({
        where: { id },
        select: { imageUrl: true },
      });
      const { url } = await uploadImageFile(`categories/${id}`, file);
      await prisma.category.update({ where: { id }, data: { imageUrl: url } });
      if (current?.imageUrl) {
        const oldPath = storagePathFromPublicUrl(current.imageUrl);
        if (oldPath) await removeStorageObjects([oldPath]);
      }
    } catch {
      // Keep the existing image if the replacement upload fails.
    }
  }

  revalidatePath('/admin/categories');
  revalidatePath(`/admin/categories/${id}/edit`);
  revalidateTag('categories', 'max');
  redirect('/admin/categories');
}

export async function removeCategoryImage(id: string): Promise<void> {
  await requireAdmin();
  const category = await prisma.category.findUnique({
    where: { id },
    select: { imageUrl: true },
  });
  if (!category?.imageUrl) return;

  const path = storagePathFromPublicUrl(category.imageUrl);
  if (path) await removeStorageObjects([path]);
  await prisma.category.update({ where: { id }, data: { imageUrl: null } });
  revalidatePath(`/admin/categories/${id}/edit`);
  revalidatePath('/admin/categories');
  revalidateTag('categories', 'max');
}

export async function deleteCategory(id: string): Promise<void> {
  // Destructive — require ADMIN or higher.
  await requireRole('ADMIN');
  const category = await prisma.category.findUnique({
    where: { id },
    select: { imageUrl: true },
  });

  // Children reparent to top level and products are uncategorized via the
  // schema's onDelete: SetNull relations.
  await prisma.category.delete({ where: { id } });

  if (category?.imageUrl) {
    const path = storagePathFromPublicUrl(category.imageUrl);
    if (path) await removeStorageObjects([path]);
  }
  revalidatePath('/admin/categories');
  revalidateTag('categories', 'max');
}

export async function moveCategory(
  id: string,
  direction: 'up' | 'down',
): Promise<void> {
  await requireAdmin();
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return;

  const siblings = await prisma.category.findMany({
    where: { parentId: category.parentId },
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
    select: { id: true },
  });
  const index = siblings.findIndex((s) => s.id === id);
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= siblings.length) return;

  // Reindex the whole sibling group so positions are distinct + sequential.
  const order = siblings.map((s) => s.id);
  [order[index], order[target]] = [order[target], order[index]];
  await prisma.$transaction(
    order.map((sid, i) =>
      prisma.category.update({ where: { id: sid }, data: { position: i } }),
    ),
  );
  revalidatePath('/admin/categories');
  revalidateTag('categories', 'max');
}
