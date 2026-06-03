import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import type { OrderStatus } from '@prisma/client';
import { getAdminOrders } from '@/lib/data/orders';
import { PageHeader } from '@/components/layout/page-header';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { formatMoney } from '@/lib/utils/money';
import { orderStatusTone, orderStatusLabel } from '@/lib/utils/order-status';
import { OrderFilters } from '@/components/orders/order-filters';

export const metadata: Metadata = { title: 'Orders · Admin' };
export const dynamic = 'force-dynamic';

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { items, meta } = await getAdminOrders({
    q: sp.q,
    status: sp.status as OrderStatus | undefined,
    page: sp.page,
  });

  const buildHref = (page: number) => {
    const u = new URLSearchParams();
    if (sp.q) u.set('q', sp.q);
    if (sp.status) u.set('status', sp.status);
    u.set('page', String(page));
    return `/admin/orders?${u.toString()}`;
  };

  return (
    <div>
      <PageHeader title="Orders" description="View and fulfill customer orders." />

      <OrderFilters />

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8" />}
          title="No orders found"
          description="Orders placed by customers will appear here."
        />
      ) : (
        <div className="space-y-4">
          <Table>
            <THead>
              <TR>
                <TH>Order #</TH>
                <TH>Customer</TH>
                <TH>Date</TH>
                <TH>Status</TH>
                <TH className="text-right">Items</TH>
                <TH className="text-right">Total</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((o) => (
                <TR key={o.id}>
                  <TD>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {o.orderNumber}
                    </Link>
                  </TD>
                  <TD>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {o.customer.firstName} {o.customer.lastName}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {o.customer.email}
                      </p>
                    </div>
                  </TD>
                  <TD className="whitespace-nowrap text-muted">
                    {o.createdAt.toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </TD>
                  <TD>
                    <Badge tone={orderStatusTone[o.status]}>
                      {orderStatusLabel(o.status)}
                    </Badge>
                  </TD>
                  <TD className="text-right text-muted">{o._count.items}</TD>
                  <TD className="text-right font-medium">
                    {formatMoney(o.grandTotal, o.currency)}
                  </TD>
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
