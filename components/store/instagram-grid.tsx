import Image from 'next/image';

/** Social proof tiles. Hidden when there are no images to show. */
export function InstagramGrid({ images }: { images: string[] }) {
  const tiles = images.slice(0, 6);
  if (tiles.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-5 text-center">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          Follow @nanisnook
        </h2>
        <p className="mt-1 text-sm text-muted">
          Tag us in your little one&apos;s outfit to be featured.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {tiles.map((url, i) => (
          <div
            key={`${url}-${i}`}
            className="relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-muted"
          >
            <Image
              src={url}
              alt=""
              fill
              sizes="(max-width: 640px) 33vw, 160px"
              className="object-cover transition duration-300 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
