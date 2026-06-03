import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Sign in · Admin',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-semibold text-foreground">Admin sign in</h1>
          <p className="text-sm text-muted">
            Enter your credentials to access the dashboard.
          </p>
        </div>
        <LoginForm next={next} />
      </CardContent>
    </Card>
  );
}
