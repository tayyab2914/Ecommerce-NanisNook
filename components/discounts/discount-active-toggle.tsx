'use client';

import { useTransition } from 'react';
import { toggleDiscount } from '@/app/admin/(panel)/discounts/actions';
import { cn } from '@/lib/utils/cn';

export function DiscountActiveToggle({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isActive}
      disabled={pending}
      onClick={() => start(async () => void (await toggleDiscount(id, !isActive)))}
      className={cn(
        'relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-50',
        isActive ? 'bg-success' : 'bg-input',
      )}
      title={isActive ? 'Active — click to disable' : 'Inactive — click to enable'}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
          isActive ? 'translate-x-4' : 'translate-x-0.5',
        )}
      />
    </button>
  );
}
