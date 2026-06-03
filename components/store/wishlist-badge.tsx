'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useWishlist } from './wishlist-provider';

export function WishlistBadge() {
  const { count, hydrated } = useWishlist();
  return (
    <Link
      href="/wishlist"
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-muted"
      aria-label="Wishlist"
    >
      <Heart className="h-5 w-5" />
      {hydrated && count > 0 && (
        <span className="absolute right-0 top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {count}
        </span>
      )}
    </Link>
  );
}
