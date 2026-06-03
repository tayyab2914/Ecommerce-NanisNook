'use server';

import { z } from 'zod';
import { sendContactEmail } from '@/lib/email';
import { getSettings } from '@/lib/data/settings';
import { verifyCaptcha, captchaToken } from '@/lib/security/captcha';
import { contactSchema, type ContactFormState } from '@/lib/validation/contact';

export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    message: formData.get('message'),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const d = parsed.data;

  if (!(await verifyCaptcha(captchaToken(formData)))) {
    return { error: 'Captcha verification failed. Please try again.' };
  }

  // Prefer the admin-configured recipients; fall back to env for older setups.
  const settings = await getSettings();
  const envFallback = process.env.CONTACT_EMAIL ?? process.env.SMTP_USER ?? '';
  const recipients =
    settings.adminEmails.length > 0
      ? settings.adminEmails
      : envFallback
        ? [envFallback]
        : [];

  await sendContactEmail(recipients, d);

  return { message: "Thanks for reaching out — we'll get back to you soon." };
}
