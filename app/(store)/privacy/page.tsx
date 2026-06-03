import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/breadcrumbs';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How we handle your data.',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]}
      />
      <h1 className="text-2xl font-semibold text-foreground">Privacy Policy</h1>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
        <p>
          We collect only the information needed to process your orders and
          provide support — such as your name, contact details, and shipping
          address.
        </p>
        <p>
          We do not sell your personal data. Order and account information is
          stored securely and used to fulfil your purchases and improve your
          experience.
        </p>
        <p>
          This is placeholder text. Replace it with a privacy policy reviewed for
          your jurisdiction before going live.
        </p>
      </div>
    </div>
  );
}
