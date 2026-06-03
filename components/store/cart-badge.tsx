'use client';

import { ShoppingCart } from 'lucide-react';
import { useCart } from './cart-provider';

export function CartBadge() {
  const { count, hydrated, openCart } = useCart();
  return (
    <button
      type="button"
      onClick={openCart}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-muted"
      aria-label="Open cart"
    >
      <ShoppingCart className="h-5 w-5" />
      {hydrated && count > 0 && (
        <span className="absolute right-0 top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {count}
        </span>
      )}
    </button>
  );
}
