import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { CustomerRegisterForm } from '@/components/store/customer-register-form';

export const metadata: Metadata = { title: 'Create account' };
export const dynamic = 'force-dynamic';

export default function CustomerRegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardContent className="space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-semibold text-foreground">
              Create your account
            </h1>
            <p className="text-sm text-muted">
              Track orders and check out faster.
            </p>
          </div>
          <CustomerRegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}
