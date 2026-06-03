'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import {
  createDiscount,
  updateDiscount,
} from '@/app/admin/(panel)/discounts/actions';
import {
  DISCOUNT_TYPES,
  discountTypeLabel,
  type DiscountFormState,
  type DiscountFormValues,
} from '@/lib/validation/discount';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input, Select, Checkbox } from '@/components/ui/input';
import { FormField, Label } from '@/components/ui/form-field';
import { Card, CardContent } from '@/components/ui/card';

const initialState: DiscountFormState = {};

interface DiscountFormProps {
  mode: 'create' | 'edit';
  discountId?: string;
  defaultValues: DiscountFormValues;
}

export function DiscountForm({
  mode,
  discountId,
  defaultValues,
}: DiscountFormProps) {
  const action =
    mode === 'edit' && discountId
      ? updateDiscount.bind(null, discountId)
      : createDiscount;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [type, setType] = useState(defaultValues.type);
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
              <FormField
                label="Code"
                htmlFor="code"
                required
                hint="Customers enter this at checkout (saved uppercase)."
                error={fe.code}
              >
                <Input
                  id="code"
                  name="code"
                  defaultValue={defaultValues.code}
                  placeholder="SUMMER20"
                  className="uppercase"
                  required
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Type" htmlFor="type" error={fe.type}>
                  <Select
                    id="type"
                    name="type"
                    defaultValue={defaultValues.type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    {DISCOUNT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {discountTypeLabel(t)}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField
                  label={type === 'PERCENTAGE' ? 'Value (%)' : 'Value ($)'}
                  htmlFor="value"
                  required
                  error={fe.value}
                >
                  <Input
                    id="value"
                    name="value"
                    type="number"
                    step={type === 'PERCENTAGE' ? '1' : '0.01'}
                    min="0"
                    defaultValue={defaultValues.value}
                    required
                  />
                </FormField>
              </div>

              <FormField
                label="Minimum order amount"
                htmlFor="minOrderAmount"
                hint="Optional — minimum cart subtotal to apply this discount."
                error={fe.minOrderAmount}
              >
                <Input
                  id="minOrderAmount"
                  name="minOrderAmount"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={defaultValues.minOrderAmount}
                />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">
                Usage limits
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Total uses"
                  htmlFor="usageLimit"
                  hint="Blank = unlimited."
                  error={fe.usageLimit}
                >
                  <Input
                    id="usageLimit"
                    name="usageLimit"
                    type="number"
                    step="1"
                    min="1"
                    defaultValue={defaultValues.usageLimit}
                  />
                </FormField>
                <FormField
                  label="Per-customer limit"
                  htmlFor="perCustomerLimit"
                  hint="Blank = unlimited."
                  error={fe.perCustomerLimit}
                >
                  <Input
                    id="perCustomerLimit"
                    name="perCustomerLimit"
                    type="number"
                    step="1"
                    min="1"
                    defaultValue={defaultValues.perCustomerLimit}
                  />
                </FormField>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">
                Schedule
              </h3>
              <FormField label="Starts at" htmlFor="startsAt" error={fe.startsAt}>
                <Input
                  id="startsAt"
                  name="startsAt"
                  type="date"
                  defaultValue={defaultValues.startsAt}
                />
              </FormField>
              <FormField
                label="Expires at"
                htmlFor="expiresAt"
                error={fe.expiresAt}
              >
                <Input
                  id="expiresAt"
                  name="expiresAt"
                  type="date"
                  defaultValue={defaultValues.expiresAt}
                />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <label className="flex items-center gap-3">
                <Checkbox name="isActive" defaultChecked={defaultValues.isActive} />
                <span>
                  <Label className="cursor-pointer">Active</Label>
                  <span className="block text-xs text-muted">
                    Inactive discounts can&apos;t be redeemed.
                  </span>
                </span>
              </label>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Link href="/admin/discounts" className={buttonClasses('outline')}>
          Cancel
        </Link>
        <Button type="submit" loading={pending}>
          {mode === 'create' ? 'Create discount' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
