'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useActionState, useState, useTransition } from 'react';
import { Upload, X } from 'lucide-react';
import {
  createCategory,
  updateCategory,
  removeCategoryImage,
} from '@/app/admin/(panel)/categories/actions';
import type {
  CategoryFormState,
  CategoryFormValues,
} from '@/lib/validation/category';
import type { CategoryOption } from '@/lib/data/categories';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input, Textarea, Select } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

const initialState: CategoryFormState = {};

interface CategoryFormProps {
  mode: 'create' | 'edit';
  categoryId?: string;
  defaultValues: CategoryFormValues;
  parentOptions: CategoryOption[];
  imageUrl?: string | null;
}

export function CategoryForm({
  mode,
  categoryId,
  defaultValues,
  parentOptions,
  imageUrl,
}: CategoryFormProps) {
  const action =
    mode === 'edit' && categoryId
      ? updateCategory.bind(null, categoryId)
      : createCategory;
  const [state, formAction, pending] = useActionState(action, initialState);
  const fe = state.fieldErrors ?? {};

  const [preview, setPreview] = useState<string | null>(null);
  const [removing, startRemove] = useTransition();
  const { toast } = useToast();

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  function onRemoveImage() {
    if (!categoryId) return;
    startRemove(async () => {
      await removeCategoryImage(categoryId);
      toast('Image removed.', 'success');
    });
  }

  const showCurrent = mode === 'edit' && !!imageUrl && !preview;

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent className="space-y-4">
              <FormField label="Name" htmlFor="name" required error={fe.name}>
                <Input id="name" name="name" defaultValue={defaultValues.name} required />
              </FormField>
              <FormField
                label="Slug"
                htmlFor="slug"
                hint="Leave blank to auto-generate from the name."
                error={fe.slug}
              >
                <Input
                  id="slug"
                  name="slug"
                  defaultValue={defaultValues.slug}
                  placeholder="auto-generated"
                />
              </FormField>
              <FormField label="Description" htmlFor="description" error={fe.description}>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={defaultValues.description}
                  rows={5}
                />
              </FormField>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4">
              <FormField
                label="Parent category"
                htmlFor="parentId"
                hint="Optional — nest under another category."
                error={fe.parentId}
              >
                <Select
                  id="parentId"
                  name="parentId"
                  defaultValue={defaultValues.parentId}
                >
                  <option value="">— None (top level) —</option>
                  {parentOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">Image</h3>

              {showCurrent && (
                <div className="relative aspect-square overflow-hidden rounded-md border border-border bg-surface-muted">
                  <Image
                    src={imageUrl as string}
                    alt=""
                    fill
                    sizes="240px"
                    className="object-contain p-1"
                  />
                  <button
                    type="button"
                    onClick={onRemoveImage}
                    disabled={removing}
                    title="Remove image"
                    className="absolute right-1 top-1 rounded bg-foreground/80 p-1 text-background hover:bg-foreground disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {preview && (
                <div className="relative aspect-square overflow-hidden rounded-md border border-border bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt=""
                    className="h-full w-full object-contain p-1"
                  />
                </div>
              )}

              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-surface px-4 py-6 text-center hover:bg-surface-muted">
                <Upload className="h-5 w-5 text-muted" />
                <span className="text-sm text-muted">
                  {showCurrent ? 'Replace image' : 'Select image'} — JPG, PNG, WEBP
                </span>
                <input
                  type="file"
                  name="image"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={onFile}
                />
              </label>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Link href="/admin/categories" className={buttonClasses('outline')}>
          Cancel
        </Link>
        <Button type="submit" loading={pending}>
          {mode === 'create' ? 'Create category' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
