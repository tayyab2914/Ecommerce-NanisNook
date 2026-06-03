import 'server-only';
import { redirect } from 'next/navigation';
import type { AdminRole, AdminUser } from '@prisma/client';
import { getCurrentAdmin } from './session';
import { hasAtLeast } from './roles';

export { ROLE_RANK, hasAtLeast, hasRole } from './roles';

/** Ensures an authenticated admin in a server component / action, else redirects to login. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

/** Ensures the current admin meets a minimum role, else throws (use in actions/data layer). */
export async function requireRole(minimum: AdminRole): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (!hasAtLeast(admin.role, minimum)) {
    throw new Error(
      'Forbidden: you do not have permission to perform this action.',
    );
  }
  return admin;
}
