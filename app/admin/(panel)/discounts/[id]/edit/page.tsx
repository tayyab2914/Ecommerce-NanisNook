import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/rbac';
import { hasAtLeast } from '@/lib/auth/roles';
import { getDiscountById } from '@/lib/data/discounts';
import { toNumber } from '@/lib/utils/money';
import type { DiscountFormValues } from '@/lib/validation/discount';
import { PageHeader } from '@/components/layout/page-header';
import { DiscountForm } from '@/components/discounts/discount-form';

export const metadata: Metadata = { title: 'Edit discount · Admin' };
export const dynamic = 'force-dynamic';

function toDateInput(d: Date | null): string {
  return d ? d.toISOString().slice(0, 10) : '';
}

export default async function EditDiscountPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  if (!hasAtLeast(admin.role, 'ADMIN')) redirect('/admin/dashboard');

  const { id } = await params;
  const discount = await getDiscountById(id);
  if (!discount) notFound();

  const defaultValues: DiscountFormValues = {
    code: discount.code,
    type: discount.type,
    value: String(toNumber(discount.value)),
    minOrderAmount:
      discount.minOrderAmount != null
        ? String(toNumber(discount.minOrderAmount))
        : '',
    usageLimit: discount.usageLimit != null ? String(discount.usageLimit) : '',
    perCustomerLimit:
      discount.perCustomerLimit != null
        ? String(discount.perCustomerLimit)
        : '',
    startsAt: toDateInput(discount.startsAt),
    expiresAt: toDateInput(discount.expiresAt),
    isActive: discount.isActive,
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Edit discount" description={discount.code} />
      <DiscountForm
        mode="edit"
        discountId={discount.id}
        defaultValues={defaultValues}
      />
    </div>
  );
}
