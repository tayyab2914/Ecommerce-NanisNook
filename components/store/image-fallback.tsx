import { Flower } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * On-brand placeholder shown when a product / editorial image is missing.
 *
 * Renders a soft sage→cream wash with a flower mark and the brand name, so
 * empty image wells look intentional rather than broken. Drop real photos into
 * the product data (or `/public`) to replace it automatically.
 */
export function ImageFallback({
  className,
  label = "Nani's Nook",
  compact = false,
}: {
  className?: string;
  label?: string;
  compact?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-primary',
        className,
      )}
      style={{
        background:
          'linear-gradient(135deg, var(--surface-muted) 0%, var(--accent) 100%)',
      }}
    >
      <Flower className={cn('opacity-70', compact ? 'h-6 w-6' : 'h-9 w-9')} />
      {!compact && (
        <span className="font-script text-xl leading-none text-primary/80">
          {label}
        </span>
      )}
    </div>
  );
}
