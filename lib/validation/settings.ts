import { z } from 'zod';

/** Currencies offered in the admin settings selector. */
export const CURRENCIES = [
  { code: 'USD', label: 'US Dollar (USD $)' },
  { code: 'EUR', label: 'Euro (EUR €)' },
  { code: 'GBP', label: 'British Pound (GBP £)' },
  { code: 'PKR', label: 'Pakistani Rupee (PKR ₨)' },
  { code: 'INR', label: 'Indian Rupee (INR ₹)' },
  { code: 'AED', label: 'UAE Dirham (AED)' },
  { code: 'SAR', label: 'Saudi Riyal (SAR)' },
  { code: 'CAD', label: 'Canadian Dollar (CAD $)' },
  { code: 'AUD', label: 'Australian Dollar (AUD $)' },
  { code: 'JPY', label: 'Japanese Yen (JPY ¥)' },
  { code: 'CNY', label: 'Chinese Yuan (CNY ¥)' },
  { code: 'BDT', label: 'Bangladeshi Taka (BDT ৳)' },
  { code: 'NGN', label: 'Nigerian Naira (NGN ₦)' },
  { code: 'ZAR', label: 'South African Rand (ZAR R)' },
  { code: 'TRY', label: 'Turkish Lira (TRY ₺)' },
  { code: 'BRL', label: 'Brazilian Real (BRL R$)' },
] as const;

export const CURRENCY_CODES: string[] = CURRENCIES.map((c) => c.code);

export const settingsSchema = z.object({
  storeName: z
    .string()
    .min(1, { error: 'Store name is required.' })
    .max(100, { error: 'Store name is too long.' }),
  currency: z
    .string()
    .refine((c) => CURRENCY_CODES.includes(c), {
      error: 'Choose a supported currency.',
    }),
  adminEmails: z
    .array(z.email({ error: 'Enter valid email addresses.' }))
    .max(20, { error: 'At most 20 notification emails.' }),
});

export interface SettingsFormState {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}
