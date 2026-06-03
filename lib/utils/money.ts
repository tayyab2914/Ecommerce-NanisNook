import type { Prisma } from '@prisma/client';

type DecimalLike = Prisma.Decimal | number | string | null | undefined;

/** Convert a Prisma Decimal / number / string to a plain number (safe for display). */
export function toNumber(value: DecimalLike): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value);
  return value.toNumber();
}

/** Format a money value for display, e.g. formatMoney(19.9) -> "$19.90". */
export function formatMoney(value: DecimalLike, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(toNumber(value));
}

/** Formatted compare-at price, but only when it's a real discount (> base). */
export function formatCompareAt(
  compareAt: DecimalLike,
  base: DecimalLike,
): string | null {
  return toNumber(compareAt) > toNumber(base) ? formatMoney(compareAt) : null;
}
