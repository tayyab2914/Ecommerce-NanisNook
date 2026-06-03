import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { ImageFallback } from './image-fallback';

/**
 * Split promo: a black copy panel beside an image. `reverse` flips the sides
 * on desktop so two stacked banners can alternate.
 */
export function PromoBanner({
  eyebrow,
  title,
  body,
  ctaLabel,
  ctaHref,
  imageUrl,
  reverse = false,
}: {
  eyebrow?: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl?: string | null;
  reverse?: boolean;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid overflow-hidden rounded-2xl border border-border sm:grid-cols-2">
        <div
          className={cn(
            'flex flex-col justify-center gap-4 bg-primary p-8 text-primary-foreground sm:p-12',
            reverse && 'sm:order-2',
          )}
        >
          {eyebrow && (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/75">
              {eyebrow}
            </span>
          )}
          <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
          <p className="text-primary-foreground/85">{body}</p>
          <Link
            href={ctaHref}
            className="mt-2 inline-flex h-11 w-fit items-center justify-center rounded-full bg-surface px-6 text-sm font-medium text-primary transition hover:bg-accent"
          >
            {ctaLabel}
          </Link>
        </div>
        <div
          className={cn(
            'relative min-h-[260px] bg-surface-muted',
            reverse && 'sm:order-1',
          )}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-contain"
            />
          ) : (
            <ImageFallback />
          )}
        </div>
      </div>
    </section>
  );
}
