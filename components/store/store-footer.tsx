import Link from 'next/link';
import { BRAND, whatsappLink } from '@/lib/brand';
import { WhatsappIcon, InstagramIcon, FacebookIcon } from './brand-icons';
import { NewsletterSignup } from './newsletter-signup';

const SOCIALS = [
  { label: 'WhatsApp', icon: WhatsappIcon, href: whatsappLink() },
  { label: 'Instagram', icon: InstagramIcon, href: BRAND.instagram },
  { label: 'Facebook', icon: FacebookIcon, href: BRAND.facebook },
];

const HELP_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' },
  { href: '/shipping-returns', label: 'Shipping & Returns' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
];

export function StoreFooter({
  categories,
}: {
  categories: { slug: string; name: string }[];
}) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="font-script text-3xl leading-none text-primary">
              {BRAND.name}
            </p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Curated baby girl outfits, handmade with love — premium quality,
              nationwide delivery across Pakistan.
            </p>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
            >
              <WhatsappIcon className="h-4 w-4" />
              Contact on WhatsApp
            </a>
            <NewsletterSignup className="mt-6" />
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/products" className="hover:text-foreground">
                  All products
                </Link>
              </li>
              {categories.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="hover:text-foreground"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">Help</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {HELP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-sm text-muted">
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-muted">
            {SOCIALS.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-primary"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
