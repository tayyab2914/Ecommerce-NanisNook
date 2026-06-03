import { StarRating } from './star-rating';
import { EmptyState } from '@/components/ui/empty-state';
import { MessageSquare } from 'lucide-react';

export interface ReviewListItem {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  createdAt: Date;
  authorName: string;
}

const dateFmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export function ReviewList({ reviews }: { reviews: ReviewListItem[] }) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-8 w-8" />}
        title="No reviews yet"
        description="Be the first to share your thoughts on this product."
      />
    );
  }

  return (
    <ul className="space-y-5">
      {reviews.map((r) => (
        <li key={r.id} className="border-b border-border pb-5 last:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-foreground">{r.authorName}</p>
            <span className="text-xs text-muted">
              {dateFmt.format(r.createdAt)}
            </span>
          </div>
          <StarRating value={r.rating} size={14} className="mt-1" />
          {r.title && (
            <p className="mt-2 text-sm font-medium text-foreground">{r.title}</p>
          )}
          {r.body && (
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">
              {r.body}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
