import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { VerifyEmail } from '@/components/store/verify-email';

export const metadata: Metadata = { title: 'Verify email' };
export const dynamic = 'force-dynamic';

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardContent className="space-y-6">
          <VerifyEmail token={token ?? ''} />
        </CardContent>
      </Card>
    </div>
  );
}
