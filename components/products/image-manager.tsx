'use client';

import { useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Star, Trash2, Upload } from 'lucide-react';
import {
  uploadProductImage,
  deleteProductImage,
  setPrimaryImage,
  reorderProductImages,
} from '@/app/admin/(panel)/products/actions';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { Spinner } from '@/components/ui/spinner';

export interface ImageItem {
  id: string;
  url: string;
  isPrimary: boolean;
  altText: string | null;
}

export function ImageManager({
  productId,
  images,
}: {
  productId: string;
  images: ImageItem[];
}) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [saving, startSave] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  // Local draft order; resets whenever the server image set changes
  // (after upload / delete / save). This is the "adjust state on prop change"
  // pattern (runs during render, not in an effect).
  const [order, setOrder] = useState<ImageItem[]>(images);
  const propSig = images.map((i) => i.id).join(',');
  const [syncedSig, setSyncedSig] = useState(propSig);
  if (propSig !== syncedSig) {
    setSyncedSig(propSig);
    setOrder(images);
  }

  const dirty = order.map((i) => i.id).join(',') !== propSig;

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= order.length) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('images', f));
    start(async () => {
      const res = await uploadProductImage(productId, fd);
      if (res.error) toast(res.error, 'error');
      else toast('Image(s) uploaded.', 'success');
      if (inputRef.current) inputRef.current.value = '';
    });
  }

  function onDelete(id: string) {
    start(async () => {
      await deleteProductImage(id);
      toast('Image deleted.', 'success');
    });
  }

  function onPrimary(id: string) {
    start(async () => {
      await setPrimaryImage(id);
      toast('Primary image updated.', 'success');
    });
  }

  function onSaveOrder() {
    startSave(async () => {
      await reorderProductImages(
        productId,
        order.map((i) => i.id),
      );
      toast('Image order saved.', 'success');
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-surface-muted"
        >
          <Upload className="h-4 w-4" />
          Add images
        </button>
        {dirty && (
          <Button size="sm" onClick={onSaveOrder} loading={saving}>
            Save order
          </Button>
        )}
        {(pending || saving) && <Spinner className="h-4 w-4 text-muted" />}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={onUpload}
        />
      </div>

      {order.length === 0 ? (
        <p className="text-sm text-muted">No images yet.</p>
      ) : (
        <>
          <p className="text-xs text-muted">
            Use the arrows to reorder, then “Save order”. The star marks the
            primary image.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {order.map((img, index) => (
              <div
                key={img.id}
                className="rounded-md border border-border bg-card p-2"
              >
                <div className="relative aspect-square overflow-hidden rounded bg-surface-muted">
                  <Image
                    src={img.url}
                    alt={img.altText ?? ''}
                    fill
                    sizes="200px"
                    className="object-contain p-1"
                  />
                  <span className="absolute right-1 top-1 rounded bg-foreground/80 px-1.5 py-0.5 text-[10px] font-medium text-background">
                    {index + 1}
                  </span>
                  {img.isPrimary && (
                    <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                      Primary
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      title="Move earlier"
                      className="rounded border border-border p-1.5 text-foreground hover:bg-surface-muted disabled:opacity-30"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === order.length - 1}
                      onClick={() => move(index, 1)}
                      title="Move later"
                      className="rounded border border-border p-1.5 text-foreground hover:bg-surface-muted disabled:opacity-30"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    {!img.isPrimary && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => onPrimary(img.id)}
                        title="Set as primary"
                        className="rounded border border-border p-1.5 text-foreground hover:bg-surface-muted disabled:opacity-50"
                      >
                        <Star className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => onDelete(img.id)}
                      title="Delete image"
                      className="rounded border border-border p-1.5 text-danger hover:bg-danger/10 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
