import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';

export interface StoreSettings {
  storeName: string;
  currency: string;
  adminEmails: string[];
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Nani's Nook",
  currency: 'PKR',
  adminEmails: [],
};

// Settings are read on every storefront page (for the active currency), change
// rarely, and are plain data — cached across requests and busted by
// `revalidateTag('settings', 'max')` in the settings admin action.
const loadSettings = unstable_cache(
  async (): Promise<StoreSettings> => {
    const row = await prisma.settings.findUnique({
      where: { id: 'singleton' },
    });
    if (!row) return DEFAULT_SETTINGS;
    return {
      storeName: row.storeName,
      currency: row.currency,
      adminEmails: row.adminEmails,
    };
  },
  ['store-settings'],
  { tags: ['settings'], revalidate: 300 },
);

export const getSettings = cache(() => loadSettings());
