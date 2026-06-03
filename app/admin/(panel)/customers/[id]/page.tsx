import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Mail, Phone, MapPin, ShoppingCart } from 'lucide-react';
import { getCustomerById } from '@/lib/data/customers';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { formatMoney } from '@/lib/utils/money';
import { orderStatusTone, orderStatusLabel } from '@/lib/utils/order-status';

export const metadata: Metadata = { title: 'Customer · Admin' };
export const dynamic = 'force-dynamic';

const dateFmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerById(id);
  if (!customer) notFound();

  const fullName = `${customer.firstName} ${customer.lastName}`;

  return (
    <div>
      <PageHeader
        title={fullName}
        description={
          customer.isGuest ? 'Guest customer' : 'Registered customer'
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-foreground">
              <Mail className="h-4 w-4 shrink-0 text-muted" />
              <span className="break-all">{customer.email}</span>
            </div>
            <div className="flex items-center gap-2 text-foreground">
              <Phone className="h-4 w-4 shrink-0 text-muted" />
              <span>{customer.phone ?? '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={customer.isGuest ? 'neutral' : 'primary'}>
                {customer.isGuest ? 'Guest' : 'Registered'}
              </Badge>
            </div>
            <p className="text-muted">
              Joined {dateFmt.format(customer.createdAt)}
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Addresses</CardTitle>
          </CardHeader>
          <CardContent>
            {customer.addresses.length === 0 ? (
              <p className="text-sm text-muted">No saved addresses.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {customer.addresses.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-lg border border-border p-4 text-sm"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <MapPin className="h-4 w-4 text-muted" />
                        {a.type === 'SHIPPING' ? 'Shipping' : 'Billing'}
                      </span>
                      {a.isDefault && <Badge tone="success">Default</Badge>}
                    </div>
                    <div className="space-y-0.5 text-muted">
                      <p>{a.line1}</p>
                      {a.line2 && <p>{a.line2}</p>}
                      <p>
                        {a.city}
                        {a.state ? `, ${a.state}` : ''} {a.postalCode}
                      </p>
                      <p>{a.country}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-foreground">Orders</h2>
        {customer.orders.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-8 w-8" />}
            title="No orders yet"
            description="This customer has not placed any orders."
          />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Order #</TH>
                <TH>Date</TH>
                <TH>Status</TH>
                <TH>Total</TH>
              </TR>
            </THead>
            <TBody>
              {customer.orders.map((o) => (
                <TR key={o.id}>
                  <TD>
                    <Link
                      href={`/admin/orders/${o.id}`}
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
                  <TD className="font-medium">
                    {formatMoney(o.grandTotal, o.currency)}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>
    </div>
  );
}
