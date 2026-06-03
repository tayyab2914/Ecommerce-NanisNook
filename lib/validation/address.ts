import { z } from 'zod';

export const addressSchema = z.object({
  line1: z.string().min(1, { error: 'Address is required.' }).max(200),
  line2: z.string().max(200).optional().or(z.literal('')),
  city: z.string().min(1, { error: 'City is required.' }).max(100),
  state: z.string().max(100).optional().or(z.literal('')),
  postalCode: z.string().min(1, { error: 'Postal code is required.' }).max(20),
  country: z.string().min(1, { error: 'Country is required.' }).max(100),
  type: z.enum(['SHIPPING', 'BILLING']),
  isDefault: z.coerce.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

export interface AddressFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export interface AddressFormValues {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type: 'SHIPPING' | 'BILLING';
  isDefault: boolean;
}

export const EMPTY_ADDRESS_VALUES: AddressFormValues = {
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  type: 'SHIPPING',
  isDefault: false,
};
