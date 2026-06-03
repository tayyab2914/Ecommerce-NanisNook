import type { Metadata } from 'next';
import {
  getStorefrontProducts,
  getStorefrontCategories,
  toProductCardData,
} from '@/lib/data/storefront';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { Package } from 'lucide-react';
import { ProductCard } from '@/components/store/product-card';
import { CatalogFilters } from '@/components/store/catalog-filters';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const metadata: Metadata = { title: 'Products' };
export const dynamic = 'force-dynamic';

const PRESERVED = ['q', 'category', 'sort', 'minPrice', 'maxPrice', 'inStock'];

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const [{ items, meta }, categories] = await Promise.all([
    getStorefrontProducts({
      q: sp.q,
      categorySlug: sp.category,
      page: sp.page,
      sort: sp.sort,
      minPrice: sp.minPrice,
      maxPrice: sp.maxPrice,
      inStock: sp.inStock === '1',
    }),
    getStorefrontCategories(),
  ]);

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    for (const k of PRESERVED) {
      const v = sp[k];
      if (v) u.set(k, v);
    }
    u.set('page', String(page));
    return `/products?${u.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Products' }]} />
      <h1 className="mb-6 text-2xl font-semibold text-foreground">Products</h1>

      <CatalogFilters
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="No products found"
          description="Try a different search, price range, or category."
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
