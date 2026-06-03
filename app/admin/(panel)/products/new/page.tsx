import type { Metadata } from 'next';
import { getCategoryOptions } from '@/lib/data/products';
import { EMPTY_PRODUCT_VALUES } from '@/lib/validation/product';
import { PageHeader } from '@/components/layout/page-header';
import { ProductForm } from '@/components/products/product-form';

export const metadata: Metadata = { title: 'New product · Admin' };
export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const categories = await getCategoryOptions();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="New product" description="Add a product to your catalog." />
      <ProductForm
        mode="create"
        categories={categories}
        defaultValues={EMPTY_PRODUCT_VALUES}
      />
    </div>
  );
}
