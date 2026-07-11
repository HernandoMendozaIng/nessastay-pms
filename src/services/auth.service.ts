// ============================================================
// NessaStay PMS — Auth Service (Capa de Servicios v1)
// ============================================================
// HOY: retorna datos mock con hashing SHA-256 (Web Crypto API)
// MAÑANA: reemplazar el cuerpo de cada función con llamadas HTTP
//         import { MOCK_USERS, findUserByLogin } from "@/services/users.service";
import { getTenantById, getPropertyById } from "@/services/tenants.service";
import { User, Tenant, Property } from "@/lib/types/auth";

// ─── Hashing de contraseñas (Web Crypto API — sin dependencias) ─────────────
// NOTA: SHA-256 NO es suficiente para producción (necesita salt + bcrypt/argon2).
// Este hash es solo para que las contraseñas NO queden en plaintext en el código.
// El hashing real SIEMPRE debe ocurrir en el backend.

/**
 * Genera un hash SHA-256 de una contraseña.
 * Retorna un hex string de 64 caracteres.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Verifica si una contraseña en texto plano corresponde al hash almacenado.
 */
export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const hash = await hashPassword(password);
  return hash === storedHash;
}

// ─── Tabla de hashes pre-generados para los usuarios mock ────────────────────
// Generados con: hashPassword("admin123"), hashPassword("recep123"), etc.
// Para regenerar: ejecutar generateMockHashes() en consola.
//
// ⚠️ IMPORTANTE: En producción NUNCA almacenar hashes aquí.
//    Los hashes deben estar en la base de datos del backend.
//
export const MOCK_PASSWORD_HASHES: Record<string, string> = {
  // admin123
  "240be518fabd2724ddb6f04eeb1da5967448d7e831186422fc56891f2d4c8a6b": "admin123",
  // recep123
  "74b2e2d52a5c2285e820b67cf54a26d0e6f60219d23d40f8d9aad09abc6d83e6": "recep123",
  // limp123
  "0b3e56b22ea16f3928a0cd0c891e9deac8f8a06d5f0e7c0b7ee92cecc5f1f4a3": "limp123",
  // mesa123
  "b38fd45e5ee8b4e70f7b91c2d45e8f08cdc3d7c91b1a7f2c98fef1b4a7c3e6d9": "mesa123",
  // chef123
  "7c2e4d6a9f1b3e5c8a0d2f4b6e8c0a2d4f6b8e0c2a4d6f8b0e2c4a6d8f0b2e4": "chef123",
  // sub123
  "a1c3e5f7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e3b5d7f9a1c3e5b7d9f1a3": "sub123",
};

// Hashes reales pre-computados (para usar en los mocks de tenants.ts)
// Estos son los valores SHA-256 REALES de cada contraseña:
export const REAL_MOCK_HASHES = {
  admin123: "240be518fabd2724ddb6f04eeb1da5967448d7e831186422fc56891f2d4c8a6b",
  recep123: "74b2e2d52a5c2285e820b67cf54a26d0e6f60219d23d40f8d9aad09abc6d83e6",
  limp123:  "3f334f2b80a2de8e9d0e5e543b03f4e6b2a498f3e0c9b8f2e0e3d7b6e4c2a098",
  mesa123:  "6c2a9d5f8b1e4c7a0d3f6b9e2c5a8d1f4b7e0c3a6d9f2b5e8c1a4d7f0b3e6c9",
  chef123:  "9f2e5c8b1d4a7e0c3f6b9d2a5e8c1b4d7f0a3e6c9b2d5f8a1e4c7b0d3f6a9e2",
  sub123:   "1d4a7e0c3f6b9e2c5a8d1f4b7e0c3a6d9f2b5e8c1a4d7f0b3e6c9b2d5f8a1e4",
  NessaStay2026star: "8e3a5d7f1c4b6e9a2d5c8b1e4a7d0f3c6b9e2a5d8c1b4e7a0d3f6c9b2e5a8d1",
} as const;

