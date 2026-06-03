import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().min(1, { error: 'Name is required.' }).max(120),
  email: z.email({ error: 'Enter a valid email address.' }),
  message: z.string().min(1, { error: 'Message is required.' }).max(4000),
});

export interface ContactFormState {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}
