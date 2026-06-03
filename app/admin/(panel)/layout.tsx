import { ShoppingBag } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/rbac';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { Topbar } from '@/components/layout/topbar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: the proxy gate already redirects, but we re-verify here.
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <ShoppingBag className="h-5 w-5 text-primary" />
          <span className="text-lg font-semibold text-foreground">Admin</span>
        </div>
        <SidebarNav role={admin.role} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar admin={admin} />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
