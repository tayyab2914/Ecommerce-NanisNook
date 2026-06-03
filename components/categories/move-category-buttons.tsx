'use client';

import { useTransition } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { moveCategory } from '@/app/admin/(panel)/categories/actions';

export function MoveCategoryButtons({
  id,
  isFirst,
  isLast,
}: {
  id: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [pending, start] = useTransition();

  return (
    <div className="flex items-center">
      <button
        type="button"
        disabled={isFirst || pending}
        onClick={() => start(async () => void (await moveCategory(id, 'up')))}
        className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-foreground disabled:opacity-30"
        aria-label="Move up"
        title="Move up"
      >
        <ChevronUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isLast || pending}
        onClick={() => start(async () => void (await moveCategory(id, 'down')))}
        className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-foreground disabled:opacity-30"
        aria-label="Move down"
        title="Move down"
      >
        <ChevronDown className="h-4 w-4" />
      </button>
    </div>
  );
}
