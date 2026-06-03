import type { Metadata } from 'next';
import { Boxes, AlertTriangle, PackageX } from 'lucide-react';
import { getInventoryItems, getInventoryStats } from '@/lib/data/inventory';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { InventoryFilters } from '@/components/inventory/inventory-filters';
import { InventoryRow } from '@/components/inventory/inventory-row';

export const metadata: Metadata = { title: 'Inventory · Admin' };
export const dynamic = 'force-dynamic';

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const lowStockOnly = sp.low === '1';

  const [{ items, meta }, stats] = await Promise.all([
    getInventoryItems({ q: sp.q, lowStockOnly, page: sp.page }),
    getInventoryStats(),
  ]);

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    if (sp.q) u.set('q', sp.q);
    if (sp.low) u.set('low', sp.low);
    u.set('page', String(page));
    return `/admin/inventory?${u.toString()}`;
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Track and adjust stock levels across product variants."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Low stock</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {stats.lowStock}
              </p>
            </div>
            <AlertTriangle className="h-7 w-7 text-warning" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Out of stock</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {stats.outOfStock}
              </p>
            </div>
            <PackageX className="h-7 w-7 text-danger" />
          </CardContent>
        </Card>
      </div>

      <InventoryFilters />

      {items.length === 0 ? (
        <EmptyState
          icon={<Boxes className="h-8 w-8" />}
          title="No stock records found"
          description="Create products to start tracking inventory."
        />
      ) : (
        <div className="space-y-4">
          <Table>
            <THead>
              <TR>
                <TH>Product</TH>
                <TH>Status</TH>
                <TH>Quantity</TH>
                <TH>Low-stock at</TH>
                <TH>Track</TH>
                <TH className="text-right">Save</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((item) => (
                <InventoryRow key={item.variantId} item={item} />
              ))}
            </TBody>
          </Table>
          <Pagination meta={meta} buildHref={buildHref} />
        </div>
      )}
    </div>
  );
}
