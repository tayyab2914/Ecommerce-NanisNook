'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { registerAction } from '@/app/(store)/account/actions';
import type { CustomerAuthFormState } from '@/lib/validation/customer-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Turnstile } from '@/components/security/turnstile';

const initialState: CustomerAuthFormState = {};

export function CustomerRegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState,
  );
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="First name" htmlFor="firstName" error={fe.firstName}>
          <Input id="firstName" name="firstName" required />
        </FormField>
        <FormField label="Last name" htmlFor="lastName" error={fe.lastName}>
          <Input id="lastName" name="lastName" required />
        </FormField>
      </div>
      <FormField label="Email" htmlFor="email" error={fe.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </FormField>
      <FormField label="Phone" htmlFor="phone" error={fe.phone}>
        <Input id="phone" name="phone" />
      </FormField>
      <FormField
        label="Password"
        htmlFor="password"
        hint="At least 8 characters."
        error={fe.password}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
      </FormField>
      <Turnstile />
      {state.error && (
        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" loading={pending}>
        Create account
      </Button>
      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/account/login" className="font-medium text-foreground hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
