'use server';

import { prisma } from '@/lib/prisma';
import {
  newsletterSchema,
  type NewsletterFormState,
} from '@/lib/validation/newsletter';

export async function subscribeNewsletter(
  _prev: NewsletterFormState,
  formData: FormData,
): Promise<NewsletterFormState> {
  const parsed = newsletterSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) return { error: 'Enter a valid email address.' };

  const email = parsed.data.email.toLowerCase();
  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email },
      update: {},
    });
  } catch {
    return { error: 'Could not subscribe right now. Please try again.' };
  }
  return { message: 'Thanks for subscribing!' };
}
