import type { AdminUser } from '@prisma/client';
import { MobileNav } from './mobile-nav';
import { UserMenu } from './user-menu';

export function Topbar({ admin }: { admin: AdminUser }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/80 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-2">
        <MobileNav role={admin.role} />
        <span className="text-sm font-semibold text-foreground lg:hidden">Admin</span>
      </div>
      <UserMenu name={admin.name} email={admin.email} role={admin.role} />
    </header>
  );
}
