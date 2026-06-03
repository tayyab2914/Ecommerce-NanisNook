import type { Metadata } from 'next';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { getCustomers } from '@/lib/data/customers';
import { getSettings } from '@/lib/data/settings';
import { PageHeader } from '@/components/layout/page-header';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { formatMoney } from '@/lib/utils/money';
import { CustomerFilters } from '@/components/customers/customer-filters';

export const metadata: Metadata = { title: 'Customers · Admin' };
export const dynamic = 'force-dynamic';

const dateFmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const [{ items, meta }, settings] = await Promise.all([
    getCustomers({ q: sp.q, page: sp.page }),
    getSettings(),
  ]);

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    if (sp.q) u.set('q', sp.q);
    u.set('page', String(page));
    return `/admin/customers?${u.toString()}`;
  };

  return (
    <div>
      <PageHeader title="Customers" description="Manage your customer base." />

      <CustomerFilters />

      {items.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title="No customers found"
          description="Customers appear here once they place an order or register."
        />
      ) : (
        <div className="space-y-4">
          <Table>
            <THead>
              <TR>
                <TH>Name</TH>
                <TH>Email</TH>
                <TH>Type</TH>
                <TH>Orders</TH>
                <TH>Total spent</TH>
                <TH>Joined</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((c) => (
                <TR key={c.id}>
                  <TD>
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {c.firstName} {c.lastName}
                    </Link>
                  </TD>
                  <TD className="text-muted">{c.email}</TD>
                  <TD>
                    <Badge tone={c.isGuest ? 'neutral' : 'primary'}>
                      {c.isGuest ? 'Guest' : 'Registered'}
                    </Badge>
                  </TD>
                  <TD>{c.orderCount}</TD>
                  <TD className="font-medium">
                    {formatMoney(c.totalSpent, settings.currency)}
                  </TD>
                  <TD className="text-muted">{dateFmt.format(c.createdAt)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <Pagination meta={meta} buildHref={buildHref} />
        </div>
      )}
    </div>
  );
}
