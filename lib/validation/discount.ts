import { z } from 'zod';

export const DISCOUNT_TYPES = ['PERCENTAGE', 'FIXED_AMOUNT'] as const;

export const discountSchema = z
  .object({
    code: z
      .string()
      .min(1, { error: 'Code is required.' })
      .max(50, { error: 'Code is too long.' })
      .regex(/^[A-Za-z0-9_-]+$/, {
        error: 'Code may only contain letters, numbers, hyphens, and underscores.',
      }),
    type: z.enum(DISCOUNT_TYPES),
    value: z.coerce
      .number({ error: 'Value must be a number.' })
      .gt(0, { error: 'Value must be greater than 0.' }),
    minOrderAmount: z.coerce.number().min(0).optional(),
    usageLimit: z.coerce.number().int().min(1).optional(),
    perCustomerLimit: z.coerce.number().int().min(1).optional(),
    startsAt: z.string().optional().or(z.literal('')),
    expiresAt: z.string().optional().or(z.literal('')),
    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'PERCENTAGE' && data.value > 100) {
      ctx.addIssue({
        code: 'custom',
        message: 'Percentage cannot exceed 100.',
        path: ['value'],
      });
    }
    if (
      data.startsAt &&
      data.expiresAt &&
      new Date(data.startsAt) > new Date(data.expiresAt)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Expiry must be after the start date.',
        path: ['expiresAt'],
      });
    }
  });

export type DiscountInput = z.infer<typeof discountSchema>;

export interface DiscountFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export interface DiscountFormValues {
  code: string;
  type: string;
  value: string;
  minOrderAmount: string;
  usageLimit: string;
  perCustomerLimit: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export const EMPTY_DISCOUNT_VALUES: DiscountFormValues = {
  code: '',
  type: 'PERCENTAGE',
  value: '',
  minOrderAmount: '',
  usageLimit: '',
  perCustomerLimit: '',
  startsAt: '',
  expiresAt: '',
  isActive: true,
};

export function discountTypeLabel(type: string): string {
  return type === 'PERCENTAGE' ? 'Percentage' : 'Fixed amount';
}

export function formatDiscountValue(type: string, value: number): string {
  return type === 'PERCENTAGE'
    ? `${value}%`
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(value);
}

export type DiscountStatus = 'active' | 'scheduled' | 'expired' | 'inactive';

export function getDiscountStatus(
  d: { isActive: boolean; startsAt: Date | null; expiresAt: Date | null },
  now: Date,
): DiscountStatus {
  if (!d.isActive) return 'inactive';
  if (d.expiresAt && d.expiresAt < now) return 'expired';
  if (d.startsAt && d.startsAt > now) return 'scheduled';
  return 'active';
}
