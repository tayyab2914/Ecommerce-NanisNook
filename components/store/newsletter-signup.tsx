'use client';

import { useActionState } from 'react';
import { subscribeNewsletter } from '@/app/actions/newsletter';
import type { NewsletterFormState } from '@/lib/validation/newsletter';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const initialState: NewsletterFormState = {};

export function NewsletterSignup({ className }: { className?: string }) {
  const [state, action, pending] = useActionState(
    subscribeNewsletter,
    initialState,
  );

  return (
    <div className={className}>
      <p className="text-sm font-semibold text-foreground">
        Subscribe to our newsletter
      </p>
      <p className="mt-1 text-sm text-muted">
        New arrivals and offers, straight to your inbox.
      </p>
      {state.message ? (
        <p className="mt-3 text-sm text-success">{state.message}</p>
      ) : (
        <form action={action} className="mt-3 flex max-w-sm gap-2">
          <Input
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="flex-1"
            aria-label="Email address"
          />
          <Button type="submit" loading={pending}>
            Subscribe
          </Button>
        </form>
      )}
      {state.error && <p className="mt-2 text-sm text-danger">{state.error}</p>}
    </div>
  );
}
