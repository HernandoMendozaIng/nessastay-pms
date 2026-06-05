// ============================================================
// NessaStay PMS — RoleGuard (Conditional Rendering by Role)
// ============================================================

import { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/lib/types/auth";

interface RoleGuardProps {
  /** Roles allowed to see the children */
  roles: UserRole[];
  children: ReactNode;
  /** Optional fallback UI when role doesn't match */
  fallback?: ReactNode;
}

/**
 * Conditionally renders children only if the current user's role
 * matches one of the specified roles.
 * 
 * Usage:
 * ```tsx
 * <RoleGuard roles={['tenant_admin', 'sub_admin']}>
 *   <AdminOnlyButton />
 * </RoleGuard>
 * ```
 */
export function RoleGuard({ roles, children, fallback = null }: RoleGuardProps) {
  const { session } = useAuth();
  
  if (!session) return <>{fallback}</>;
  if (!roles.includes(session.user.role)) return <>{fallback}</>;
  
  return <>{children}</>;
}
