import type { Metadata } from 'next';
import { getCategoryParentOptions } from '@/lib/data/categories';
import { EMPTY_CATEGORY_VALUES } from '@/lib/validation/category';
import { PageHeader } from '@/components/layout/page-header';
import { CategoryForm } from '@/components/categories/category-form';

export const metadata: Metadata = { title: 'New category · Admin' };
export const dynamic = 'force-dynamic';

export default async function NewCategoryPage() {
  const parentOptions = await getCategoryParentOptions();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="New category"
        description="Add a category to organize your products."
      />
      <CategoryForm
        mode="create"
        defaultValues={EMPTY_CATEGORY_VALUES}
        parentOptions={parentOptions}
      />
    </div>
  );
}
