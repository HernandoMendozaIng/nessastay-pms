// ============================================================
// NessaStay PMS — Auth Context (v3: Service Layer + Session Expiry + Rate Limiting)
// ============================================================
// Cambios vs v2:
//  - Usa auth.service.ts en lugar de comparación directa de contraseñas
//  - Sesión expira después de SESSION_DURATION_HOURS horas
//  - Rate limiting: bloqueo tras MAX_LOGIN_ATTEMPTS intentos fallidos
//  - Contraseñas NO se comparan en plaintext
// ============================================================

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { AuthSession, User, Tenant, Property, ROLE_PERMISSIONS, ROLE_LABELS } from "@/lib/types/auth";
import { MOCK_USERS } from "@/services/users.service";
import {
  loginUser,
  changeUserPassword,
  resetUserPassword as resetPasswordInService,
  getUserContext,
  DEFAULT_PASSWORD_PLAIN,
} from "@/services/auth.service";

// ─── Configuración de seguridad ──────────────────────────────────────────────
/** Horas antes de que la sesión expire automáticamente */
const SESSION_DURATION_HOURS = 8;
/** Intentos fallidos antes del bloqueo temporal */
const MAX_LOGIN_ATTEMPTS = 5;
/** Minutos de bloqueo tras exceder MAX_LOGIN_ATTEMPTS */
const LOCKOUT_MINUTES = 15;

// ─── Tipos ───────────────────────────────────────────────────────────────────

