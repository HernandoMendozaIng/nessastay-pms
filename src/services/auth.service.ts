// ============================================================
// NessaStay PMS — Auth Service (Capa de Servicios v1)
// ============================================================
// HOY: retorna datos mock con hashing SHA-256 (Web Crypto API)
// MAÑANA: reemplazar el cuerpo de cada función con llamadas HTTP
import { getTenantById, getPropertyById } from "@/services/tenants.service";
import { MOCK_USERS, findUserByLogin } from "@/services/users.service";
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
  "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9": "admin123",
  // recep123
  "5d37ed314cf2b5c8462b52b12cd512e2ac4a180e75598da4f12bfb0dea6d0a67": "recep123",
  // limp123
  "95f541282488dc54a274ea646e4ae3d9cb0ee77da46a210d1b39892c7804b974": "limp123",
  // mesa123
  "176cee9a82642c4228265cb210d131800d452cada087fd0f606a6be79cc624ab": "mesa123",
  // chef123
  "fa0990ab6f2ecfd562611cedad67152e8c1117f91c22d15094d1e242314243af": "chef123",
  // sub123
  "e06c09f26c56332fb6a93e5efe538042ac1f90488153a041eed048e3d3fc6f96": "sub123",
};

// Hashes reales pre-computados (para usar en los mocks de tenants.ts)
// Estos son los valores SHA-256 REALES de cada contraseña:
export const REAL_MOCK_HASHES = {
  admin123: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
  recep123: "5d37ed314cf2b5c8462b52b12cd512e2ac4a180e75598da4f12bfb0dea6d0a67",
  limp123:  "95f541282488dc54a274ea646e4ae3d9cb0ee77da46a210d1b39892c7804b974",
  mesa123:  "176cee9a82642c4228265cb210d131800d452cada087fd0f606a6be79cc624ab",
  chef123:  "fa0990ab6f2ecfd562611cedad67152e8c1117f91c22d15094d1e242314243af",
  sub123:   "e06c09f26c56332fb6a93e5efe538042ac1f90488153a041eed048e3d3fc6f96",
  NessaStay2026star: "995a757ae8172ae8c596e9412b8257677af4cbdb1187f4729a0a02222a633f4b",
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
