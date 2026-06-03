import Link from 'next/link';
import { ProductCard } from './product-card';
import type { ProductCardData } from '@/lib/data/storefront';

/**
 * Merchandising row: heading + "View all" + a set of product cards.
 * Mobile = horizontal scroll-snap carousel; sm+ = responsive grid.
 * Renders nothing when there are no products (callers can drop it in freely).
 */
export function ProductRow({
  id,
  title,
  viewAllHref,
  products,
}: {
  id?: string;
  title: string;
  viewAllHref?: string;
  products: ProductCardData[];
}) {
  if (products.length === 0) return null;

  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          {title}
        </h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="shrink-0 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            View all →
          </Link>
        )}
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {products.map((p) => (
          <div
            key={p.productId}
            className="w-[60%] shrink-0 snap-start sm:w-auto"
          >
            <ProductCard {...p} />
          </div>
        ))}
      </div>
    </section>
  );
}
