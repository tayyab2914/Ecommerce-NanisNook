import { z } from 'zod';

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, { error: 'Name is required.' })
    .max(150, { error: 'Name is too long.' }),
  slug: z
    .string()
    .max(150)
    .regex(/^[a-z0-9-]*$/, {
      error: 'Slug may only contain lowercase letters, numbers, and hyphens.',
    })
    .optional()
    .or(z.literal('')),
  description: z.string().max(2000).optional().or(z.literal('')),
  parentId: z.string().optional().or(z.literal('')),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export interface CategoryFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
  parentId: string;
}

export const EMPTY_CATEGORY_VALUES: CategoryFormValues = {
  name: '',
  slug: '',
  description: '',
  parentId: '',
};
