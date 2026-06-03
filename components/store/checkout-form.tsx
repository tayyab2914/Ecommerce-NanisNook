'use client';

import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './cart-provider';
import { useMoney } from './settings-provider';
import { repriceCart } from '@/app/(store)/cart/actions';
import { placeOrderAction } from '@/app/(store)/checkout/actions';
import type { CheckoutFormState } from '@/lib/validation/checkout';
import type { CartLine } from '@/lib/data/storefront';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Spinner } from '@/components/ui/spinner';

const initialState: CheckoutFormState = {};

interface CheckoutFormProps {
  defaultEmail: string;
  defaultFirstName: string;
  defaultLastName: string;
  defaultPhone: string;
}

export function CheckoutForm({
  defaultEmail,
  defaultFirstName,
  defaultLastName,
  defaultPhone,
}: CheckoutFormProps) {
  const { items, hydrated, clear } = useCart();
  const money = useMoney();
  const [state, formAction, pending] = useActionState(
    placeOrderAction,
    initialState,
  );
  const [lines, setLines] = useState<CartLine[] | null>(null);
  const router = useRouter();

  const variantKey = items
    .map((i) => i.variantId)
    .sort()
    .join(',');

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    let active = true;
    repriceCart(items.map((i) => i.variantId))
      .then((r) => {
        if (active) setLines(r);
      })
      .catch(() => {
        if (active) setLines([]);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variantKey, hydrated]);

  // On success, clear the cart then go to the confirmation page.
  useEffect(() => {
    if (state.orderNumber) {
      clear();
      router.push(`/order/${state.orderNumber}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.orderNumber]);

  if (!hydrated) {
    return (
      <div className="py-10">
        <Spinner className="h-6 w-6 text-muted" />
      </div>
    );
  }

  if (items.length === 0 && !state.orderNumber) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add items to your cart before checking out."
        action={
          <Link href="/products" className={buttonClasses('primary', 'sm')}>
            Shop products
          </Link>
        }
      />
    );
  }

  if (lines === null) {
    return (
      <div className="py-10">
        <Spinner className="h-6 w-6 text-muted" />
      </div>
    );
  }

  const rows = items.map((item) => ({
    item,
    line: lines.find((l) => l.variantId === item.variantId) ?? null,
  }));
  const subtotal = rows.reduce(
    (s, r) => (r.line ? s + r.line.unitPrice * r.item.quantity : s),
    0,
  );
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-3">
      <input type="hidden" name="cart" value={JSON.stringify(items)} />

      <div className="space-y-6 lg:col-span-2">
        {state.error && (
          <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {state.error}
          </p>
        )}

        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground">Contact</h2>
            <FormField label="Email" htmlFor="email" required error={fe.email}>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={defaultEmail}
                required
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="First name"
                htmlFor="firstName"
                required
                error={fe.firstName}
              >
                <Input
                  id="firstName"
                  name="firstName"
                  defaultValue={defaultFirstName}
                  required
                />
              </FormField>
              <FormField
                label="Last name"
                htmlFor="lastName"
                required
                error={fe.lastName}
              >
                <Input
                  id="lastName"
                  name="lastName"
                  defaultValue={defaultLastName}
                  required
                />
              </FormField>
            </div>
            <FormField label="Phone" htmlFor="phone" error={fe.phone}>
              <Input id="phone" name="phone" defaultValue={defaultPhone} />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground">
              Shipping address
            </h2>
            <FormField label="Address" htmlFor="line1" required error={fe.line1}>
              <Input id="line1" name="line1" required />
            </FormField>
            <FormField label="Apartment, suite, etc." htmlFor="line2" error={fe.line2}>
              <Input id="line2" name="line2" />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="City" htmlFor="city" required error={fe.city}>
                <Input id="city" name="city" required />
              </FormField>
              <FormField label="State / Province" htmlFor="state" error={fe.state}>
                <Input id="state" name="state" />
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Postal code"
                htmlFor="postalCode"
                required
                error={fe.postalCode}
              >
                <Input id="postalCode" name="postalCode" required />
              </FormField>
              <FormField
                label="Country"
                htmlFor="country"
                required
                error={fe.country}
              >
                <Input id="country" name="country" required />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <FormField
              label="Coupon code"
              htmlFor="couponCode"
              hint="Optional."
              error={fe.couponCode}
            >
              <Input id="couponCode" name="couponCode" className="uppercase" />
            </FormField>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground">Your order</h2>
            <div className="space-y-2 text-sm">
              {rows.map(({ item, line }) => (
                <div key={item.variantId} className="flex justify-between gap-2">
                  <span className="min-w-0 truncate text-muted">
                    {line ? line.productName : 'Unavailable item'} × {item.quantity}
                  </span>
                  <span className="shrink-0 text-foreground">
                    {line ? money(line.unitPrice * item.quantity) : '—'}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-border pt-3 font-semibold text-foreground">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <Button type="submit" loading={pending} className="w-full">
              Place order (Cash on Delivery)
            </Button>
            <p className="text-xs text-muted">
              Pay with cash when your order is delivered. Any coupon discount is
              applied after you place the order.
            </p>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
