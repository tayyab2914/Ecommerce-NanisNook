import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer-session';
import { getOrderByNumber } from '@/lib/data/storefront';
import { OrderSummary } from '@/components/store/order-summary';

export const dynamic = 'force-dynamic';

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const customer = await requireCustomer();
  const order = await getOrderByNumber(orderNumber);
  if (!order || order.customerId !== customer.id) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="text-sm text-muted hover:text-foreground"
      >
        ← Back to orders
      </Link>
      <OrderSummary order={order} />
    </div>
  );
}
