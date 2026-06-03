import { getCurrentCustomer } from '@/lib/auth/customer-session';
import { getStorefrontCategories } from '@/lib/data/storefront';
import { getSettings } from '@/lib/data/settings';
import { StoreSettingsProvider } from '@/components/store/settings-provider';
import { CartProvider } from '@/components/store/cart-provider';
import { WishlistProvider } from '@/components/store/wishlist-provider';
import { RecentlyViewedProvider } from '@/components/store/recently-viewed-provider';
import { CartDrawer } from '@/components/store/cart-drawer';
import { BackToTop } from '@/components/store/back-to-top';
import { WhatsAppButton } from '@/components/store/whatsapp-button';
import { AnnouncementBar } from '@/components/store/announcement-bar';
import { StoreHeader } from '@/components/store/store-header';
import { StoreFooter } from '@/components/store/store-footer';

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [customer, categories, settings] = await Promise.all([
    getCurrentCustomer(),
    getStorefrontCategories(),
    getSettings(),
  ]);
  const navCategories = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    imageUrl: c.imageUrl,
  }));

  return (
    <StoreSettingsProvider currency={settings.currency}>
      <CartProvider>
        <WishlistProvider>
          <RecentlyViewedProvider>
            <div className="storefront flex min-h-screen flex-col">
              <AnnouncementBar />
              <StoreHeader
                customerName={customer ? customer.firstName : null}
                categories={navCategories}
              />
              <main className="flex-1">{children}</main>
              <StoreFooter categories={navCategories} />
            </div>
            <CartDrawer />
            <WhatsAppButton />
            <BackToTop />
          </RecentlyViewedProvider>
        </WishlistProvider>
      </CartProvider>
    </StoreSettingsProvider>
  );
}
