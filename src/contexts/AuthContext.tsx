// ============================================================
// NessaStay PMS — Auth Context (v2: Username + AES-256 + Password Change)
// ============================================================

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { AuthSession, User, Tenant, Property, ROLE_PERMISSIONS, ROLE_LABELS } from "@/lib/types/auth";
import {
  findUserByLogin,
  getTenantById,
  getPropertyById,
  MOCK_TENANTS,
  MOCK_PROPERTIES,
  MOCK_USERS,
} from "@/lib/mock-data/tenants";
import { encryptAES256, decryptAES256, DEFAULT_PASSWORD } from "@/lib/services/crypto-service";

interface AuthContextType {
  session: AuthSession | null;
  login: (loginId: string, password: string) => { success: boolean; error?: string; requiresPasswordChange?: boolean };
  logout: () => void;
  impersonateAs: (userId: string) => boolean;
  stopImpersonation: () => void;
  changePassword: (oldPass: string, newPass: string) => { success: boolean; error?: string };
  resetUserPassword: (userId: string) => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "nessastay-auth-session";

function buildSession(user: User, originalUser?: User): AuthSession | null {
  let tenant: Tenant | undefined;
  let property: Property | undefined;

  if (user.role === "super_admin") {
    tenant = {
      id: "saas",
      name: "NessaStay SaaS",
      slug: "nessastay",
      plan: "dynamic",
      createdAt: new Date("2025-01-01"),
      active: true,
    };
    property = {
      id: "saas",
      tenantId: "saas",
      name: "Plataforma NessaStay",
      address: "",
      city: "",
      country: "Colombia",
      phone: "",
      roomCount: 0,
      active: true,
    };
  } else {
    tenant = getTenantById(user.tenantId);
    property = getPropertyById(user.propertyId);
    if (!tenant || !property) return null;
  }

  return {
    user,
    tenant,
    property,
    isImpersonating: !!originalUser,
    originalUser,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const user = MOCK_USERS.find((u) => u.id === parsed.userId);
        if (user) {
          const originalUser = parsed.originalUserId
            ? MOCK_USERS.find((u) => u.id === parsed.originalUserId)
            : undefined;
          const s = buildSession(user, originalUser);
          if (s) {
            setSession(s);
            logPermissions(s);
          }
        }
      }
    } catch {
      // Ignore corrupted storage
    }
    setIsLoading(false);
  }, []);

  const persistSession = useCallback((s: AuthSession | null) => {
    if (s) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          userId: s.user.id,
          originalUserId: s.originalUser?.id || null,
        })
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  function logPermissions(s: AuthSession) {
    const permissions = ROLE_PERMISSIONS[s.user.role];
    const modules = permissions.map((p) => `${p.module} [${p.actions.join(",")}]`);
    console.log("═══════════════════════════════════════════════════════════");
    console.log(`🔐 RBAC — Usuario autenticado`);
    console.log(`   👤 ${s.user.firstName} ${s.user.lastName} (${s.user.username || s.user.email})`);
    console.log(`   🏷️ Rol: ${ROLE_LABELS[s.user.role]}`);
    console.log(`   🏨 Tenant: ${s.tenant.name}`);
    console.log(`   🏢 Propiedad: ${s.property.name}`);
    console.log(`   🔑 Debe cambiar contraseña: ${s.user.mustChangePassword ? "SÍ" : "No"}`);
    console.log(`   📊 Logins totales: ${s.user.loginCount}`);
    if (s.isImpersonating && s.originalUser) {
      console.log(`   🎭 IMPERSONANDO (original: ${s.originalUser.email})`);
    }
    console.log(`   📋 Permisos:`);
    modules.forEach((m) => console.log(`      • ${m}`));
    console.log("═══════════════════════════════════════════════════════════");
  }

  const login = useCallback(
    (loginId: string, password: string): { success: boolean; error?: string; requiresPasswordChange?: boolean } => {
      console.log("═══════════════════════════════════════════════════════════");
      console.log(`🔐 AUTH — Intento de login: "${loginId}"`);

      const user = findUserByLogin(loginId);
      if (!user) {
        console.log("   ❌ Usuario no encontrado");
        return { success: false, error: "Usuario no encontrado" };
      }

      if (user.password !== password) {
        console.log("   ❌ Contraseña incorrecta");
        return { success: false, error: "Contraseña incorrecta" };
      }
      if (!user.active) {
        console.log("   ❌ Cuenta desactivada");
        return { success: false, error: "Cuenta desactivada" };
      }

      // Increment login count
      user.loginCount = (user.loginCount || 0) + 1;
      console.log(`   ✅ Login exitoso (login #${user.loginCount})`);

      const s = buildSession(user);
      if (!s) {
        return { success: false, error: "Error de configuración del tenant" };
      }

      setSession(s);
      persistSession(s);
      logPermissions(s);

      // Check if password change is required
      if (user.mustChangePassword) {
        console.log("   ⚠️ MIDDLEWARE: Se requiere cambio de contraseña obligatorio");
        return { success: true, requiresPasswordChange: true };
      }

      return { success: true, requiresPasswordChange: false };
    },
    [persistSession]
  );

  const changePassword = useCallback(
    (oldPass: string, newPass: string): { success: boolean; error?: string } => {
      if (!session) return { success: false, error: "No hay sesión activa" };

      console.log("═══════════════════════════════════════════════════════════");
      console.log("🔑 AUTH — Cambio de contraseña");
      console.log(`   👤 Usuario: ${session.user.username}`);

      // Validate old password
      if (session.user.password !== oldPass) {
        console.log("   ❌ Contraseña actual incorrecta");
        return { success: false, error: "La contraseña actual es incorrecta" };
      }

      if (oldPass === newPass) {
        console.log("   ❌ La nueva contraseña no puede ser igual a la actual");
        return { success: false, error: "La nueva contraseña debe ser diferente" };
      }

      // Update password in mock data
      const user = MOCK_USERS.find((u) => u.id === session.user.id);
      if (!user) return { success: false, error: "Usuario no encontrado" };

      user.password = newPass;
      user.encryptedPassword = encryptAES256(newPass);
      user.mustChangePassword = false;

      console.log(`   ✅ Contraseña cambiada exitosamente`);
      console.log(`   🔒 Password cifrado almacenado: ${user.encryptedPassword.substring(0, 20)}...`);
      console.log("═══════════════════════════════════════════════════════════");

      // Update session
      const s = buildSession(user, session.originalUser);
      if (s) {
        setSession(s);
        persistSession(s);
      }

      return { success: true };
    },
    [session, persistSession]
  );

  const resetUserPassword = useCallback(
    (userId: string): boolean => {
      console.log("═══════════════════════════════════════════════════════════");
      console.log(`🔄 AUTH — Restablecimiento de credenciales para usuario: ${userId}`);

      const user = MOCK_USERS.find((u) => u.id === userId);
      if (!user) {
        console.log("   ❌ Usuario no encontrado");
        return false;
      }

      user.password = DEFAULT_PASSWORD;
      user.encryptedPassword = encryptAES256(DEFAULT_PASSWORD);
      user.mustChangePassword = true;

      console.log(`   ✅ Contraseña restablecida a default: "${DEFAULT_PASSWORD}"`);
      console.log(`   ⚠️ mustChangePassword = true (se forzará en el próximo login)`);
      console.log("═══════════════════════════════════════════════════════════");

      return true;
    },
    []
  );

  const logout = useCallback(() => {
    console.log("🚪 RBAC — Sesión cerrada");
    setSession(null);
    persistSession(null);
  }, [persistSession]);

  const impersonateAs = useCallback(
    (userId: string): boolean => {
      if (!session || session.user.role !== "super_admin") return false;
      const targetUser = MOCK_USERS.find((u) => u.id === userId);
      if (!targetUser) return false;

      const originalUser = session.originalUser || session.user;
      const s = buildSession(targetUser, originalUser);
      if (!s) return false;

      setSession(s);
      persistSession(s);
      logPermissions(s);
      return true;
    },
    [session, persistSession]
  );

  const stopImpersonation = useCallback(() => {
    if (!session?.originalUser) return;
    const s = buildSession(session.originalUser);
    if (!s) return;

    setSession(s);
    persistSession(s);
    logPermissions(s);
  }, [session, persistSession]);

  return (
    <AuthContext.Provider
      value={{
        session,
        login,
        logout,
        impersonateAs,
        stopImpersonation,
        changePassword,
        resetUserPassword,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
