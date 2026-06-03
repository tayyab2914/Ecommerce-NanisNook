'use client';

import { useActionState } from 'react';
import {
  performPasswordReset,
  type ResetFormState,
} from '@/app/(store)/account/reset-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';

const initialState: ResetFormState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(
    performPasswordReset,
    initialState,
  );
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormField
        label="New password"
        htmlFor="password"
        hint="At least 8 characters."
        error={fe.password ?? fe.token}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
      </FormField>
      {state.error && (
        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" loading={pending}>
        Reset password
      </Button>
    </form>
  );
}