interface AuthContextType {
  session: AuthSession | null;
  login: (loginId: string, password: string) => Promise<{ success: boolean; error?: string; requiresPasswordChange?: boolean }>;
  logout: () => void;
  impersonateAs: (userId: string) => boolean;
  stopImpersonation: () => void;
  changePassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; error?: string }>;
  resetUserPassword: (userId: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ─── Claves de almacenamiento ─────────────────────────────────────────────────
const STORAGE_KEY = "nessastay-auth-session";
const ATTEMPTS_KEY = "nessastay-login-attempts";

// ─── Helpers de sesión ────────────────────────────────────────────────────────

interface PersistedSession {
  userId: string;
  originalUserId: string | null;
  /** Timestamp Unix (ms) de cuando se creó la sesión */
  createdAt: number;
}

interface LoginAttempts {
  count: number;
  lockedUntil?: number;
}

function isSessionExpired(createdAt: number): boolean {
  const expiryMs = SESSION_DURATION_HOURS * 60 * 60 * 1000;
  return Date.now() - createdAt > expiryMs;
}

function getLoginAttempts(loginId: string): LoginAttempts {
  try {
    const stored = sessionStorage.getItem(`${ATTEMPTS_KEY}-${loginId}`);
    return stored ? JSON.parse(stored) : { count: 0 };
  } catch {
    return { count: 0 };
  }
}

function setLoginAttempts(loginId: string, attempts: LoginAttempts) {
  sessionStorage.setItem(`${ATTEMPTS_KEY}-${loginId}`, JSON.stringify(attempts));
}

function clearLoginAttempts(loginId: string) {
  sessionStorage.removeItem(`${ATTEMPTS_KEY}-${loginId}`);
}

// ─── Construcción de sesión ───────────────────────────────────────────────────

function buildSession(user: User, originalUser?: User): AuthSession | null {
  const { tenant, property } = getUserContext(user);

  if (!tenant || !property) return null;

  return {
    user,
    tenant: tenant as Tenant,
    property: property as Property,
    isImpersonating: !!originalUser,
    originalUser,
  };
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hidratar sesión desde localStorage (con validación de expiración)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: PersistedSession = JSON.parse(stored);

        // Verificar expiración
        if (isSessionExpired(parsed.createdAt)) {
          console.log("🔐 AUTH — Sesión expirada, cerrando sesión automáticamente");
          localStorage.removeItem(STORAGE_KEY);
        } else {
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
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setIsLoading(false);
  }, []);

  const persistSession = useCallback((s: AuthSession | null) => {
    if (s) {
      const data: PersistedSession = {
        userId: s.user.id,
        originalUserId: s.originalUser?.id ?? null,
        createdAt: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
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
    console.log(`   ⏱️ Sesión expira en: ${SESSION_DURATION_HOURS}h`);
    console.log(`   📋 Permisos:`);
    modules.forEach((m) => console.log(`      • ${m}`));
    console.log("═══════════════════════════════════════════════════════════");
  }

  // ─── Login con rate limiting ────────────────────────────────────────────────

  const login = useCallback(
    async (loginId: string, password: string): Promise<{ success: boolean; error?: string; requiresPasswordChange?: boolean }> => {
      console.log("═══════════════════════════════════════════════════════════");
      console.log(`🔐 AUTH — Intento de login: "${loginId}"`);

      // Verificar bloqueo por intentos fallidos
      const attempts = getLoginAttempts(loginId);
      if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
        const remainingMin = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
        console.log(`   🚫 Cuenta bloqueada. Reintentar en ${remainingMin} minutos.`);
        return {
          success: false,
          error: `Demasiados intentos fallidos. Intenta de nuevo en ${remainingMin} minuto(s).`,
        };
      }

      const result = await loginUser(loginId, password);

      if (!result.success || !result.user) {
        // Registrar intento fallido
        const newCount = (attempts.count || 0) + 1;
        const newAttempts: LoginAttempts = { count: newCount };

        if (newCount >= MAX_LOGIN_ATTEMPTS) {
          newAttempts.lockedUntil = Date.now() + LOCKOUT_MINUTES * 60 * 1000;
          console.log(`   🚫 ${MAX_LOGIN_ATTEMPTS} intentos fallidos — cuenta bloqueada ${LOCKOUT_MINUTES} min`);
        } else {
          console.log(`   ⚠️ Intento fallido ${newCount}/${MAX_LOGIN_ATTEMPTS}`);
        }

        setLoginAttempts(loginId, newAttempts);
        return { success: false, error: result.error };
      }

      // Login exitoso — limpiar intentos
      clearLoginAttempts(loginId);

      const s = buildSession(result.user);
      if (!s) {
        return { success: false, error: "Error de configuración del tenant" };
      }

      setSession(s);
      persistSession(s);
      logPermissions(s);

      console.log(`   ✅ Login exitoso (login #${result.user.loginCount})`);
      console.log("═══════════════════════════════════════════════════════════");

      return {
        success: true,
        requiresPasswordChange: result.requiresPasswordChange,
      };
    },
    [persistSession]
  );

  // ─── Cambio de contraseña ────────────────────────────────────────────────────

  const changePassword = useCallback(
    async (oldPass: string, newPass: string): Promise<{ success: boolean; error?: string }> => {
      if (!session) return { success: false, error: "No hay sesión activa" };

      console.log("═══════════════════════════════════════════════════════════");
      console.log("🔑 AUTH — Cambio de contraseña");
      console.log(`   👤 Usuario: ${session.user.username}`);

      const result = await changeUserPassword(session.user.id, oldPass, newPass);

      if (!result.success) {
        console.log(`   ❌ ${result.error}`);
        console.log("═══════════════════════════════════════════════════════════");
        return result;
      }

      console.log(`   ✅ Contraseña cambiada exitosamente (hash actualizado)`);
      console.log("═══════════════════════════════════════════════════════════");

      // Actualizar sesión con el usuario actualizado
      const updatedUser = MOCK_USERS.find((u) => u.id === session.user.id);
      if (updatedUser) {
        const s = buildSession(updatedUser, session.originalUser);
        if (s) {
          setSession(s);
          persistSession(s);
        }
      }

      return { success: true };
    },
    [session, persistSession]
  );

  // ─── Reset de contraseña ────────────────────────────────────────────────────

  const resetUserPassword = useCallback(async (userId: string): Promise<boolean> => {
    console.log("═══════════════════════════════════════════════════════════");
    console.log(`🔄 AUTH — Restablecimiento de credenciales para usuario: ${userId}`);

    const success = await resetPasswordInService(userId);

    if (success) {
      console.log(`   ✅ Contraseña restablecida a default (hash actualizado)`);
      console.log(`   ⚠️ VITE_DEFAULT_PASSWORD = "${DEFAULT_PASSWORD_PLAIN}"`);
      console.log(`   ⚠️ mustChangePassword = true`);
    } else {
      console.log("   ❌ Usuario no encontrado");
    }

    console.log("═══════════════════════════════════════════════════════════");
    return success;
  }, []);

  // ─── Logout ─────────────────────────────────────────────────────────────────

  const logout = useCallback(() => {
    console.log("🚪 RBAC — Sesión cerrada");
    setSession(null);
    persistSession(null);
  }, [persistSession]);

  // ─── Impersonación ───────────────────────────────────────────────────────────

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
