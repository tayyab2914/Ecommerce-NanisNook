import Link from 'next/link';
import Image from 'next/image';

/**
 * Full-bleed homepage hero for Nani's Nook.
 *
 * Default canvas is a soft pastel wash (cream → sage/pink) with charcoal type —
 * warm and on-brand. When a lifestyle `imageUrl` is provided (drop product /
 * lifestyle photos into the catalog or `/public`), it fills the canvas behind a
 * light cream scrim so the copy stays readable.
 */
export function Hero({ imageUrl }: { imageUrl?: string | null }) {
  return (
    <section className="relative isolate overflow-hidden bg-background text-foreground">
      {/* Pastel gradient wash — shown when there's no lifestyle image. */}
      {!imageUrl && (
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(120% 120% at 85% 15%, var(--pink-light) 0%, var(--cream) 45%, var(--sage-light) 130%)',
          }}
        />
      )}

      {imageUrl && (
        <>
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover"
          />
          {/* Cream scrim keeps charcoal copy legible over photography. */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-linear-to-r from-background/85 via-background/55 to-transparent"
          />
        </>
      )}

      <div className="relative mx-auto flex min-h-[68vh] max-w-6xl flex-col items-start justify-center gap-5 px-4 py-24 sm:px-6">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          Handmade with love
        </span>
        <h1 className="max-w-2xl text-4xl font-semibold leading-[1.1] text-foreground sm:text-6xl">
          Curated baby girl outfits
        </h1>
        <p className="max-w-md text-base text-muted sm:text-lg">
          Handmade with love — premium quality, nationwide delivery across
          Pakistan.
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            href="/products?sort=newest"
            className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
          >
            Shop new in
          </Link>
          <Link
            href="#best-sellers"
            className="inline-flex h-12 items-center justify-center rounded-full border border-primary/40 bg-surface/60 px-7 text-sm font-medium text-foreground transition hover:bg-surface"
          >
            Best sellers
          </Link>
        </div>
      </div>
    </section>
  );
}
