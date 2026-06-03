import Link from 'next/link';
import Image from 'next/image';
import { buttonClasses } from '@/components/ui/button';
import { ImageFallback } from './image-fallback';

/** Editorial "our story" teaser linking to the About page. */
export function BrandStory({ imageUrl }: { imageUrl?: string | null }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-8 sm:grid-cols-2">
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-border bg-surface-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <ImageFallback />
          )}
        </div>
        <div className="space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Our story
          </span>
          <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
            Handmade with love, made to be treasured
          </h2>
          <p className="text-muted">
            Nani&apos;s Nook began with a love for dressing little girls in
            something special. Each outfit is thoughtfully made in soft,
            premium fabrics — gentle on delicate skin and lovely enough to keep.
          </p>
          <Link href="/about" className={buttonClasses('outline')}>
            Learn more
          </Link>
        </div>
      </div>
    </section>
  );
}
