'use server';

import { after } from 'next/server';
import { z } from 'zod';
import { Prisma, type Coupon } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getCurrentCustomer } from '@/lib/auth/customer-session';
import { getCartLineData, type CartLine } from '@/lib/data/storefront';
import { getSettings } from '@/lib/data/settings';
import { formatMoney, toNumber } from '@/lib/utils/money';
import { sendOrderConfirmationEmail, sendNewOrderEmail } from '@/lib/email';
import {
  checkoutSchema,
  type CheckoutFormState,
} from '@/lib/validation/checkout';

function genOrderNumber(): string {
  return `ORD-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

interface ParsedCartItem {
  variantId: string;
  quantity: number;
}

function parseCart(raw: string): ParsedCartItem[] {
  try {
    const data: unknown = JSON.parse(raw || '[]');
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (i): i is ParsedCartItem =>
          !!i &&
          typeof i.variantId === 'string' &&
          Number.isInteger(i.quantity) &&
          i.quantity > 0,
      )
      .map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
  } catch {
    return [];
  }
}

export async function placeOrderAction(
  _prev: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };

  const parsed = checkoutSchema.safeParse({
    email: str('email'),
    firstName: str('firstName'),
    lastName: str('lastName'),
    phone: str('phone'),
    line1: str('line1'),
    line2: str('line2'),
    city: str('city'),
    state: str('state'),
    postalCode: str('postalCode'),
    country: str('country'),
    couponCode: str('couponCode'),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  const cartItems = parseCart(str('cart'));
  if (cartItems.length === 0) return { error: 'Your cart is empty.' };

  // Re-price + stock-check from the DB (never trust client prices).
  const lines = await getCartLineData(cartItems.map((i) => i.variantId));
  const lineMap = new Map(lines.map((l) => [l.variantId, l]));
  const orderLines: Array<CartLine & { quantity: number; lineTotal: number }> =
    [];
  for (const ci of cartItems) {
    const line = lineMap.get(ci.variantId);
    if (!line) {
      return {
        error: 'Some items are no longer available. Please review your cart.',
      };
    }
    if (line.available !== null && ci.quantity > line.available) {
      return { error: `Not enough stock for ${line.productName}.` };
    }
    orderLines.push({
      ...line,
      quantity: ci.quantity,
      lineTotal: line.unitPrice * ci.quantity,
    });
  }
  const subtotal = orderLines.reduce((s, l) => s + l.lineTotal, 0);

  // Optional coupon.
  let coupon: Coupon | null = null;
  let discountTotal = 0;
  if (d.couponCode) {
    coupon = await prisma.coupon.findUnique({
      where: { code: d.couponCode.toUpperCase() },
    });
    const now = new Date();
    const invalid =
      !coupon ||
      !coupon.isActive ||
      (coupon.startsAt && coupon.startsAt > now) ||
      (coupon.expiresAt && coupon.expiresAt < now) ||
      (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) ||
      (coupon.minOrderAmount !== null &&
        subtotal < toNumber(coupon.minOrderAmount));
    if (invalid || !coupon) {
      return { fieldErrors: { couponCode: ['This coupon code is not valid.'] } };
    }
    discountTotal =
      coupon.type === 'PERCENTAGE'
        ? (subtotal * toNumber(coupon.value)) / 100
        : Math.min(toNumber(coupon.value), subtotal);
  }
  const grandTotal = Math.max(0, subtotal - discountTotal);

  const settings = await getSettings();
  const currency = settings.currency;

  // Resolve customer: logged-in, else upsert a guest by email.
  const current = await getCurrentCustomer();
  let customerId: string;
  if (current) {
    customerId = current.id;
  } else {
    const guest = await prisma.customer.upsert({
      where: { email: d.email },
      update: {},
      create: {
        email: d.email,
        firstName: d.firstName,
        lastName: d.lastName,
        phone: d.phone || null,
        isGuest: true,
      },
    });
    customerId = guest.id;
  }

  const couponId = coupon?.id ?? null;
  const usageLimit = coupon?.usageLimit ?? null;

  let orderNumber = '';
  let orderId = '';
  let attempts = 0;
  while (true) {
    attempts += 1;
    orderNumber = genOrderNumber();
    try {
      await prisma.$transaction(async (tx) => {
        // Atomic stock decrement (conditional — wins the race or rolls back).
        for (const l of orderLines) {
          if (l.available === null) continue; // untracked = unlimited
          const res = await tx.inventory.updateMany({
            where: {
              variantId: l.variantId,
              trackInventory: true,
              quantity: { gte: l.quantity },
            },
            data: { quantity: { decrement: l.quantity } },
          });
          if (res.count !== 1) throw new Error('OUT_OF_STOCK');
        }

        // Guarded coupon redemption.
        if (couponId) {
          const where: Prisma.CouponWhereInput = { id: couponId };
          if (usageLimit !== null) where.usedCount = { lt: usageLimit };
          const res = await tx.coupon.updateMany({
            where,
            data: { usedCount: { increment: 1 } },
          });
          if (res.count !== 1) throw new Error('COUPON_LIMIT');
        }

        const address = await tx.address.create({
          data: {
            customerId,
            type: 'SHIPPING',
            line1: d.line1,
            line2: d.line2 || null,
            city: d.city,
            state: d.state || null,
            postalCode: d.postalCode,
            country: d.country,
          },
        });

        const created = await tx.order.create({
          select: { id: true },
          data: {
            orderNumber,
            customerId,
            status: 'PENDING',
            subtotal,
            discountTotal,
            shippingTotal: 0,
            taxTotal: 0,
            grandTotal,
            currency,
            couponId,
            shippingAddressId: address.id,
            billingAddressId: address.id,
            items: {
              create: orderLines.map((l) => ({
                variantId: l.variantId,
                productName: l.productName,
                variantName: l.variantName,
                sku: l.sku,
                unitPrice: l.unitPrice,
                quantity: l.quantity,
                lineTotal: l.lineTotal,
              })),
            },
            payments: {
              create: { amount: grandTotal, status: 'PENDING', provider: 'cod' },
            },
          },
        });
        orderId = created.id;
      });
      break; // success
    } catch (e) {
      if (e instanceof Error && e.message === 'OUT_OF_STOCK') {
        return {
          error: 'Some items just went out of stock. Please review your cart.',
        };
      }
      if (e instanceof Error && e.message === 'COUPON_LIMIT') {
        return {
          fieldErrors: { couponCode: ['This coupon has reached its limit.'] },
        };
      }
      // Order number collision — regenerate and retry a couple of times.
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002' &&
        attempts < 3
      ) {
        continue;
      }
      return { error: 'Could not place your order. Please try again.' };
    }
  }

  // Fire-and-forget emails: `after` runs the callback once the response has
  // been sent, so a slow/down SMTP host never delays checkout. Best-effort —
  // never affects the order result.
  after(async () => {
    try {
      const emailLines = orderLines.map((l) => ({
        name: l.productName + (l.variantName ? ' (' + l.variantName + ')' : ''),
        quantity: l.quantity,
        lineTotal: formatMoney(l.lineTotal, currency),
      }));
      const total = formatMoney(grandTotal, currency);

      const mailTasks: Array<Promise<unknown>> = [
        sendOrderConfirmationEmail(d.email, { orderNumber, lines: emailLines, total }),
      ];
      // Notify the store's admin recipients of the new order.
      if (settings.adminEmails.length > 0) {
        mailTasks.push(
          sendNewOrderEmail(settings.adminEmails, {
            orderId,
            orderNumber,
            customerName: `${d.firstName} ${d.lastName}`.trim(),
            customerEmail: d.email,
            phone: d.phone || null,
            lines: emailLines,
            total,
          }),
        );
      }
      await Promise.allSettled(mailTasks);
    } catch {
      // ignore mail failures
    }
  });

  return { orderNumber };
}
