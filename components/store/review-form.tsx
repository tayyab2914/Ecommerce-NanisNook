'use client';

import { useActionState, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { submitReview, type ReviewFormState } from '@/app/(store)/product/actions';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { cn } from '@/lib/utils/cn';

export interface ExistingReview {
  rating: number;
  title: string | null;
  body: string | null;
}

const initialState: ReviewFormState = {};

export function ReviewForm({
  productId,
  existing,
}: {
  productId: string;
  existing?: ExistingReview | null;
}) {
  const action = submitReview.bind(null, productId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const { toast } = useToast();

  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);

  useEffect(() => {
    if (state.success) {
      toast(existing ? 'Your review was updated.' : 'Thanks for your review!', 'success');
    } else if (state.error) {
      toast(state.error, 'error');
    }
  }, [state, existing, toast]);

  const fe = state.fieldErrors ?? {};
  const shown = hover || rating;

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-border bg-card p-4">
      <p className="text-sm font-medium text-foreground">
        {existing ? 'Update your review' : 'Write a review'}
      </p>

      <FormField label="Rating" required error={fe.rating}>
        <div className="flex items-center gap-1">
          <input type="hidden" name="rating" value={rating} />
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              className="p-0.5"
              aria-label={`${i} star${i === 1 ? '' : 's'}`}
            >
              <Star
                width={24}
                height={24}
                className={cn(
                  i <= shown ? 'fill-warning text-warning' : 'fill-none text-border',
                )}
              />
            </button>
          ))}
        </div>
      </FormField>

      <FormField label="Title" htmlFor="review-title" error={fe.title}>
        <Input
          id="review-title"
          name="title"
          defaultValue={existing?.title ?? ''}
          maxLength={120}
          placeholder="Summarize your experience"
        />
      </FormField>

      <FormField label="Review" htmlFor="review-body" error={fe.body}>
        <Textarea
          id="review-body"
          name="body"
          rows={4}
          defaultValue={existing?.body ?? ''}
          maxLength={2000}
          placeholder="What did you like or dislike?"
        />
      </FormField>

      <Button type="submit" loading={pending}>
        {existing ? 'Update review' : 'Submit review'}
      </Button>
    </form>
  );
}
