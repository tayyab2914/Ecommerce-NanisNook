import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { getOrderByNumber } from '@/lib/data/storefront';
import { buttonClasses } from '@/components/ui/button';
import { OrderSummary } from '@/components/store/order-summary';

export const metadata: Metadata = { title: 'Order confirmation' };
export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-success" />
        <h1 className="text-2xl font-semibold text-foreground">
          Thank you for your order!
        </h1>
        <p className="mt-2 text-muted">
          Your order has been placed. You&apos;ll pay with cash on delivery.
        </p>
      </div>

      <OrderSummary order={order} />

      <div className="mt-8 text-center">
        <Link href="/products" className={buttonClasses('primary')}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
