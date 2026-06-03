'use client';

import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteDiscount } from '@/app/admin/(panel)/discounts/actions';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';

export function DeleteDiscountButton({
  id,
  code,
}: {
  id: string;
  code: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const { toast } = useToast();

  function confirm() {
    start(async () => {
      try {
        await deleteDiscount(id);
        toast('Discount deleted.', 'success');
      } catch {
        toast('Could not delete discount — you may not have permission.', 'error');
      }
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-danger"
        aria-label={`Delete ${code}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
      <ConfirmDialog
        open={open}
        title="Delete discount"
        description={`Delete the discount "${code}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={pending}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
