import 'server-only';
import type { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { toNumber } from '@/lib/utils/money';

// Revenue is recognized once an order is COMPLETED (which also marks its payment paid).
const REVENUE_STATUSES: OrderStatus[] = ['COMPLETED'];

export interface AnalyticsTotals {
  revenue: number;
  orders: number;
  customers: number;
  products: number;
}

export interface DailyRevenuePoint {
  label: string;
  value: number;
}

export interface TopProduct {
  name: string;
  quantity: number;
  revenue: number;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  total: number;
  status: OrderStatus;
}

export interface Analytics {
  totals: AnalyticsTotals;
  dailyRevenue: DailyRevenuePoint[];
  topProducts: TopProduct[];
  recentOrders: RecentOrder[];
}

/** Format a Date to a "YYYY-MM-DD" calendar-day key (local time). */
function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Short human label like "Jun 1" for a calendar day. */
function dayLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export async function getAnalytics(): Promise<Analytics> {
  // Start of the day 13 days ago -> covers the last 14 calendar days inclusive.
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 13);

  const [
    products,
    orders,
    customers,
    revenueAgg,
    dailyOrders,
    paidItems,
    recentOrdersRaw,
  ] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.order.count(),
    prisma.customer.count({ where: { deletedAt: null } }),
    prisma.order.aggregate({
      _sum: { grandTotal: true },
      where: { status: { in: REVENUE_STATUSES } },
    }),
    prisma.order.findMany({
      where: {
        status: { in: REVENUE_STATUSES },
        createdAt: { gte: since },
      },
      select: { grandTotal: true, createdAt: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { status: { in: REVENUE_STATUSES } } },
      select: {
        productName: true,
        quantity: true,
        lineTotal: true,
      },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        orderNumber: true,
        grandTotal: true,
        status: true,
        customer: { select: { firstName: true, lastName: true } },
      },
    }),
  ]);

  // Build the 14-day skeleton (oldest -> newest) so empty days show as zero.
  const buckets = new Map<string, number>();
  const dailyRevenue: DailyRevenuePoint[] = [];
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = dayKey(d);
    buckets.set(key, 0);
    dailyRevenue.push({ label: dayLabel(d), value: 0 });
  }

  for (const order of dailyOrders) {
    const key = dayKey(order.createdAt);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + toNumber(order.grandTotal));
    }
  }

  // Re-walk the skeleton to copy bucket sums into the ordered array.
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    dailyRevenue[i].value = buckets.get(dayKey(d)) ?? 0;
  }

  // Aggregate top products by productName.
  const productAgg = new Map<string, { quantity: number; revenue: number }>();
  for (const item of paidItems) {
    const current = productAgg.get(item.productName) ?? {
      quantity: 0,
      revenue: 0,
    };
    current.quantity += item.quantity;
    current.revenue += toNumber(item.lineTotal);
    productAgg.set(item.productName, current);
  }

  const topProducts: TopProduct[] = [...productAgg.entries()]
    .map(([name, v]) => ({ name, quantity: v.quantity, revenue: v.revenue }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const recentOrders: RecentOrder[] = recentOrdersRaw.map((o) => {
    const name = `${o.customer.firstName} ${o.customer.lastName}`.trim();
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: name || 'Guest',
      total: toNumber(o.grandTotal),
      status: o.status,
    };
  });

  return {
    totals: {
      revenue: toNumber(revenueAgg._sum.grandTotal),
      orders,
      customers,
      products,
    },
    dailyRevenue,
    topProducts,
    recentOrders,
  };
}
