'use server';

import { getCartLineData, type CartLine } from '@/lib/data/storefront';

/** Re-price + stock-check cart lines from the DB (never trust client prices). */
export async function repriceCart(variantIds: string[]): Promise<CartLine[]> {
  return getCartLineData(variantIds);
}
