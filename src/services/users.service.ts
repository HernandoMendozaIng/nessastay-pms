// ============================================================
// NessaStay PMS — Users Service (Capa de Servicios v1)
// ============================================================
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
// ============================================================

import { User } from "@/lib/types/auth";
import { generateUsername } from "@/lib/services/crypto-service";

// SHA-256 inline para evitar dependencia circular con auth.service
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Pre-computed SHA-256 hashes for mock passwords
const HASHES = {
  admin123: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
  recep123: "5d37ed314cf2b5c8462b52b12cd512e2ac4a180e75598da4f12bfb0dea6d0a67",
  limp123:  "95f541282488dc54a274ea646e4ae3d9cb0ee77da46a210d1b39892c7804b974",
  mesa123:  "176cee9a82642c4228265cb210d131800d452cada087fd0f606a6be79cc624ab",
  chef123:  "fa0990ab6f2ecfd562611cedad67152e8c1117f91c22d15094d1e242314243af",
  sub123:   "e06c09f26c56332fb6a93e5efe538042ac1f90488153a041eed048e3d3fc6f96",
};

function mkUser(
  id: string, tenantId: string, propertyId: string,
  email: string, passwordKey: keyof typeof HASHES,
  firstName: string, lastName: string, docNumber: string,
  role: User["role"], avatarSkin: string, primaryColor: string,
  active: boolean, createdAt: Date,
  mustChangePassword = false, loginCount = 5
): User {
  return {
    id, tenantId, propertyId, email,
    username: generateUsername(firstName, lastName, docNumber),
    docNumber,
    passwordHash: HASHES[passwordKey],
    mustChangePassword,
    loginCount,
    firstName, lastName, role, avatarSkin, primaryColor,
    active, createdAt,
  };
}

// ── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_USERS: User[] = [
  // === SUPER ADMIN (SaaS Developer) ===
  {
    id: "u0", tenantId: "", propertyId: "",
    email: "dev@nessastay.com",
    username: "dev",
    docNumber: "10203040",
    passwordHash: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
    mustChangePassword: false, loginCount: 100,
    firstName: "Carlos", lastName: "NessaDev", role: "super_admin",
    avatarSkin: "m1", primaryColor: "265 83% 57%", active: true, createdAt: new Date("2025-01-01"),
  },

  // === TENANT 1: Hoteles del Caribe ===
  mkUser("u1", "t1", "p1", "admin@hotelcaribe.com", "admin123",
    "María", "Rodríguez", "52345678",
    "tenant_admin", "f1", "215 90% 56%", true, new Date("2025-06-01"), false, 50),

  mkUser("u2", "t1", "p1", "recepcion@hotelcaribe.com", "recep123",
    "Ana", "Martínez", "63456789",
    "receptionist", "f2", "215 90% 56%", true, new Date("2025-07-01"), false, 30),

  mkUser("u3", "t1", "p1", "limpieza@hotelcaribe.com", "limp123",
    "Rosa", "Díaz", "74567890",
    "housekeeper", "f3", "152 60% 42%", true, new Date("2025-07-15"), false, 20),

  mkUser("u4", "t1", "p1", "mesero@hotelcaribe.com", "mesa123",
    "Pedro", "López", "85678901",
    "waiter", "m2", "25 95% 53%", true, new Date("2025-08-01"), false, 15),

  mkUser("u5", "t1", "p1", "chef@hotelcaribe.com", "chef123",
    "Diego", "Herrera", "96789012",
    "chef", "p3", "0 72% 51%", true, new Date("2025-08-01"), false, 12),

  mkUser("u6", "t1", "p2", "subadmin@hotelcaribe.com", "sub123",
    "Jorge", "Sánchez", "01891234",
    "sub_admin", "m3", "215 90% 56%", true, new Date("2025-09-01"), false, 25),

  // === TENANT 2: Posada La Montaña ===
  mkUser("u7", "t2", "p3", "admin@posadamontana.com", "admin123",
    "Camila", "Torres", "12902345",
    "tenant_admin", "f4", "152 60% 42%", true, new Date("2025-09-15"), false, 40),

  mkUser("u8", "t2", "p3", "recepcion@posadamontana.com", "recep123",
    "Lucía", "Vargas", "23013456",
    "receptionist", "f5", "152 60% 42%", true, new Date("2025-10-01"), false, 10),

  // === TENANT 3: Resort Isla Bonita ===
  mkUser("u9", "t3", "p4", "admin@islabonita.com", "admin123",
    "Fernando", "Gómez", "34124567",
    "tenant_admin", "m4", "190 95% 39%", true, new Date("2025-03-10"), false, 60),

  mkUser("u10", "t3", "p5", "spa@islabonita.com", "sub123",
    "Valentina", "Ruiz", "45235678",
    "sub_admin", "f6", "190 95% 39%", true, new Date("2025-04-01"), false, 18),
];

