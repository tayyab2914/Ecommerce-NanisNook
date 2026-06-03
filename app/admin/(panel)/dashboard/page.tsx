import type { Metadata } from 'next';
import Link from 'next/link';
import { Package, ShoppingCart, Users, DollarSign } from 'lucide-react';
import { getAnalytics } from '@/lib/data/analytics';
import { getSettings } from '@/lib/data/settings';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SalesChart } from '@/components/admin/sales-chart';
import { formatMoney } from '@/lib/utils/money';
import { orderStatusTone, orderStatusLabel } from '@/lib/utils/order-status';

export const metadata: Metadata = { title: 'Dashboard · Admin' };
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [{ totals, dailyRevenue, topProducts, recentOrders }, settings] =
    await Promise.all([getAnalytics(), getSettings()]);
  const cur = settings.currency;

  const cards = [
    { label: 'Products', value: String(totals.products), icon: Package },
    { label: 'Orders', value: String(totals.orders), icon: ShoppingCart },
    { label: 'Customers', value: String(totals.customers), icon: Users },
    {
      label: 'Revenue',
      value: formatMoney(totals.revenue, cur),
      icon: DollarSign,
    },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" description="An overview of your store." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label}>
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted">{c.label}</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">
                    {c.value}
                  </p>
                </div>
                <Icon className="h-8 w-8 text-primary/60" />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue (last 14 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <SalesChart data={dailyRevenue} currency={cur} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top products</CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-sm text-muted">No sales yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {topProducts.map((p) => (
                  <li
                    key={p.name}
                    className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {p.name}
                      </p>
                      <p className="text-xs text-muted">{p.quantity} sold</p>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-foreground">
                      {formatMoney(p.revenue, cur)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted">No orders yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {recentOrders.map((o) => (
                  <li key={o.id} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="flex items-center justify-between gap-4 hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {o.orderNumber}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {o.customerName}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge tone={orderStatusTone[o.status]}>
                          {orderStatusLabel(o.status)}
                        </Badge>
                        <span className="text-sm font-medium text-foreground">
                          {formatMoney(o.total, cur)}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
