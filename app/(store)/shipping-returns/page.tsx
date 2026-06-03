import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const metadata: Metadata = {
  title: 'Shipping & Returns',
  description: 'Shipping and returns information.',
};

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Shipping & Returns' }]}
      />
      <h1 className="text-2xl font-semibold text-foreground">
        Shipping &amp; Returns
      </h1>
      <div className="mt-4 space-y-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="text-base font-semibold text-foreground">Shipping</h2>
          <p className="mt-2">
            Orders are processed within 1–2 business days. Delivery times vary by
            location. You&apos;ll receive an email when your order ships.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Returns</h2>
          <p className="mt-2">
            If you&apos;re not satisfied, you may return eligible items within 14
            days of delivery in their original condition. Contact us to start a
            return.
          </p>
        </section>
        <p>This is placeholder policy text — update it for your store.</p>
      </div>
    </div>
  );
}
