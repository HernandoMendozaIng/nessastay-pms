// ============================================================
// NessaStay PMS — Users Service (Capa de Servicios v1)
// ============================================================
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
// ============================================================


import { hashPassword } from "@/services/auth.service";

/**
 * Obtiene todos los usuarios (super admin).
 * MAÑANA: return apiClient.get("/users");
 */
export async function getAllUsers(): Promise<User[]> {
  return [...MOCK_USERS];
}

/**
 * Obtiene usuarios de un tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/users`);
 */
export async function getUsersByTenantId(tenantId: string): Promise<User[]> {
  return getUsersByTenant(tenantId);
}

/**
 * Obtiene usuarios de una propiedad.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/users`);
 */
export async function getUsersByPropertyId(propertyId: string): Promise<User[]> {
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
    id: `u${Date.now()}`,
    passwordHash,
    username: `${data.firstName.toLowerCase()}.${data.lastName.toLowerCase()}`,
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
