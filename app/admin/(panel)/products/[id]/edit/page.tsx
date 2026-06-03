import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById, getCategoryOptions } from '@/lib/data/products';
import type { ProductFormValues } from '@/lib/validation/product';
import { PageHeader } from '@/components/layout/page-header';
import { ProductForm } from '@/components/products/product-form';
import { ImageManager } from '@/components/products/image-manager';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Edit product · Admin' };
export const dynamic = 'force-dynamic';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getCategoryOptions(),
  ]);
  if (!product) notFound();

  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];

  // Convert to plain serializable values (no Prisma Decimal across the boundary).
  const defaultValues: ProductFormValues = {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    status: product.status,
    basePrice: String(product.basePrice),
    compareAtPrice:
      product.compareAtPrice != null ? String(product.compareAtPrice) : '',
    categoryId: product.categoryId ?? '',
    sku: defaultVariant?.sku ?? '',
    stock: defaultVariant?.inventory
      ? String(defaultVariant.inventory.quantity)
      : '0',
    metaTitle: product.metaTitle ?? '',
    metaDescription: product.metaDescription ?? '',
  };

  const images = product.images.map((i) => ({
    id: i.id,
    url: i.url,
    isPrimary: i.isPrimary,
    altText: i.altText,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Edit product" description={product.name} />
      <ProductForm
        mode="edit"
        productId={product.id}
        categories={categories}
        defaultValues={defaultValues}
      />
      <Card>
        <CardContent className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Product images</h3>
          <ImageManager productId={product.id} images={images} />
        </CardContent>
      </Card>
    </div>
  );
}