// ── Helper functions ──────────────────────────────────────────────────────────

export function findUserByEmail(email: string): User | undefined {
  return MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserByUsername(username: string): User | undefined {
  return MOCK_USERS.find((u) => u.username.toLowerCase() === username.toLowerCase());
}

export function findUserByLogin(login: string): User | undefined {
  return findUserByEmail(login) || findUserByUsername(login);
}

export function getUsersByTenant(tenantId: string): User[] {
  return MOCK_USERS.filter((u) => u.tenantId === tenantId);
}

export function getUsersByProperty(propertyId: string): User[] {
  return MOCK_USERS.filter((u) => u.propertyId === propertyId);
}

// ── Service functions ─────────────────────────────────────────────────────────

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Obtiene todos los usuarios (super admin).
 * MAÑANA: return apiClient.get("/users");
 */
export async function getAllUsers(): Promise<User[]> {
  await delay(600);
  return [...MOCK_USERS];
}

/**
 * Obtiene usuarios de un tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/users`);
 */
export async function getUsersByTenantId(tenantId: string): Promise<User[]> {
  await delay(600);
  return getUsersByTenant(tenantId);
}

/**
 * Obtiene usuarios de una propiedad.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/users`);
 */
export async function getUsersByPropertyId(propertyId: string): Promise<User[]> {
  await delay(600);
  return getUsersByProperty(propertyId);
}

/**
 * Crea un nuevo usuario.
 * MAÑANA: return apiClient.post("/users", data);
 */
export async function createUser(
  data: Omit<User, "id" | "passwordHash" | "username" | "encryptedPassword" | "loginCount"> & {
    password: string;
  }
): Promise<User> {
  const passwordHash = await hashPassword(data.password);
  const newUser: User = {
    ...data,
    // AUD-013: Date.now() solo puede colisionar entre dos creaciones en el mismo
    // milisegundo; randomUUID() es resistente a colisiones sin dependencias nuevas.
    id: `u${crypto.randomUUID()}`,
    passwordHash,
    username: generateUsername(data.firstName, data.lastName, data.docNumber),
    loginCount: 0,
    mustChangePassword: true,
    active: true,
  };
  MOCK_USERS.push(newUser);
  return newUser;
}

/**
 * Actualiza datos de un usuario existente.
 * MAÑANA: return apiClient.put(`/users/${userId}`, data);
 */
export async function updateUser(
  userId: string,
  data: Partial<Pick<User, "firstName" | "lastName" | "email" | "role" | "active">>
): Promise<boolean> {
  const idx = MOCK_USERS.findIndex((u) => u.id === userId);
  if (idx === -1) return false;
  Object.assign(MOCK_USERS[idx], data);
  return true;
}

/**
 * Desactiva un usuario.
 * MAÑANA: return apiClient.patch(`/users/${userId}/deactivate`);
 */
export async function deactivateUser(userId: string): Promise<boolean> {
  return updateUser(userId, { active: false });
}
