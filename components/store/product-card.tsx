'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, Plus } from 'lucide-react';
import type { ProductCardData } from '@/lib/data/storefront';
import { useWishlist } from './wishlist-provider';
import { useCart } from './cart-provider';
import { useMoney } from './settings-provider';
import { useToast } from '@/components/ui/toast';
import { BLUR_DATA_URL } from '@/lib/utils/image';
import { cn } from '@/lib/utils/cn';
import { ImageFallback } from './image-fallback';

export function ProductCard(p: ProductCardData) {
  const { has, toggle, hydrated } = useWishlist();
  const { add, openCart } = useCart();
  const money = useMoney();
  const { toast } = useToast();

  const wished = hydrated && has(p.productId);
  const onSale = p.compareAtPrice != null && p.compareAtPrice > p.price;
  const soldOut = p.available !== null && p.available <= 0;

  function toggleWish(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!p.variantId) return;
    toggle({
      productId: p.productId,
      variantId: p.variantId,
      slug: p.slug,
      name: p.name,
      price: p.price,
      imageUrl: p.imageUrl,
    });
    toast(
      wished ? 'Removed from your wishlist.' : 'Added to your wishlist.',
      'success',
    );
  }

  function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!p.variantId || soldOut) return;
    add(p.variantId, 1);
    toast(`Added ${p.name} to cart.`, 'success');
    openCart();
  }

  return (
    <Link
      href={`/product/${p.slug}`}
      className="group relative overflow-hidden rounded-lg border border-border bg-card transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-surface-muted">
        {p.imageUrl ? (
          <Image
            src={p.imageUrl}
            alt={p.name}
            fill
            sizes="(max-width: 640px) 50vw, 240px"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className={cn(
              'object-contain p-2 transition-opacity duration-300',
              p.secondImageUrl && 'group-hover:opacity-0',
            )}
          />
        ) : (
          <ImageFallback compact />
        )}
        {p.secondImageUrl && (
          // Hover-swap only matters on pointer devices; `hidden sm:block` keeps
          // the lazy second image from ever downloading on mobile (no hover).
          <Image
            src={p.secondImageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, 240px"
            className="hidden object-contain p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block"
          />
        )}

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {onSale && (
            <span className="rounded-full bg-sale px-2 py-0.5 text-[10px] font-semibold text-sale-foreground">
              Sale
            </span>
          )}
          {!onSale && p.isNew && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
              New
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleWish}
          aria-label="Toggle wishlist"
          className="absolute right-2 top-2 rounded-full bg-card/80 p-1.5 text-foreground shadow transition hover:bg-card"
        >
          <Heart
            className={cn('h-4 w-4', wished && 'fill-sale text-sale')}
          />
        </button>

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <span className="rounded bg-foreground px-2 py-1 text-xs font-semibold text-background">
              Sold out
            </span>
          </div>
        )}

        {!soldOut && p.variantId && (
          <button
            type="button"
            onClick={quickAdd}
            className="absolute inset-x-2 bottom-2 hidden items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground opacity-0 transition duration-200 group-hover:opacity-100 sm:flex"
          >
            <Plus className="h-4 w-4" />
            Quick add
          </button>
        )}
      </div>

      <div className="p-3">
        <p className="line-clamp-1 text-sm font-medium text-foreground">
          {p.name}
        </p>
        <p className="mt-1 text-sm">
          {onSale && (
            <span className="mr-2 text-muted line-through">
              {money(p.compareAtPrice as number)}
            </span>
          )}
          <span
            className={cn(
              'font-medium',
              onSale ? 'text-sale' : 'text-foreground',
            )}
          >
            {money(p.price)}
          </span>
        </p>
      </div>
    </Link>
  );
}
