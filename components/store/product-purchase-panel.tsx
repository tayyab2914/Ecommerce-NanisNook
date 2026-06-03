'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { useCart } from './cart-provider';
import { useMoney } from './settings-provider';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from './quantity-stepper';
import { cn } from '@/lib/utils/cn';

export interface PurchaseVariant {
  id: string;
  label: string;
  price: number;
  available: number | null; // null = untracked (unlimited)
}

export function ProductPurchasePanel({
  productName,
  variants,
}: {
  productName: string;
  variants: PurchaseVariant[];
}) {
  const { add, openCart } = useCart();
  const money = useMoney();
  const { toast } = useToast();
  const [variantId, setVariantId] = useState(variants[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (variants.length === 0) {
    return (
      <p className="text-sm text-muted">This product is currently unavailable.</p>
    );
  }

  const selected = variants.find((v) => v.id === variantId) ?? variants[0];
  const outOfStock = selected.available !== null && selected.available <= 0;
  const maxQty = selected.available ?? undefined;

  return (
    <div className="space-y-4">
      <p className="text-2xl font-semibold text-foreground">
        {money(selected.price)}
      </p>

      {variants.length > 1 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Options</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const vOut = v.available !== null && v.available <= 0;
              const active = v.id === selected.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={vOut}
                  onClick={() => setVariantId(v.id)}
                  className={cn(
                    'rounded-md border px-3 py-1.5 text-sm transition',
                    active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-input text-foreground hover:bg-surface-muted',
                    vOut && 'cursor-not-allowed text-muted line-through opacity-50',
                  )}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {outOfStock ? (
        <Button type="button" disabled className="w-full sm:w-auto">
          Out of stock
        </Button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper value={qty} onChange={setQty} max={maxQty} />
          <Button
            type="button"
            onClick={() => {
              const q = maxQty ? Math.min(qty, maxQty) : qty;
              add(selected.id, q);
              toast(`Added ${productName} to cart.`, 'success');
              setAdded(true);
              setTimeout(() => setAdded(false), 1500);
              openCart();
            }}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Added
              </>
            ) : (
              'Add to cart'
            )}
          </Button>
        </div>
      )}

      {selected.available !== null &&
        selected.available > 0 &&
        selected.available <= 5 && (
          <p className="text-xs text-warning">
            Only {selected.available} left in stock.
          </p>
        )}
    </div>
  );
}
