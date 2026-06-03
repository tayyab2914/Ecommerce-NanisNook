import { requireCustomer } from '@/lib/auth/customer-session';
import { Card, CardContent } from '@/components/ui/card';

export const dynamic = 'force-dynamic';

export default async function AccountOverviewPage() {
  const customer = await requireCustomer();

  return (
    <Card>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted">Name</p>
          <p className="font-medium text-foreground">
            {customer.firstName} {customer.lastName}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted">Email</p>
          <p className="font-medium text-foreground">{customer.email}</p>
        </div>
        {customer.phone && (
          <div>
            <p className="text-sm text-muted">Phone</p>
            <p className="font-medium text-foreground">{customer.phone}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
