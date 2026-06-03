'use client';

import { Heart } from 'lucide-react';
import { useWishlist, type WishlistItem } from './wishlist-provider';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils/cn';

export function WishlistButton({
  item,
  className,
}: {
  item: WishlistItem;
  className?: string;
}) {
  const { has, toggle, hydrated } = useWishlist();
  const { toast } = useToast();
  const wished = hydrated && has(item.productId);

  return (
    <button
      type="button"
      onClick={() => {
        toggle(item);
        toast(
          wished ? 'Removed from your wishlist.' : 'Added to your wishlist.',
          'success',
        );
      }}
      aria-pressed={wished}
      className={cn(
        'inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface-muted',
        className,
      )}
    >
      <Heart
        className={cn(
          'h-4 w-4',
          wished ? 'fill-danger text-danger' : 'text-foreground',
        )}
      />
      {wished ? 'Wishlisted' : 'Add to wishlist'}
    </button>
  );
}
