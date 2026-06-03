import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn more about our store.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
      <h1 className="text-2xl font-semibold text-foreground">About us</h1>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
        <p>
          We&apos;re a small team passionate about bringing you quality products
          at fair prices, with a shopping experience that&apos;s simple and
          honest.
        </p>
        <p>
          Every order is carefully prepared and shipped quickly. If anything
          isn&apos;t right, our support team is here to help.
        </p>
        <p>
          This is placeholder copy — replace it with your brand&apos;s story from
          the codebase or a future CMS.
        </p>
      </div>
    </div>
  );
}
