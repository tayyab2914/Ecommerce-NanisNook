import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BadgePercent, Pencil, Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/rbac';
import { hasAtLeast } from '@/lib/auth/roles';
import { getDiscounts } from '@/lib/data/discounts';
import {
  formatDiscountValue,
  discountTypeLabel,
  getDiscountStatus,
  type DiscountStatus,
} from '@/lib/validation/discount';
import { toNumber } from '@/lib/utils/money';
import { PageHeader } from '@/components/layout/page-header';
import { buttonClasses } from '@/components/ui/button';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { DiscountFilters } from '@/components/discounts/discount-filters';
import { DiscountActiveToggle } from '@/components/discounts/discount-active-toggle';
import { DeleteDiscountButton } from '@/components/discounts/delete-discount-button';

export const metadata: Metadata = { title: 'Discounts · Admin' };
export const dynamic = 'force-dynamic';

const statusTone: Record<DiscountStatus, BadgeTone> = {
  active: 'success',
  scheduled: 'warning',
  expired: 'danger',
  inactive: 'neutral',
};

const dateFmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export default async function DiscountsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  // Discounts are restricted to ADMIN+ (also hidden from STAFF in the nav).
  const admin = await requireAdmin();
  if (!hasAtLeast(admin.role, 'ADMIN')) redirect('/admin/dashboard');

  const sp = await searchParams;
  const { items, meta } = await getDiscounts({
    q: sp.q,
    status: sp.status,
    page: sp.page,
  });
  const now = new Date();

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    if (sp.q) u.set('q', sp.q);
    if (sp.status) u.set('status', sp.status);
    u.set('page', String(page));
    return `/admin/discounts?${u.toString()}`;
  };

  return (
    <div>
      <PageHeader
        title="Discounts"
        description="Create and manage coupon codes."
        action={
          <Link href="/admin/discounts/new" className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" />
            New discount
          </Link>
        }
      />

      <DiscountFilters />

      {items.length === 0 ? (
        <EmptyState
          icon={<BadgePercent className="h-8 w-8" />}
          title="No discounts found"
          description="Create your first coupon code to offer promotions."
          action={
            <Link href="/admin/discounts/new" className={buttonClasses('primary', 'sm')}>
              New discount
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <Table>
            <THead>
              <TR>
                <TH>Code</TH>
                <TH>Value</TH>
                <TH>Status</TH>
                <TH>Usage</TH>
                <TH>Expires</TH>
                <TH className="text-right">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((c) => {
                const status = getDiscountStatus(c, now);
                return (
                  <TR key={c.id}>
                    <TD>
                      <span className="font-mono font-medium text-foreground">
                        {c.code}
                      </span>
                      <span className="block text-xs text-muted">
                        {discountTypeLabel(c.type)}
                      </span>
                    </TD>
                    <TD className="font-medium">
                      {formatDiscountValue(c.type, toNumber(c.value))}
                    </TD>
                    <TD>
                      <Badge tone={statusTone[status]}>{status}</Badge>
                    </TD>
                    <TD className="text-muted">
                      {c.usedCount}
                      {c.usageLimit ? ` / ${c.usageLimit}` : ''}
                    </TD>
                    <TD className="text-muted">
                      {c.expiresAt ? dateFmt.format(c.expiresAt) : '—'}
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-2">
                        <DiscountActiveToggle id={c.id} isActive={c.isActive} />
                        <Link
                          href={`/admin/discounts/${c.id}/edit`}
                          className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
                          aria-label={`Edit ${c.code}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <DeleteDiscountButton id={c.id} code={c.code} />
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
