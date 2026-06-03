import type { AdminRole } from '@prisma/client';

// Pure role helpers — safe to import in both client and server components.
// Higher number = more privileges.
export const ROLE_RANK: Record<AdminRole, number> = {
  STAFF: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
};

export function hasAtLeast(role: AdminRole, minimum: AdminRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minimum];
}

export function hasRole(role: AdminRole, ...allowed: AdminRole[]): boolean {
  return allowed.includes(role);
}
