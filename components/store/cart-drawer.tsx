'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, Trash2, X } from 'lucide-react';
import { useCart } from './cart-provider';
import { useMoney } from './settings-provider';
import { QuantityStepper } from './quantity-stepper';
import { repriceCart } from '@/app/(store)/cart/actions';
import type { CartLine } from '@/lib/data/storefront';
import { buttonClasses } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Drawer } from '@/components/ui/drawer';

export function CartDrawer() {
  const { items, open, closeCart, setQty, remove, hydrated } = useCart();
  const money = useMoney();
  const [lines, setLines] = useState<CartLine[] | null>(null);

  const variantKey = items
    .map((i) => i.variantId)
    .sort()
    .join(',');

  // Reprice from the server whenever the drawer is open and the items change.
  useEffect(() => {
    if (!open || !hydrated || items.length === 0) return;
    let active = true;
    repriceCart(items.map((i) => i.variantId))
      .then((res) => {
        if (active) setLines(res);
      })
      .catch(() => {
        if (active) setLines([]);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, variantKey, hydrated]);

  const rows = items.map((item) => ({
    item,
    line: lines?.find((l) => l.variantId === item.variantId) ?? null,
  }));
  const subtotal = rows.reduce(
    (sum, r) => (r.line ? sum + r.line.unitPrice * r.item.quantity : sum),
    0,
  );

  return (
    <Drawer open={open} onClose={closeCart} side="right" label="Your cart">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <h2 className="text-lg font-semibold text-foreground">Your cart</h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-md p-2 text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <Package className="h-8 w-8 text-muted" />
              <p className="text-sm text-muted">Your cart is empty.</p>
              <Link
                href="/products"
                onClick={closeCart}
                className={buttonClasses('primary', 'sm')}
              >
                Shop products
              </Link>
            </div>
          ) : lines === null ? (
            <div className="flex justify-center py-8">
              <Spinner className="h-6 w-6 text-muted" />
            </div>
          ) : (
            <ul className="space-y-5">
              {rows.map(({ item, line }) => (
                <li key={item.variantId} className="flex gap-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
                    {line?.imageUrl ? (
                      <Image
                        src={line.imageUrl}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <Package className="absolute inset-0 m-auto h-5 w-5 text-muted" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    {line ? (
                      <Link
                        href={`/product/${line.slug}`}
                        onClick={closeCart}
                        className="block truncate text-sm font-medium text-foreground hover:underline"
                      >
                        {line.productName}
                      </Link>
                    ) : (
                      <p className="text-sm font-medium text-danger">
                        No longer available
                      </p>
                    )}

                    {line && (
                      <>
                        <p className="mt-0.5 text-xs text-muted">
                          {line.variantName}
                        </p>
                        <p className="mt-1 text-sm">
                          {line.compareAtPrice &&
                            line.compareAtPrice > line.unitPrice && (
                              <span className="mr-2 text-muted line-through">
                                {money(line.compareAtPrice)}
                              </span>
                            )}
                          <span className="font-medium text-foreground">
                            {money(line.unitPrice)}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          Product ID: {line.sku}
                        </p>
                        {line.available !== null &&
                          item.quantity > line.available && (
                            <p className="mt-1 text-xs text-danger">
                              Only {line.available} in stock.
                            </p>
                          )}
                      </>
                    )}

                    <div className="mt-2 flex items-center justify-between">
                      <QuantityStepper
                        value={item.quantity}
                        onChange={(n) => setQty(item.variantId, n)}
                        max={line?.available ?? undefined}
                      />
                      <button
                        type="button"
                        onClick={() => remove(item.variantId)}
                        aria-label="Remove item"
                        className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="shrink-0 space-y-3 border-t border-border p-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-foreground">
                Subtotal
              </span>
              <span className="text-base font-semibold text-foreground">
                {money(subtotal)}
              </span>
            </div>
            <p className="text-xs text-muted">
              Taxes included and shipping calculated at checkout.
            </p>
            <Link
              href="/cart"
              onClick={closeCart}
              className={`${buttonClasses('outline')} w-full`}
            >
              View cart
            </Link>
            <Link
              href="/checkout"
              onClick={closeCart}
              className={`${buttonClasses('primary')} w-full`}
            >
              Checkout
            </Link>
          </div>
        )}
    </Drawer>
  );
}
