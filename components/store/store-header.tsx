import Link from 'next/link';
import Image from 'next/image';
import { User } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { BRAND, whatsappLink } from '@/lib/brand';
import { WhatsappIcon } from './brand-icons';
import { CartBadge } from './cart-badge';
import { WishlistBadge } from './wishlist-badge';
import { StoreNav } from './store-nav';
import { MobileMenu } from './mobile-menu';
import { HeaderSearch } from './header-search';

const iconBtn =
  'inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-muted';

function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${BRAND.name} — home`}
      className={cn('transition-opacity hover:opacity-80', className)}
    >
      {BRAND.logo ? (
        // Circular brand badge. `rounded-full` keeps it clean on any background;
        // swap the sizing if you supply a wide (non-square) logo instead.
        <Image
          src={BRAND.logo}
          alt={BRAND.name}
          width={96}
          height={96}
          priority
          className="h-12 w-12 rounded-full object-cover"
        />
      ) : (
        // No image yet — set the wordmark in the brand script font.
        <span className="font-script text-3xl leading-none text-primary sm:text-[2rem]">
          {BRAND.name}
        </span>
      )}
    </Link>
  );
}

export function StoreHeader({
  customerName,
  categories,
}: {
  customerName: string | null;
  categories: { slug: string; name: string; imageUrl: string | null }[];
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4">
        {/* Left — hamburger (mobile) / wordmark (desktop) */}
        <div className="flex items-center justify-start">
          <div className="sm:hidden">
            <MobileMenu categories={categories} customerName={customerName} />
          </div>
          <Wordmark className="hidden sm:block" />
        </div>

        {/* Center — primary nav (desktop) / wordmark (mobile) */}
        <div className="flex items-center justify-center">
          <div className="hidden sm:block">
            <StoreNav categories={categories} />
          </div>
          <Wordmark className="sm:hidden" />
        </div>

        {/* Right — actions */}
        <div className="flex items-center justify-end gap-0.5">
          <HeaderSearch />
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contact on WhatsApp"
            className={cn(iconBtn, 'hidden text-primary hover:bg-accent sm:inline-flex')}
          >
            <WhatsappIcon className="h-5 w-5" />
          </a>
          <Link
            href={customerName ? '/account' : '/account/login'}
            aria-label={customerName ? 'Your account' : 'Sign in'}
            className={cn(iconBtn, 'hidden sm:inline-flex')}
          >
            <User className="h-5 w-5" />
          </Link>
          <span className="hidden sm:inline-flex">
            <WishlistBadge />
          </span>
          <CartBadge />
        </div>
      </div>
    </header>
  );
}
