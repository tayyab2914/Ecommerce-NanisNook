/**
 * Slim, continuously scrolling ribbon of brand selling points — a boutique
 * replacement for the boxy trust-icon strip. Pure CSS animation (see
 * `.animate-marquee` in globals.css); pauses on hover and respects
 * `prefers-reduced-motion`.
 */

const ITEMS = [
  'Handmade with love',
  'Premium, breathable fabrics',
  'Nationwide delivery across Pakistan',
  'Cash on delivery',
  'Curated baby girl outfits',
  'Gentle on delicate skin',
];

/** One full set of items; rendered twice in the track for a seamless loop. */
function MarqueeRow({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <ul
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-x-10 pr-10"
    >
      {ITEMS.map((label) => (
        <li
          key={label}
          className="flex items-center gap-3 whitespace-nowrap text-sm font-medium text-foreground"
        >
          <span aria-hidden className="text-primary">
            ✦
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}

/** Trust signals band, presented as a gentle scrolling marquee. */
export function BrandMarquee() {
  return (
    <section
      aria-label="Why shop with us"
      className="group relative flex overflow-hidden border-y border-border bg-surface py-3.5"
    >
      {/* Soft fades so items appear/disappear instead of hard-clipping. */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface to-transparent" />

      <div className="flex w-max animate-marquee items-center group-hover:[animation-play-state:paused]">
        <MarqueeRow />
        <MarqueeRow ariaHidden />
      </div>
    </section>
  );
}
