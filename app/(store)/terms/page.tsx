import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions.',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Terms of Service' }]}
      />
      <h1 className="text-2xl font-semibold text-foreground">
        Terms of Service
      </h1>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
        <p>
          By using this store and placing an order, you agree to these terms.
          Prices and availability are subject to change without notice.
        </p>
        <p>
          Orders are subject to acceptance and verification. We reserve the right
          to cancel orders in cases of pricing errors or suspected fraud.
        </p>
        <p>
          This is placeholder text. Replace it with terms reviewed for your
          jurisdiction before going live.
        </p>
      </div>
    </div>
  );
}
