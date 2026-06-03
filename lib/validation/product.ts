import { z } from 'zod';

export const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const;

export const productSchema = z.object({
  name: z
    .string()
    .min(1, { error: 'Name is required.' })
    .max(200, { error: 'Name is too long.' }),
  slug: z
    .string()
    .max(200)
    .regex(/^[a-z0-9-]*$/, {
      error: 'Slug may only contain lowercase letters, numbers, and hyphens.',
    })
    .optional()
    .or(z.literal('')),
  description: z.string().max(5000).optional().or(z.literal('')),
  status: z.enum(PRODUCT_STATUSES),
  basePrice: z.coerce
    .number({ error: 'Price must be a number.' })
    .min(0, { error: 'Price cannot be negative.' }),
  compareAtPrice: z.coerce
    .number()
    .min(0, { error: 'Compare-at price cannot be negative.' })
    .optional(),
  categoryId: z.string().optional().or(z.literal('')),
  sku: z.string().max(100).optional().or(z.literal('')),
  stock: z.coerce.number().int().min(0).optional(),
  metaTitle: z.string().max(200).optional().or(z.literal('')),
  metaDescription: z.string().max(500).optional().or(z.literal('')),
});

export type ProductInput = z.infer<typeof productSchema>;

export interface ProductFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

/** Plain, serializable shape for form default values (no Prisma Decimal objects). */
export interface ProductFormValues {
  name: string;
  slug: string;
  description: string;
  status: string;
  basePrice: string;
  compareAtPrice: string;
  categoryId: string;
  sku: string;
  stock: string;
  metaTitle: string;
  metaDescription: string;
}

export const EMPTY_PRODUCT_VALUES: ProductFormValues = {
  name: '',
  slug: '',
  description: '',
  status: 'DRAFT',
  basePrice: '',
  compareAtPrice: '',
  categoryId: '',
  sku: '',
  stock: '0',
  metaTitle: '',
  metaDescription: '',
};

export function statusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
