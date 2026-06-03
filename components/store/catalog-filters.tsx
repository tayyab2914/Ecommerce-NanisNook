'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input, Select, Checkbox } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A–Z' },
];

export function CatalogFilters({
  categories,
  showCategory = true,
}: {
  categories: { slug: string; name: string }[];
  showCategory?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [q, setQ] = useState(params.get('q') ?? '');
  const [minP, setMinP] = useState(params.get('minPrice') ?? '');
  const [maxP, setMaxP] = useState(params.get('maxPrice') ?? '');
  const [drawer, setDrawer] = useState(false);

  function pushParams(updates: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    sp.delete('page');
    router.replace(`${pathname}?${sp.toString()}`);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') ?? '') !== q) pushParams({ q });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const controls = (
    <>
      <Select
        defaultValue={params.get('sort') ?? 'newest'}
        onChange={(e) => pushParams({ sort: e.target.value })}
        className="sm:w-52"
        aria-label="Sort"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            Sort: {o.label}
          </option>
        ))}
      </Select>

      {showCategory && (
        <Select
          defaultValue={params.get('category') ?? ''}
          onChange={(e) => pushParams({ category: e.target.value })}
          className="sm:w-48"
          aria-label="Category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
      )}

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          pushParams({ minPrice: minP, maxPrice: maxP });
        }}
      >
        <Input
          type="number"
          min="0"
          value={minP}
          onChange={(e) => setMinP(e.target.value)}
          placeholder="Min"
          className="w-24"
          aria-label="Minimum price"
        />
        <span className="text-muted">–</span>
        <Input
          type="number"
          min="0"
          value={maxP}
          onChange={(e) => setMaxP(e.target.value)}
          placeholder="Max"
          className="w-24"
          aria-label="Maximum price"
        />
        <Button type="submit" variant="outline" size="sm">
          Apply
        </Button>
      </form>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox
          checked={params.get('inStock') === '1'}
          onChange={(e) => pushParams({ inStock: e.target.checked ? '1' : '' })}
        />
        In stock only
      </label>
    </>
  );

  return (
    <div className="mb-6 space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products..."
            className="pl-9"
          />
        </div>
        <button
          type="button"
          onClick={() => setDrawer(true)}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-surface-muted sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </button>
      </div>

      {/* Desktop: inline controls */}
      <div className="hidden flex-wrap items-center gap-3 sm:flex">{controls}</div>

      {/* Mobile: filter drawer */}
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        side="right"
        label="Filters"
        className="max-w-[20rem] bg-surface"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <span className="text-lg font-semibold text-foreground">Filters</span>
          <button
            type="button"
            onClick={() => setDrawer(false)}
            aria-label="Close filters"
            className="rounded-md p-2 hover:bg-surface-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {controls}
        </div>
        <div className="border-t border-border p-4">
          <Button className="w-full" onClick={() => setDrawer(false)}>
            Done
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