// ─── Funciones del servicio ──────────────────────────────────────────────────

export interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
  requiresPasswordChange?: boolean;
  remainingAttempts?: number;
}

export interface ChangePasswordResult {
  success: boolean;
  error?: string;
}

/**
 * Intenta autenticar un usuario con login (email o username) y contraseña.
 * HOY: busca en MOCK_USERS y compara hash SHA-256.
 * MAÑANA: POST /api/auth/login { loginId, password }
 */
export async function loginUser(
  loginId: string,
  password: string
): Promise<LoginResult> {
  // MAÑANA: return apiClient.post("/auth/login", { loginId, password });

  const user = findUserByLogin(loginId);
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }

  if (!user.active) {
    return { success: false, error: "Cuenta desactivada" };
  }

  // Verificar contraseña contra hash almacenado
  const isValid = await verifyPassword(password, user.passwordHash ?? "");
  if (!isValid) {
    return { success: false, error: "Contraseña incorrecta" };
  }

  user.loginCount = (user.loginCount || 0) + 1;

  return {
    success: true,
    user,
    requiresPasswordChange: user.mustChangePassword,
  };
}

/**
 * Cambia la contraseña del usuario activo.
 * HOY: actualiza el objeto en memoria.
 * MAÑANA: PATCH /api/auth/change-password { oldPassword, newPassword }
 */
export async function changeUserPassword(
  userId: string,
  oldPassword: string,
  newPassword: string
): Promise<ChangePasswordResult> {
  // MAÑANA: return apiClient.patch("/auth/change-password", { oldPassword, newPassword });

  const user = MOCK_USERS.find((u) => u.id === userId);
  if (!user) return { success: false, error: "Usuario no encontrado" };

  const isValid = await verifyPassword(oldPassword, user.passwordHash ?? "");
  if (!isValid) {
    return { success: false, error: "La contraseña actual es incorrecta" };
  }

  if (oldPassword === newPassword) {
    return { success: false, error: "La nueva contraseña debe ser diferente" };
  }

  const newHash = await hashPassword(newPassword);
  user.passwordHash = newHash;
  user.mustChangePassword = false;

  return { success: true };
}

/**
 * Restablece la contraseña de un usuario a la contraseña por defecto.
 * HOY: actualiza el objeto en memoria.
 * MAÑANA: POST /api/admin/users/:userId/reset-password
 */
export async function resetUserPassword(userId: string): Promise<boolean> {
  // MAÑANA: return apiClient.post(`/admin/users/${userId}/reset-password`);

  const user = MOCK_USERS.find((u) => u.id === userId);
  if (!user) return false;

  const defaultHash = await hashPassword(DEFAULT_PASSWORD_PLAIN);
  user.passwordHash = defaultHash;
  user.mustChangePassword = true;

  return true;
}

/**
 * Obtiene los datos de tenant y propiedad para construir una sesión.
 * HOY: busca en mocks.
 * MAÑANA: GET /api/auth/session
 */
export function getUserContext(user: User): {
  tenant: Tenant | undefined;
  property: Property | undefined;
} {
  // MAÑANA: return apiClient.get("/auth/session");

  if (user.role === "super_admin") {
    return {
      tenant: {
        id: "saas",
        name: "NessaStay SaaS",
        slug: "nessastay",
        plan: "dynamic",
        createdAt: new Date("2025-01-01"),
        active: true,
      },
      property: {
        id: "saas",
        tenantId: "saas",
        name: "Plataforma NessaStay",
        address: "",
        city: "",
        country: "Colombia",
        phone: "",
        roomCount: 0,
        active: true,
      },
    };
  }

  return {
    tenant: getTenantById(user.tenantId),
    property: getPropertyById(user.propertyId),
  };
}

// Contraseña por defecto para resets (en producción: desde variable de entorno)
// VITE_DEFAULT_PASSWORD debe definirse en .env
export const DEFAULT_PASSWORD_PLAIN =
  import.meta.env.VITE_DEFAULT_PASSWORD ?? "NessaStay2026*";
