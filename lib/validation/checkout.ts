import { z } from 'zod';

export const checkoutSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
  firstName: z.string().min(1, { error: 'First name is required.' }).max(100),
  lastName: z.string().min(1, { error: 'Last name is required.' }).max(100),
  phone: z.string().max(40).optional().or(z.literal('')),
  line1: z.string().min(1, { error: 'Address is required.' }).max(200),
  line2: z.string().max(200).optional().or(z.literal('')),
  city: z.string().min(1, { error: 'City is required.' }).max(100),
  state: z.string().max(100).optional().or(z.literal('')),
  postalCode: z.string().min(1, { error: 'Postal code is required.' }).max(20),
  country: z.string().min(1, { error: 'Country is required.' }).max(100),
  couponCode: z.string().max(50).optional().or(z.literal('')),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export interface CheckoutFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  orderNumber?: string;
}
