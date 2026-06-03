'use client';

import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteProduct } from '@/app/admin/(panel)/products/actions';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const { toast } = useToast();

  function confirm() {
    start(async () => {
      try {
        await deleteProduct(id);
        toast('Product deleted.', 'success');
      } catch {
        toast('Could not delete product — you may not have permission.', 'error');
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
        title="Delete product"
        description={`Delete "${name}"? It will be hidden from the catalog but preserved in order history.`}
        confirmLabel="Delete"
        loading={pending}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
