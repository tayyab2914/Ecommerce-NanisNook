'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ChevronDown, Package } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface Cat {
  slug: string;
  name: string;
  imageUrl: string | null;
}

/** Desktop primary navigation (centered in the header) with a Shop mega-menu. */
export function StoreNav({ categories }: { categories: Cat[] }) {
  const [shopOpen, setShopOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === '/';
  const isShop =
    pathname.startsWith('/products') ||
    pathname.startsWith('/product/') ||
    pathname.startsWith('/category');

  // Underline that wipes in from the left on hover, and stays for the active link.
  const linkCls = (active: boolean) =>
    cn(
      'relative py-1 text-sm font-medium tracking-wide transition-colors',
      'after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-300 hover:after:scale-x-100',
      active
        ? 'text-foreground after:scale-x-100'
        : 'text-muted hover:text-foreground',
    );

  return (
    <nav className="flex items-center gap-8">
      <Link href="/" className={linkCls(isHome)}>
        Home
      </Link>

      <div
        className="relative"
        onMouseEnter={() => setShopOpen(true)}
        onMouseLeave={() => setShopOpen(false)}
      >
        <button
          type="button"
          onClick={() => setShopOpen((o) => !o)}
          className={cn('flex items-center gap-1', linkCls(isShop))}
          aria-expanded={shopOpen}
        >
          Shop
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              shopOpen && 'rotate-180',
            )}
          />
        </button>

        {shopOpen && categories.length > 0 && (
          // Outer pt-3 keeps the hover area continuous between button and card.
          <div className="absolute left-1/2 top-full z-50 w-[42rem] max-w-[92vw] -translate-x-1/2 pt-3">
            <div className="animate-fade-in rounded-xl border border-border bg-card p-4 shadow-xl">
              <div className="grid grid-cols-3 gap-3">
                {categories.slice(0, 6).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setShopOpen(false)}
                    className="group flex flex-col overflow-hidden rounded-lg border border-border transition hover:border-foreground/40"
                  >
                    <div className="relative aspect-[4/3] bg-surface-muted">
                      {c.imageUrl ? (
                        <Image
                          src={c.imageUrl}
                          alt=""
                          fill
                          sizes="200px"
                          className="object-contain transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Package className="absolute inset-0 m-auto h-6 w-6 text-muted" />
                      )}
                    </div>
                    <span className="px-3 py-2 text-sm font-medium text-foreground">
                      {c.name}
                    </span>
                  </Link>
                ))}
              </div>
              <Link
                href="/products"
                onClick={() => setShopOpen(false)}
                className="mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-muted"
              >
                <span>Shop all products</span>
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      <Link
        href="/products"
        className={linkCls(pathname.startsWith('/products'))}
      >
        All products
      </Link>
    </nav>
  );
}
