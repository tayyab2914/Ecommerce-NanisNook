import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  getFeaturedCards,
  getStorefrontCategories,
  getBestSellerCards,
  getOnSaleCards,
} from '@/lib/data/storefront';
import { Hero } from '@/components/store/hero';
import { BrandMarquee } from '@/components/store/brand-marquee';
import { ProductRow } from '@/components/store/product-row';
import { PromoBanner } from '@/components/store/promo-banner';
import { BrandStory } from '@/components/store/brand-story';
import { InstagramGrid } from '@/components/store/instagram-grid';
import { NewsletterSignup } from '@/components/store/newsletter-signup';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: { absolute: "Nani's Nook — Curated baby girl outfits, handmade with love" },
  description:
    'Curated baby girl outfits, handmade with love — premium quality, nationwide delivery across Pakistan.',
};

export const dynamic = 'force-dynamic';

export default async function StoreHome() {
  const [newArrivals, categories, bestSellerCards, onSaleCards] =
    await Promise.all([
      getFeaturedCards(8),
      getStorefrontCategories(),
      getBestSellerCards(8),
      getOnSaleCards(8),
    ]);

  const hasProducts =
    newArrivals.length > 0 ||
    bestSellerCards.length > 0 ||
    onSaleCards.length > 0;

  const heroImage = BRAND.heroImage ?? newArrivals[0]?.imageUrl ?? null;

  // Reuse real catalog imagery for the editorial blocks.
  const productImages = newArrivals
    .map((c) => c.imageUrl)
    .filter((u): u is string => Boolean(u));
  const promoImage =
    categories.find((c) => c.imageUrl)?.imageUrl ?? productImages[1] ?? null;
  const storyImage = productImages[2] ?? productImages[0] ?? null;
  const instagramImages = Array.from(
    new Set([
      ...productImages,
      ...onSaleCards
        .map((c) => c.imageUrl)
        .filter((u): u is string => Boolean(u)),
    ]),
  );

  return (
    <>
      <Hero imageUrl={heroImage} />
      <BrandMarquee />

      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
              Shop by category
            </h2>
            <Link
              href="/products"
              className="shrink-0 text-sm font-medium text-foreground underline-offset-4 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.slice(0, 8).map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="group relative aspect-4/3 overflow-hidden rounded-lg border border-border bg-surface-muted"
              >
                {c.imageUrl ? (
                  <>
                    <Image
                      src={c.imageUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 50vw, 240px"
                      className="object-contain transition duration-300 group-hover:scale-105"
                    />
                    {/* Charcoal scrim only over photos, so white label stays legible. */}
                    <div className="absolute inset-0 bg-foreground/25" />
                    <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-sm font-semibold text-white">
                      {c.name}
                    </span>
                  </>
                ) : (
                  // No category image yet — soft pastel tile with a readable label.
                  <span className="absolute inset-0 flex items-center justify-center bg-accent/50 px-2 text-center text-sm font-semibold text-foreground">
                    {c.name}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <ProductRow
        title="New arrivals"
        viewAllHref="/products?sort=newest"
        products={newArrivals}
      />

      <PromoBanner
        eyebrow="New season"
        title="Sweetest little outfits, just in"
        body="Handmade with love in soft, breathable fabrics — gentle on delicate skin and made to be treasured."
        ctaLabel="Shop new arrivals"
        ctaHref="/products?sort=newest"
        imageUrl={promoImage}
      />

      <ProductRow
        id="best-sellers"
        title="Best sellers"
        viewAllHref="/products"
        products={bestSellerCards}
      />

      <ProductRow
        title="On sale"
        viewAllHref="/products"
        products={onSaleCards}
      />

      {!hasProducts && (
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
          <p className="text-muted">New products are on the way — check back soon.</p>
        </section>
      )}

      <BrandStory imageUrl={storyImage} />

      <section className="border-t border-border bg-surface-muted">
        <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6">
          <NewsletterSignup className="text-center [&_form]:mx-auto" />
        </div>
      </section>

      <InstagramGrid images={instagramImages} />
    </>
  );
}
