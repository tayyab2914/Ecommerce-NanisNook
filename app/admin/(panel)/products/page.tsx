import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Package, Pencil } from 'lucide-react';
import type { ProductStatus } from '@prisma/client';
import { getProducts, getCategoryOptions } from '@/lib/data/products';
import { getSettings } from '@/lib/data/settings';
import { PageHeader } from '@/components/layout/page-header';
import { buttonClasses } from '@/components/ui/button';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { formatMoney } from '@/lib/utils/money';
import { statusLabel } from '@/lib/validation/product';
import { ProductFilters } from '@/components/products/product-filters';
import { DeleteProductButton } from '@/components/products/delete-product-button';

export const metadata: Metadata = { title: 'Products · Admin' };
export const dynamic = 'force-dynamic';

const statusTone: Record<ProductStatus, BadgeTone> = {
  DRAFT: 'neutral',
  ACTIVE: 'success',
  ARCHIVED: 'warning',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const [{ items, meta }, categories, settings] = await Promise.all([
    getProducts({
      q: sp.q,
      status: sp.status as ProductStatus | undefined,
      categoryId: sp.categoryId,
      page: sp.page,
    }),
    getCategoryOptions(),
    getSettings(),
  ]);

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    if (sp.q) u.set('q', sp.q);
    if (sp.status) u.set('status', sp.status);
    if (sp.categoryId) u.set('categoryId', sp.categoryId);
    u.set('page', String(page));
    return `/admin/products?${u.toString()}`;
  };

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your product catalog."
        action={
          <Link href="/admin/products/new" className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" />
            New product
          </Link>
        }
      />

      <ProductFilters categories={categories} />

      {items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="No products found"
          description="Create your first product to get started."
          action={
            <Link href="/admin/products/new" className={buttonClasses('primary', 'sm')}>
              New product
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <Table>
            <THead>
              <TR>
                <TH>Product</TH>
                <TH>Status</TH>
                <TH>Category</TH>
                <TH>Price</TH>
                <TH className="text-right">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((p) => {
                const img = p.images[0];
                return (
                  <TR key={p.id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
                          {img ? (
                            <Image
                              src={img.url}
                              alt=""
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <Package className="absolute inset-0 m-auto h-4 w-4 text-muted" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted">
                            {p._count.variants} variant
                            {p._count.variants === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>
                    </TD>
                    <TD>
                      <Badge tone={statusTone[p.status]}>
                        {statusLabel(p.status)}
                      </Badge>
                    </TD>
                    <TD className="text-muted">{p.category?.name ?? '—'}</TD>
                    <TD className="font-medium">
                      {formatMoney(p.basePrice, settings.currency)}
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <DeleteProductButton id={p.id} name={p.name} />
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
          <Pagination meta={meta} buildHref={buildHref} />
        </div>
      )}
    </div>
  );
}
