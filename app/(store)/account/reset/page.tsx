import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { ResetPasswordForm } from '@/components/store/reset-password-form';

export const metadata: Metadata = { title: 'Reset password' };
export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardContent className="space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-semibold text-foreground">
              Choose a new password
            </h1>
            <p className="text-sm text-muted">
              Enter a new password for your account.
            </p>
          </div>
          <ResetPasswordForm token={token ?? ''} />
        </CardContent>
      </Card>
    </div>
  );
}
