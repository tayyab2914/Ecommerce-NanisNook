import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { ForgotPasswordForm } from '@/components/store/forgot-password-form';

export const metadata: Metadata = { title: 'Forgot password' };
export const dynamic = 'force-dynamic';

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardContent className="space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-semibold text-foreground">
              Forgot your password?
            </h1>
            <p className="text-sm text-muted">
              Enter your email and we&apos;ll send you a reset link.
            </p>
          </div>
          <ForgotPasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
