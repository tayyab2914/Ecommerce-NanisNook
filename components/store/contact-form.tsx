'use client';

import { useActionState } from 'react';
import { submitContact } from '@/app/(store)/contact/actions';
import type { ContactFormState } from '@/lib/validation/contact';
import { Input, Textarea } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Button } from '@/components/ui/button';
import { Turnstile } from '@/components/security/turnstile';

const initialState: ContactFormState = {};

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initialState);
  const fe = state.fieldErrors ?? {};

  if (state.message) {
    return (
      <p className="rounded-md bg-success/10 px-3 py-3 text-sm text-success">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <FormField label="Name" htmlFor="name" required error={fe.name}>
        <Input id="name" name="name" required />
      </FormField>
      <FormField label="Email" htmlFor="email" required error={fe.email}>
        <Input id="email" name="email" type="email" required />
      </FormField>
      <FormField label="Message" htmlFor="message" required error={fe.message}>
        <Textarea id="message" name="message" rows={5} required />
      </FormField>
      <Turnstile />
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      <Button type="submit" loading={pending}>
        Send message
      </Button>
    </form>
  );
}
