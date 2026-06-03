'use client';

import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteCategory } from '@/app/admin/(panel)/categories/actions';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';

export function DeleteCategoryButton({
  id,
  name,
  childCount,
}: {
  id: string;
  name: string;
  childCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const { toast } = useToast();

  const description =
    childCount > 0
      ? `Delete "${name}"? Its ${childCount} subcategor${
          childCount === 1 ? 'y' : 'ies'
        } will move to the top level, and its products will be uncategorized.`
      : `Delete "${name}"? Products in this category will be uncategorized.`;

  function confirm() {
    start(async () => {
      try {
        await deleteCategory(id);
        toast('Category deleted.', 'success');
      } catch {
        toast('Could not delete category — you may not have permission.', 'error');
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
        aria-label={`Delete ${name}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
      <ConfirmDialog
        open={open}
        title="Delete category"
        description={description}
        confirmLabel="Delete"
        loading={pending}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
