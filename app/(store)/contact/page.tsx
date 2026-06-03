import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { ContactForm } from '@/components/store/contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with our team.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
      <h1 className="text-2xl font-semibold text-foreground">Contact us</h1>
      <p className="mt-2 text-sm text-muted">
        Have a question about an order or a product? Send us a message and
        we&apos;ll get back to you.
      </p>
      <div className="mt-6">
        <ContactForm />
      </div>
    </div>
  );
}
