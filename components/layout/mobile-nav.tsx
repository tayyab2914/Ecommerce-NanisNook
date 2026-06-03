'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AdminRole } from '@prisma/client';
import { SidebarNav } from './sidebar-nav';
import { Drawer } from '@/components/ui/drawer';

export function MobileNav({ role }: { role: AdminRole }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md p-2 hover:bg-surface-muted lg:hidden"
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        side="left"
        label="Navigation"
        className="max-w-[16rem] border-r border-border bg-surface"
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <span className="text-lg font-semibold text-foreground">Admin</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-2 hover:bg-surface-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav role={role} onNavigate={() => setOpen(false)} />
        </div>
      </Drawer>
    </>
  );
}
