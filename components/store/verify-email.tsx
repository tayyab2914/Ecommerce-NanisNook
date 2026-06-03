'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { verifyEmailAction } from '@/app/(store)/account/actions';
import { Spinner } from '@/components/ui/spinner';
import { buttonClasses } from '@/components/ui/button';

type Status = 'verifying' | 'ok' | 'fail';

export function VerifyEmail({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>('verifying');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function run() {
      const result = await verifyEmailAction(token);
      setStatus(result.ok ? 'ok' : 'fail');
    }
    void run();
  }, [token]);

  if (status === 'verifying') {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <Spinner className="h-6 w-6 text-muted" />
        <p className="text-sm text-muted">Verifying…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">
        {status === 'ok' ? 'Your email is verified' : 'Verification failed'}
      </h1>
      <p className="text-sm text-muted">
        {status === 'ok'
          ? 'Your email address has been confirmed.'
          : 'This link is invalid or expired.'}
      </p>
      <Link href="/account" className={buttonClasses('primary', 'md')}>
        Go to your account
      </Link>
    </div>
  );
}
