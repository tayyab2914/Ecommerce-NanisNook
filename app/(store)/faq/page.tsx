import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently asked questions.',
};

const FAQS = [
  {
    q: 'How do I pay?',
    a: 'Orders are placed with Cash on Delivery — you pay in cash when your order arrives.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Orders are typically processed within 1–2 business days and delivered shortly after, depending on your location.',
  },
  {
    q: 'Can I track my order?',
    a: 'Yes. Once your order ships you’ll receive an email, and registered customers can view status and tracking in their account.',
  },
  {
    q: 'What is your return policy?',
    a: 'See our Shipping & Returns page for full details on returns and exchanges.',
  },
  {
    q: 'Do I need an account to order?',
    a: 'No — you can check out as a guest. Creating an account lets you track orders and save addresses.',
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'FAQ' }]} />
      <h1 className="text-2xl font-semibold text-foreground">
        Frequently asked questions
      </h1>
      <div className="mt-6 divide-y divide-border">
        {FAQS.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="cursor-pointer list-none font-medium text-foreground">
              {f.q}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
