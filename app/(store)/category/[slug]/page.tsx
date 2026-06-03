import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Package } from 'lucide-react';
import {
  getStorefrontProducts,
  getStorefrontCategoryBySlug,
  toProductCardData,
} from '@/lib/data/storefront';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { ProductCard } from '@/components/store/product-card';
import { CatalogFilters } from '@/components/store/catalog-filters';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const dynamic = 'force-dynamic';

const PRESERVED = ['q', 'sort', 'minPrice', 'maxPrice', 'inStock'];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) return { title: 'Category not found' };
  return {
    title: `${category.name}`,
    description: category.description ?? `Shop ${category.name}.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getStorefrontCategoryBySlug(slug);
  if (!category) notFound();

  const { items, meta } = await getStorefrontProducts({
    categorySlug: slug,
    q: sp.q,
    page: sp.page,
    sort: sp.sort,
    minPrice: sp.minPrice,
    maxPrice: sp.maxPrice,
    inStock: sp.inStock === '1',
  });

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    for (const k of PRESERVED) {
      const v = sp[k];
      if (v) u.set(k, v);
    }
    u.set('page', String(page));
    return `/category/${slug}?${u.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          { label: category.name },
        ]}
      />

      <div className="mb-6 overflow-hidden rounded-lg border border-border bg-surface-muted">
        {category.imageUrl ? (
          <div className="relative h-40 w-full sm:h-56">
            <Image
              src={category.imageUrl}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
              <h1 className="text-2xl font-semibold sm:text-3xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-1 max-w-prose text-sm text-white/90">
                  {category.description}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6">
            <h1 className="text-2xl font-semibold text-foreground">
              {category.name}
            </h1>
            {category.description && (
              <p className="mt-1 max-w-prose text-sm text-muted">
                {category.description}
              </p>
            )}
          </div>
        )}
      </div>

      <CatalogFilters categories={[]} showCategory={false} />

      {items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="No products found"
          description="Try adjusting your filters."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} {...toProductCardData(p)} />
            ))}
          </div>
          <Pagination meta={meta} buildHref={buildHref} />
        </div>
      )}
    </div>
  );
}
