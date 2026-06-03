'use client';

import { useActionState, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { updateSettings } from '@/app/admin/(panel)/settings/actions';
import { CURRENCIES, type SettingsFormState } from '@/lib/validation/settings';
import type { StoreSettings } from '@/lib/data/settings';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Card, CardContent } from '@/components/ui/card';

const initial: SettingsFormState = {};

export function SettingsForm({
  defaultValues,
}: {
  defaultValues: StoreSettings;
}) {
  const [state, action, pending] = useActionState(updateSettings, initial);
  const fe = state.fieldErrors ?? {};

  const [emails, setEmails] = useState<string[]>(
    defaultValues.adminEmails.length ? defaultValues.adminEmails : [''],
  );

  const setEmail = (i: number, val: string) =>
    setEmails((list) => list.map((e, j) => (j === i ? val : e)));
  const addEmail = () => setEmails((list) => [...list, '']);
  const removeEmail = (i: number) =>
    setEmails((list) => {
      const next = list.filter((_, j) => j !== i);
      return next.length ? next : [''];
    });

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {state.error && (
        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">
          {state.message}
        </p>
      )}

      <Card>
        <CardContent className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Store</h3>
          <FormField
            label="Store name"
            htmlFor="storeName"
            required
            error={fe.storeName}
          >
            <Input
              id="storeName"
              name="storeName"
              defaultValue={defaultValues.storeName}
              required
            />
          </FormField>
          <FormField
            label="Currency"
            htmlFor="currency"
            hint="Shown across the storefront and on customer emails."
            error={fe.currency}
          >
            <Select
              id="currency"
              name="currency"
              defaultValue={defaultValues.currency}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Notification emails
            </h3>
            <p className="mt-1 text-xs text-muted">
              New orders and contact-form messages are sent to every address
              listed here.
            </p>
          </div>

          <div className="space-y-2">
            {emails.map((email, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  type="email"
                  name="adminEmails"
                  value={email}
                  onChange={(e) => setEmail(i, e.target.value)}
                  placeholder="admin@yourstore.com"
                  aria-label={`Notification email ${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeEmail(i)}
                  aria-label="Remove email"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-muted hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {fe.adminEmails && (
            <p className="text-xs text-danger">{fe.adminEmails[0]}</p>
          )}

          <Button type="button" variant="outline" size="sm" onClick={addEmail}>
            <Plus className="h-4 w-4" />
            Add email
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={pending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
