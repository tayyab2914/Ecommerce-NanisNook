'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, User, Heart } from 'lucide-react';
import { Drawer } from '@/components/ui/drawer';
import { BRAND, whatsappLink } from '@/lib/brand';
import { WhatsappIcon } from './brand-icons';

interface Cat {
  slug: string;
  name: string;
}

/** Mobile hamburger + slide-in navigation drawer. */
export function MobileMenu({
  categories,
  customerName,
}: {
  categories: Cat[];
  customerName: string | null;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const itemCls =
    'block rounded-md px-3 py-2.5 text-base font-medium text-foreground hover:bg-surface-muted';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-muted"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Drawer
        open={open}
        onClose={close}
        side="left"
        label="Menu"
        className="max-w-[19rem] bg-surface"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <span className="font-script text-2xl leading-none text-primary">
            {BRAND.name}
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-surface-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <Link href="/" onClick={close} className={itemCls}>
            Home
          </Link>
          <Link href="/products" onClick={close} className={itemCls}>
            All products
          </Link>

          {categories.length > 0 && (
            <>
              <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-muted">
                Categories
              </p>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  onClick={close}
                  className="block rounded-md px-3 py-2 text-sm text-foreground hover:bg-surface-muted"
                >
                  {c.name}
                </Link>
              ))}
            </>
          )}
        </nav>

        <div className="shrink-0 border-t border-border p-3">
          <Link
            href={customerName ? '/account' : '/account/login'}
            onClick={close}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            <User className="h-5 w-5" />
            {customerName ? `Hi, ${customerName}` : 'Sign in'}
          </Link>
          <Link
            href="/wishlist"
            onClick={close}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            <Heart className="h-5 w-5" />
            Wishlist
          </Link>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-primary hover:bg-accent"
          >
            <WhatsappIcon className="h-5 w-5" />
            Contact on WhatsApp
          </a>
        </div>
      </Drawer>
    </>
  );
}
