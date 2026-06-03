import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Boxes,
  BadgePercent,
  Settings,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { AdminRole } from '@prisma/client';

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  minRole?: AdminRole;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
  { label: 'Discounts', href: '/admin/discounts', icon: BadgePercent, minRole: 'ADMIN' },
  { label: 'Settings', href: '/admin/settings', icon: Settings, minRole: 'ADMIN' },
];
