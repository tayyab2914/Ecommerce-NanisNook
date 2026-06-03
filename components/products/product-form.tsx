'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { createProduct, updateProduct } from '@/app/admin/(panel)/products/actions';
import {
  PRODUCT_STATUSES,
  statusLabel,
  type ProductFormState,
  type ProductFormValues,
} from '@/lib/validation/product';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input, Textarea, Select } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Card, CardContent } from '@/components/ui/card';
import { ImageInput } from './image-input';

const initialState: ProductFormState = {};

interface ProductFormProps {
  mode: 'create' | 'edit';
  categories: { id: string; name: string }[];
  defaultValues: ProductFormValues;
  productId?: string;
}

export function ProductForm({
  mode,
  categories,
  defaultValues,
  productId,
}: ProductFormProps) {
  const action =
    mode === 'edit' && productId
      ? updateProduct.bind(null, productId)
      : createProduct;
  const [state, formAction, pending] = useActionState(action, initialState);
  const fe = state.fieldErrors ?? {};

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

          {mode === 'create' && (
            <Card>
              <CardContent className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Images</h3>
                <ImageInput />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">SEO</h3>
              <FormField label="Meta title" htmlFor="metaTitle" error={fe.metaTitle}>
                <Input
                  id="metaTitle"
                  name="metaTitle"
                  defaultValue={defaultValues.metaTitle}
                />
              </FormField>
              <FormField
                label="Meta description"
                htmlFor="metaDescription"
                error={fe.metaDescription}
              >
                <Textarea
                  id="metaDescription"
                  name="metaDescription"
                  defaultValue={defaultValues.metaDescription}
                  rows={3}
                />
              </FormField>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4">
              <FormField label="Status" htmlFor="status" error={fe.status}>
                <Select id="status" name="status" defaultValue={defaultValues.status}>
                  {PRODUCT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel(s)}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Category" htmlFor="categoryId" error={fe.categoryId}>
                <Select
                  id="categoryId"
                  name="categoryId"
                  defaultValue={defaultValues.categoryId}
                >
                  <option value="">— None —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4">
              <FormField
                label="Base price"
                htmlFor="basePrice"
                required
                error={fe.basePrice}
              >
                <Input
                  id="basePrice"
                  name="basePrice"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={defaultValues.basePrice}
                  required
                />
              </FormField>
              <FormField
                label="Compare-at price"
                htmlFor="compareAtPrice"
                hint="Optional original price for showing a discount."
                error={fe.compareAtPrice}
              >
                <Input
                  id="compareAtPrice"
                  name="compareAtPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={defaultValues.compareAtPrice}
                />
              </FormField>
              <FormField
                label="SKU"
                htmlFor="sku"
                hint="Default variant SKU. Auto-generated if blank."
                error={fe.sku}
              >
                <Input
                  id="sku"
                  name="sku"
                  defaultValue={defaultValues.sku}
                  placeholder="auto-generated"
                />
              </FormField>
              <FormField label="Stock" htmlFor="stock" error={fe.stock}>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  step="1"
                  min="0"
                  defaultValue={defaultValues.stock}
                />
              </FormField>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Link href="/admin/products" className={buttonClasses('outline')}>
          Cancel
        </Link>
        <Button type="submit" loading={pending}>
          {mode === 'create' ? 'Create product' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
