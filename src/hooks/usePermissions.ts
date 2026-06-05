// ============================================================
// NessaStay PMS — usePermissions Hook
// ============================================================

import { useAuth } from "@/contexts/AuthContext";
import { AppModule, PermissionAction, ROLE_PERMISSIONS, UserRole } from "@/lib/types/auth";

export function usePermissions() {
  const { session } = useAuth();

  const currentRole: UserRole | null = session?.user.role ?? null;

  /**
   * Check if the current user can perform a specific action on a module.
   * Super-admin in impersonation mode uses the impersonated user's permissions.
   */
  function can(module: AppModule, action: PermissionAction = "read"): boolean {
    if (!currentRole) return false;

    const permissions = ROLE_PERMISSIONS[currentRole];
    if (!permissions) return false;

    const modulePerm = permissions.find((p) => p.module === module);
    if (!modulePerm) return false;

    return modulePerm.actions.includes(action);
  }

  /**
   * Check if the current user has one of the specified roles.
   */
  function hasRole(...roles: UserRole[]): boolean {
    if (!currentRole) return false;
    return roles.includes(currentRole);
  }

  /**
   * Check if the current user has access to any of the given modules.
   */
  function canAccessAny(...modules: AppModule[]): boolean {
    return modules.some((m) => can(m, "read"));
  }

  /**
   * Returns all modules the current user has read access to.
   */
  function accessibleModules(): AppModule[] {
    if (!currentRole) return [];
    const perms = ROLE_PERMISSIONS[currentRole];
    return perms.filter((p) => p.actions.includes("read")).map((p) => p.module);
  }

  return {
    can,
    hasRole,
    canAccessAny,
    accessibleModules,
    currentRole,
    isAuthenticated: !!session,
    isSuperAdmin: currentRole === "super_admin",
    isAdmin: currentRole === "tenant_admin" || currentRole === "sub_admin",
    isOperational: currentRole === "receptionist" || currentRole === "housekeeper" || currentRole === "waiter" || currentRole === "chef",
  };
}
