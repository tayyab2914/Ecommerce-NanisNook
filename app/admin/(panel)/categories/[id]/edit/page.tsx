import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getCategoryById,
  getCategoryParentOptions,
} from '@/lib/data/categories';
import type { CategoryFormValues } from '@/lib/validation/category';
import { PageHeader } from '@/components/layout/page-header';
import { CategoryForm } from '@/components/categories/category-form';

export const metadata: Metadata = { title: 'Edit category · Admin' };
export const dynamic = 'force-dynamic';

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [category, parentOptions] = await Promise.all([
    getCategoryById(id),
    getCategoryParentOptions(id),
  ]);
  if (!category) notFound();

  const defaultValues: CategoryFormValues = {
    name: category.name,
    slug: category.slug,
    description: category.description ?? '',
    parentId: category.parentId ?? '',
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Edit category" description={category.name} />
      <CategoryForm
        mode="edit"
        categoryId={category.id}
        defaultValues={defaultValues}
        parentOptions={parentOptions}
        imageUrl={category.imageUrl}
      />
    </div>
  );
}
