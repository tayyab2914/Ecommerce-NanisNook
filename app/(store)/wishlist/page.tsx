'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, Package, Trash2 } from 'lucide-react';
import { useWishlist } from '@/components/store/wishlist-provider';
import { useCart } from '@/components/store/cart-provider';
import { useMoney } from '@/components/store/settings-provider';
import { useToast } from '@/components/ui/toast';
import { Button, buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Spinner } from '@/components/ui/spinner';

export default function WishlistPage() {
  const { items, hydrated, remove } = useWishlist();
  const { add, openCart } = useCart();
  const money = useMoney();
  const { toast } = useToast();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Spinner className="h-6 w-6 text-muted" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold text-foreground">Wishlist</h1>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-8 w-8" />}
          title="Your wishlist is empty"
          description="Save items you love to find them here later."
          action={
            <Link href="/products" className={buttonClasses('primary', 'sm')}>
              Shop products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((it) => (
            <div
              key={it.productId}
              className="overflow-hidden rounded-lg border border-border bg-card"
            >
              <Link
                href={`/product/${it.slug}`}
                className="relative block aspect-square bg-surface-muted"
              >
                {it.imageUrl ? (
                  <Image
                    src={it.imageUrl}
                    alt={it.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-contain p-2"
                  />
                ) : (
                  <Package className="absolute inset-0 m-auto h-8 w-8 text-muted" />
                )}
              </Link>
              <div className="space-y-2 p-3">
                <Link
                  href={`/product/${it.slug}`}
                  className="line-clamp-1 text-sm font-medium text-foreground hover:underline"
                >
                  {it.name}
                </Link>
                <p className="text-sm text-muted">{money(it.price)}</p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      add(it.variantId, 1);
                      toast(`Added ${it.name} to cart.`, 'success');
                      openCart();
                    }}
                  >
                    Add to cart
                  </Button>
                  <button
                    type="button"
                    onClick={() => remove(it.productId)}
                    aria-label="Remove from wishlist"
                    className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
