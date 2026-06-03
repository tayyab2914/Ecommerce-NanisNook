'use client';

import { useCart } from './cart-provider';
import { useMoney } from './settings-provider';
import { useToast } from '@/components/ui/toast';

export function StickyAddToCart({
  productName,
  variantId,
  price,
  available,
}: {
  productName: string;
  variantId: string | null;
  price: number;
  available: number | null;
}) {
  const { add, openCart } = useCart();
  const money = useMoney();
  const { toast } = useToast();
  const soldOut = available !== null && available <= 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:hidden">
      <span className="text-base font-semibold text-foreground">
        {money(price)}
      </span>
      <button
        type="button"
        disabled={soldOut || !variantId}
        onClick={() => {
          if (!variantId) return;
          add(variantId, 1);
          toast(`Added ${productName} to cart.`, 'success');
          openCart();
        }}
        className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {soldOut ? 'Out of stock' : 'Add to cart'}
      </button>
    </div>
  );
}
