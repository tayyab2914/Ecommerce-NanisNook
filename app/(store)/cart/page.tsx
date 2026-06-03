'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, Trash2 } from 'lucide-react';
import { useCart } from '@/components/store/cart-provider';
import { useMoney } from '@/components/store/settings-provider';
import { repriceCart } from './actions';
import type { CartLine } from '@/lib/data/storefront';
import { buttonClasses } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { QuantityStepper } from '@/components/store/quantity-stepper';

export default function CartPage() {
  const { items, hydrated, setQty, remove } = useCart();
  const money = useMoney();
  const [lines, setLines] = useState<CartLine[] | null>(null);

  const variantKey = items
    .map((i) => i.variantId)
    .sort()
    .join(',');

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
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
  }, [variantKey, hydrated]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Spinner className="h-6 w-6 text-muted" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-semibold text-foreground">Cart</h1>
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="Your cart is empty"
          description="Browse products and add items to your cart."
          action={
            <Link href="/products" className={buttonClasses('primary', 'sm')}>
              Shop products
            </Link>
          }
        />
      </div>
    );
  }

  if (lines === null) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Spinner className="h-6 w-6 text-muted" />
      </div>
    );
  }

  const rows = items.map((item) => ({
    item,
    line: lines.find((l) => l.variantId === item.variantId) ?? null,
  }));
  const subtotal = rows.reduce(
    (sum, r) => (r.line ? sum + r.line.unitPrice * r.item.quantity : sum),
    0,
  );
  const hasIssues = rows.some(
    (r) =>
      !r.line ||
      (r.line.available !== null && r.item.quantity > r.line.available),
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold text-foreground">Cart</h1>

      <div className="space-y-3">
        {rows.map(({ item, line }) => (
          <div
            key={item.variantId}
            className="flex items-center gap-4 rounded-lg border border-border bg-card p-3"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
              {line?.imageUrl ? (
                <Image
                  src={line.imageUrl}
                  alt=""
                  fill
                  sizes="64px"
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
                  className="truncate font-medium text-foreground hover:underline"
                >
                  {line.productName}
                </Link>
              ) : (
                <p className="font-medium text-danger">Item no longer available</p>
              )}
              {line && (
                <p className="text-sm text-muted">
                  {line.variantName} · {money(line.unitPrice)}
                </p>
              )}
              {line &&
                line.available !== null &&
                item.quantity > line.available && (
                  <p className="text-xs text-danger">
                    Only {line.available} in stock.
                  </p>
                )}
            </div>

            <QuantityStepper
              value={item.quantity}
              onChange={(n) => setQty(item.variantId, n)}
              max={line?.available ?? undefined}
            />

            <div className="w-20 text-right text-sm font-medium text-foreground">
              {line ? money(line.unitPrice * item.quantity) : '—'}
            </div>

            <button
              type="button"
              onClick={() => remove(item.variantId)}
              className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-danger"
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-end gap-3 border-t border-border pt-6">
        <p className="text-lg font-semibold text-foreground">
          Subtotal: {money(subtotal)}
        </p>
        {hasIssues && (
          <p className="text-sm text-danger">
            Please fix the highlighted items before checking out.
          </p>
        )}
        <Link
          href="/checkout"
          className={buttonClasses('primary', 'lg')}
          aria-disabled={hasIssues}
          style={hasIssues ? { pointerEvents: 'none', opacity: 0.5 } : undefined}
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
