import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { CustomerLoginForm } from '@/components/store/customer-login-form';

export const metadata: Metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardContent className="space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-semibold text-foreground">Sign in</h1>
            <p className="text-sm text-muted">
              Access your orders and saved details.
            </p>
          </div>
          <CustomerLoginForm next={next} />
        </CardContent>
      </Card>
    </div>
  );
}
