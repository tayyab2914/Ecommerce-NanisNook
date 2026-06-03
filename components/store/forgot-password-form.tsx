'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import {
  requestPasswordReset,
  type ResetFormState,
} from '@/app/(store)/account/reset-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';

const initialState: ResetFormState = {};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialState,
  );
  const fe = state.fieldErrors ?? {};

  if (state.message) {
    return (
      <div className="space-y-4">
        <p className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">
          {state.message}
        </p>
        <p className="text-center text-sm text-muted">
          <Link
            href="/account/login"
            className="font-medium text-foreground hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <FormField label="Email" htmlFor="email" error={fe.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </FormField>
      {state.error && (
        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" loading={pending}>
        Send reset link
      </Button>
      <p className="text-center text-sm text-muted">
        Remembered it?{' '}
        <Link
          href="/account/login"
          className="font-medium text-foreground hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
