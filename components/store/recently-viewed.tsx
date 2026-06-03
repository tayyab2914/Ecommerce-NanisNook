'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package } from 'lucide-react';
import {
  useRecentlyViewed,
  type ViewedItem,
} from './recently-viewed-provider';
import { useMoney } from './settings-provider';

export function RecentlyViewed({ current }: { current: ViewedItem }) {
  const { items, hydrated, record } = useRecentlyViewed();
  const money = useMoney();

  useEffect(() => {
    record(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.productId]);

  if (!hydrated) return null;
  const others = items
    .filter((i) => i.productId !== current.productId)
    .slice(0, 4);
  if (others.length === 0) return null;

  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="text-xl font-semibold text-foreground">Recently viewed</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {others.map((it) => (
          <Link
            key={it.productId}
            href={`/product/${it.slug}`}
            className="group overflow-hidden rounded-lg border border-border bg-card transition hover:shadow-sm"
          >
            <div className="relative aspect-square bg-surface-muted">
              {it.imageUrl ? (
                <Image
                  src={it.imageUrl}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, 240px"
                  className="object-contain p-2"
                />
              ) : (
                <Package className="absolute inset-0 m-auto h-8 w-8 text-muted" />
              )}
            </div>
            <div className="p-3">
              <p className="line-clamp-1 text-sm font-medium text-foreground">
                {it.name}
              </p>
              <p className="mt-1 text-sm text-muted">{money(it.price)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
