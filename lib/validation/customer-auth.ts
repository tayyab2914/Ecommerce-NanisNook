import { z } from 'zod';

export const customerRegisterSchema = z.object({
  firstName: z
    .string()
    .min(1, { error: 'First name is required.' })
    .max(100),
  lastName: z.string().min(1, { error: 'Last name is required.' }).max(100),
  email: z.email({ error: 'Enter a valid email address.' }),
  password: z
    .string()
    .min(8, { error: 'Password must be at least 8 characters.' })
    .max(200),
  phone: z.string().max(40).optional().or(z.literal('')),
});

export const customerLoginSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
  password: z.string().min(1, { error: 'Password is required.' }),
});

export interface CustomerAuthFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}
