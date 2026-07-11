// ============================================================
// NessaStay PMS — Tenants Service (Capa de Servicios v1)
// ============================================================
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
// ============================================================



/**
 * Obtiene todos los tenants (super admin).
 * MAÑANA: return apiClient.get("/tenants");
 */
export async function getAllTenants(): Promise<Tenant[]> {
  return [...MOCK_TENANTS];
}

/**
 * Obtiene un tenant por ID.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}`);
 */
export async function getTenant(tenantId: string): Promise<Tenant | undefined> {
  return getTenantById(tenantId);
}

/**
 * Obtiene todas las propiedades (super admin).
 * MAÑANA: return apiClient.get("/properties");
 */
export async function getAllProperties(): Promise<Property[]> {
  return [...MOCK_PROPERTIES];
}

/**
 * Obtiene las propiedades de un tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/properties`);
 */
export async function getPropertiesForTenant(tenantId: string): Promise<Property[]> {
  return getPropertiesByTenant(tenantId);
}

/**
 * Obtiene una propiedad por ID.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}`);
 */
export async function getProperty(propertyId: string): Promise<Property | undefined> {
  return getPropertyById(propertyId);
}

/**
 * Obtiene todas las suscripciones (super admin).
 * MAÑANA: return apiClient.get("/subscriptions");
 */
export async function getAllSubscriptions(): Promise<Subscription[]> {
  return [...MOCK_SUBSCRIPTIONS];
}

/**
 * Obtiene la suscripción de un tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/subscription`);
 */
export async function getSubscription(tenantId: string): Promise<Subscription | undefined> {
  return getSubscriptionByTenant(tenantId);
}

/**
 * Activa o desactiva un tenant.
 * MAÑANA: return apiClient.patch(`/tenants/${tenantId}`, { active });
 */
export async function updateTenantStatus(
  tenantId: string,
  active: boolean
): Promise<boolean> {
  const tenant = MOCK_TENANTS.find((t) => t.id === tenantId);
  if (!tenant) return false;
  (tenant as { active: boolean }).active = active;
  return true;
}
