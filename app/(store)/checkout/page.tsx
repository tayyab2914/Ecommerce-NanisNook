import type { Metadata } from 'next';
import { getCurrentCustomer } from '@/lib/auth/customer-session';
import { CheckoutForm } from '@/components/store/checkout-form';

export const metadata: Metadata = { title: 'Checkout' };
export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const customer = await getCurrentCustomer();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold text-foreground">Checkout</h1>
      <CheckoutForm
        defaultEmail={customer?.email ?? ''}
        defaultFirstName={customer?.firstName ?? ''}
        defaultLastName={customer?.lastName ?? ''}
        defaultPhone={customer?.phone ?? ''}
      />
    </div>
  );
}
