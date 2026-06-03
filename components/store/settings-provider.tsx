'use client';

import { createContext, useContext } from 'react';
import { formatMoney } from '@/lib/utils/money';

const CurrencyContext = createContext<string>('USD');

/** Seeds the active store currency for client components below the storefront. */
export function StoreSettingsProvider({
  currency,
  children,
}: {
  currency: string;
  children: React.ReactNode;
}) {
  return (
    <CurrencyContext.Provider value={currency}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): string {
  return useContext(CurrencyContext);
}

/** Returns a money formatter bound to the active store currency. */
export function useMoney(): (value: Parameters<typeof formatMoney>[0]) => string {
  const currency = useCurrency();
  return (value) => formatMoney(value, currency);
}
