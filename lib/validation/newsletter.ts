import { z } from 'zod';

export const newsletterSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
});

export interface NewsletterFormState {
  error?: string;
  message?: string;
}
