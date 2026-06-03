import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/rbac';
import { hasAtLeast } from '@/lib/auth/roles';
import { EMPTY_DISCOUNT_VALUES } from '@/lib/validation/discount';
import { PageHeader } from '@/components/layout/page-header';
import { DiscountForm } from '@/components/discounts/discount-form';

export const metadata: Metadata = { title: 'New discount · Admin' };
export const dynamic = 'force-dynamic';

export default async function NewDiscountPage() {
  const admin = await requireAdmin();
  if (!hasAtLeast(admin.role, 'ADMIN')) redirect('/admin/dashboard');

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New discount" description="Create a coupon code." />
      <DiscountForm mode="create" defaultValues={EMPTY_DISCOUNT_VALUES} />
    </div>
  );
}
