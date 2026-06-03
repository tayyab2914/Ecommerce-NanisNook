'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export interface ViewedItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
}

interface RecentlyViewedContextValue {
  items: ViewedItem[];
  hydrated: boolean;
  record: (item: ViewedItem) => void;
}

const RecentlyViewedContext =
  createContext<RecentlyViewedContextValue | null>(null);
const KEY = 'store_recently_viewed_v1';
const MAX = 8;

export function RecentlyViewedProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<ViewedItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(
            parsed.filter(
              (i): i is ViewedItem =>
                !!i && typeof i.productId === 'string',
            ),
          );
        }
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, hydrated]);

  const record = useCallback((item: ViewedItem) => {
    setItems((prev) =>
      [item, ...prev.filter((i) => i.productId !== item.productId)].slice(0, MAX),
    );
  }, []);

  return (
    <RecentlyViewedContext.Provider value={{ items, hydrated, record }}>
      {children}
    </RecentlyViewedContext.Provider>
  );
}

export function useRecentlyViewed(): RecentlyViewedContextValue {
  const ctx = useContext(RecentlyViewedContext);
  if (!ctx) {
    throw new Error(
      'useRecentlyViewed must be used within <RecentlyViewedProvider>.',
    );
  }
  return ctx;
}
