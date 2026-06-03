import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getStorefrontProductBySlug,
  getRelatedProducts,
  toProductCardData,
} from '@/lib/data/storefront';
import { getSettings } from '@/lib/data/settings';
import { toNumber, formatMoney } from '@/lib/utils/money';
import {
  ProductPurchasePanel,
  type PurchaseVariant,
} from '@/components/store/product-purchase-panel';
import { ProductGallery } from '@/components/store/product-gallery';
import { WishlistButton } from '@/components/store/wishlist-button';
import { ProductCard } from '@/components/store/product-card';
import { Breadcrumbs } from '@/components/store/breadcrumbs';
import { ProductExtras } from '@/components/store/product-extras';
import { RecentlyViewed } from '@/components/store/recently-viewed';
import { StickyAddToCart } from '@/components/store/sticky-add-to-cart';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) return { title: 'Product not found' };
  const image =
    product.images.find((i) => i.isPrimary)?.url ?? product.images[0]?.url;
  const description =
    product.metaDescription ??
    (product.description ? product.description.slice(0, 160) : undefined);
  return {
    title: `${product.metaTitle ?? product.name}`,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: 'website',
      title: product.metaTitle ?? product.name,
      description,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) notFound();

  const variants: PurchaseVariant[] = product.variants.map((v) => ({
    id: v.id,
    label: v.name,
    price: toNumber(v.price ?? product.basePrice),
    available:
      v.inventory && v.inventory.trackInventory
        ? Math.max(0, v.inventory.quantity - v.inventory.reserved)
        : null,
  }));

  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const compareAt = product.compareAtPrice
    ? toNumber(product.compareAtPrice)
    : null;
  const primaryImageUrl =
    product.images.find((i) => i.isPrimary)?.url ??
    product.images[0]?.url ??
    null;

  const [related, settings] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId),
    getSettings(),
  ]);
  const galleryImages = product.images.map((i) => ({
    url: i.url,
    altText: i.altText,
  }));

  const wishItem = {
    productId: product.id,
    variantId: defaultVariant?.id ?? '',
    slug: product.slug,
    name: product.name,
    price: toNumber(defaultVariant?.price ?? product.basePrice),
    imageUrl: primaryImageUrl,
  };

  const siteUrl = (process.env.APP_URL ?? 'http://localhost:3000').replace(
    /\/$/,
    '',
  );
  const inStock = variants.some((v) => v.available === null || v.available > 0);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(product.description ? { description: product.description } : {}),
    ...(galleryImages.length > 0
      ? { image: galleryImages.map((g) => g.url) }
      : {}),
    ...(defaultVariant?.sku ? { sku: defaultVariant.sku } : {}),
    offers: {
      '@type': 'Offer',
      priceCurrency: settings.currency,
      price: toNumber(defaultVariant?.price ?? product.basePrice),
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteUrl}/product/${product.slug}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          ...(product.category
            ? [
                {
                  label: product.category.name,
                  href: `/category/${product.category.slug}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <ProductGallery images={galleryImages} productName={product.name} />

        <div className="space-y-5">
          {product.category && (
            <Link
              href={`/products?category=${product.category.slug}`}
              className="text-sm text-muted hover:text-foreground"
            >
              {product.category.name}
            </Link>
          )}

          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-2xl font-semibold text-foreground">
              {product.name}
            </h1>
            <WishlistButton item={wishItem} />
          </div>

          {compareAt && compareAt > toNumber(product.basePrice) && (
            <p className="text-sm text-muted line-through">
              {formatMoney(compareAt, settings.currency)}
            </p>
          )}

          <ProductPurchasePanel productName={product.name} variants={variants} />

          {product.description && (
            <div className="border-t border-border pt-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                {product.description}
              </p>
            </div>
          )}

          <ProductExtras />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-xl font-semibold text-foreground">
            You may also like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} {...toProductCardData(p)} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed
        current={{
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: toNumber(defaultVariant?.price ?? product.basePrice),
          imageUrl: primaryImageUrl,
        }}
      />

      <StickyAddToCart
        productName={product.name}
        variantId={variants[0]?.id ?? null}
        price={variants[0]?.price ?? toNumber(product.basePrice)}
        available={variants[0]?.available ?? null}
      />
    </div>
  );
}
