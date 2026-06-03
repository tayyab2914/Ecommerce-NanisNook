import Link from 'next/link';
import { Package } from 'lucide-react';
import { requireCustomer } from '@/lib/auth/customer-session';
import { getCustomerOrders } from '@/lib/data/storefront';
import { formatMoney } from '@/lib/utils/money';
import { orderStatusTone, orderStatusLabel } from '@/lib/utils/order-status';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

const dateFmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export default async function CustomerOrdersPage() {
  const customer = await requireCustomer();
  const orders = await getCustomerOrders(customer.id);

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<Package className="h-8 w-8" />}
        title="No orders yet"
        description="When you place an order it will appear here."
      />
    );
  }

  return (
    <Table>
      <THead>
        <TR>
          <TH>Order</TH>
          <TH>Date</TH>
          <TH>Status</TH>
          <TH>Items</TH>
          <TH className="text-right">Total</TH>
        </TR>
      </THead>
      <TBody>
        {orders.map((o) => (
          <TR key={o.id}>
            <TD>
              <Link
                href={`/account/orders/${o.orderNumber}`}
                className="font-medium text-foreground hover:underline"
              >
                {o.orderNumber}
              </Link>
            </TD>
            <TD className="text-muted">{dateFmt.format(o.createdAt)}</TD>
            <TD>
              <Badge tone={orderStatusTone[o.status]}>
                {orderStatusLabel(o.status)}
              </Badge>
            </TD>
            <TD className="text-muted">
              {o.items.reduce((s, i) => s + i.quantity, 0)}
            </TD>
            <TD className="text-right font-medium">
              {formatMoney(o.grandTotal, o.currency)}
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
