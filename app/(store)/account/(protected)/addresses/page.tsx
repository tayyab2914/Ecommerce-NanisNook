import { requireCustomer } from '@/lib/auth/customer-session';
import { prisma } from '@/lib/prisma';
import { AddressManager, type AddressView } from '@/components/store/address-manager';

export const dynamic = 'force-dynamic';

export default async function AddressesPage() {
  const customer = await requireCustomer();

  const addresses = await prisma.address.findMany({
    where: { customerId: customer.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });

  const view: AddressView[] = addresses.map((a) => ({
    id: a.id,
    type: a.type,
    line1: a.line1,
    line2: a.line2,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
    isDefault: a.isDefault,
  }));

  return <AddressManager addresses={view} />;
}
