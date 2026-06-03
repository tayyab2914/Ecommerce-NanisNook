import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdminOrderById } from '@/lib/data/orders';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { formatMoney } from '@/lib/utils/money';
import { orderStatusTone, orderStatusLabel } from '@/lib/utils/order-status';
import { OrderStatusForm } from '@/components/orders/order-status-form';
import type { PaymentStatus } from '@prisma/client';

export const metadata: Metadata = { title: 'Order · Admin' };
export const dynamic = 'force-dynamic';

const paymentStatusTone: Record<PaymentStatus, BadgeTone> = {
  PENDING: 'warning',
  COMPLETED: 'success',
  FAILED: 'danger',
  REFUNDED: 'danger',
};

function paymentStatusLabel(status: PaymentStatus): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getAdminOrderById(id);
  if (!order) notFound();

  const ship = order.shippingAddress;
  const currency = order.currency;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNumber}`}
        description={order.createdAt.toLocaleString('en-US')}
        action={
          <Badge tone={orderStatusTone[order.status]}>
            {orderStatusLabel(order.status)}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <THead>
                  <TR>
                    <TH>Product</TH>
                    <TH>SKU</TH>
                    <TH className="text-right">Unit price</TH>
                    <TH className="text-right">Qty</TH>
                    <TH className="text-right">Line total</TH>
                  </TR>
                </THead>
                <TBody>
                  {order.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <p className="font-medium text-foreground">
                          {item.productName}
                        </p>
                        {item.variantName && (
                          <p className="text-xs text-muted">
                            {item.variantName}
                          </p>
                        )}
                      </TD>
                      <TD className="text-muted">{item.sku ?? '—'}</TD>
                      <TD className="text-right">
                        {formatMoney(item.unitPrice, currency)}
                      </TD>
                      <TD className="text-right text-muted">{item.quantity}</TD>
                      <TD className="text-right font-medium">
                        {formatMoney(item.lineTotal, currency)}
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Totals</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd>{formatMoney(order.subtotal, currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Discount</dt>
                  <dd>-{formatMoney(order.discountTotal, currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Shipping</dt>
                  <dd>{formatMoney(order.shippingTotal, currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Tax</dt>
                  <dd>{formatMoney(order.taxTotal, currency)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-foreground">
                  <dt>Total</dt>
                  <dd>{formatMoney(order.grandTotal, currency)}</dd>
                </div>
              </dl>
              {order.coupon && (
                <p className="mt-3 text-xs text-muted">
                  Coupon applied: {order.coupon.code}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
            </CardHeader>
            <CardContent>
              {order.payments.length === 0 ? (
                <p className="text-sm text-muted">
                  No payment records for this order.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {order.payments.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between"
                    >
                      <span className="text-muted">
                        {p.provider ?? 'Payment'}
                        {p.providerRef ? ` · ${p.providerRef}` : ''}
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="font-medium text-foreground">
                          {formatMoney(p.amount, currency)}
                        </span>
                        <Badge tone={paymentStatusTone[p.status]}>
                          {paymentStatusLabel(p.status)}
                        </Badge>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium text-foreground">
                {order.customer.firstName} {order.customer.lastName}
              </p>
              <p className="text-muted">{order.customer.email}</p>
              {order.customer.phone && (
                <p className="text-muted">{order.customer.phone}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              {ship ? (
                <address className="not-italic text-muted">
                  <p>{ship.line1}</p>
                  {ship.line2 && <p>{ship.line2}</p>}
                  <p>
                    {ship.city}
                    {ship.state ? `, ${ship.state}` : ''} {ship.postalCode}
                  </p>
                  <p>{ship.country}</p>
                </address>
              ) : (
                <p className="text-muted">No shipping address on file.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fulfillment</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusForm
                orderId={order.id}
                status={order.status}
                carrier={order.carrier ?? ''}
                trackingNumber={order.trackingNumber ?? ''}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
