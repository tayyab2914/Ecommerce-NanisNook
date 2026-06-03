import { Star } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function StarRating({
  value,
  count,
  size = 16,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  const rounded = Math.round(value);
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="flex items-center" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            width={size}
            height={size}
            className={cn(
              i <= rounded
                ? 'fill-warning text-warning'
                : 'fill-none text-border',
            )}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-sm text-muted">
          {count > 0
            ? `${value.toFixed(1)} (${count} review${count === 1 ? '' : 's'})`
            : 'No reviews yet'}
        </span>
      )}
    </div>
  );
}
