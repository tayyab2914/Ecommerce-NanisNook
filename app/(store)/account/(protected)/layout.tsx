import Link from 'next/link';
import { requireCustomer } from '@/lib/auth/customer-session';
import { logoutAction } from '@/app/(store)/account/actions';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireCustomer();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">My account</h1>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-sm text-muted hover:text-foreground"
          >
            Sign out
          </button>
        </form>
      </div>
      <nav className="mb-6 flex gap-6 border-b border-border text-sm font-medium text-muted">
        <Link href="/account" className="-mb-px border-b-2 border-transparent pb-2 hover:text-foreground">
          Overview
        </Link>
        <Link href="/account/orders" className="-mb-px border-b-2 border-transparent pb-2 hover:text-foreground">
          Orders
        </Link>
        <Link href="/account/addresses" className="-mb-px border-b-2 border-transparent pb-2 hover:text-foreground">
          Addresses
        </Link>
      </nav>
      {children}
    </div>
  );
}
