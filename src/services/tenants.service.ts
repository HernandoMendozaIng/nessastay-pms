// ============================================================
// NessaStay PMS — Tenants Service (Capa de Servicios v1)
// ============================================================
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
// ============================================================

import { Tenant, Property, Subscription, HotelRoom, RoomRate } from "@/lib/types/auth";

// ── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_TENANTS: Tenant[] = [
  {
    id: "t1",
    name: "Hoteles del Caribe S.A.S",
    slug: "hoteles-caribe",
    plan: "dynamic",
    createdAt: new Date("2025-06-01"),
    active: true,
    adminContact: { firstName: "María", lastName: "Rodríguez", docNumber: "52345678" }
  },
  {
    id: "t2",
    name: "Posada La Montaña",
    slug: "posada-montana",
    plan: "dynamic",
    createdAt: new Date("2025-09-15"),
    active: true,
    adminContact: { firstName: "Camila", lastName: "Torres", docNumber: "12902345" }
  },
  {
    id: "t3",
    name: "Resort Isla Bonita",
    slug: "isla-bonita",
    plan: "dynamic",
    createdAt: new Date("2025-03-10"),
    active: true,
    adminContact: { firstName: "Fernando", lastName: "Gómez", docNumber: "34124567" }
  },
];

export const MOCK_SUBSCRIPTIONS: Subscription[] = [
  {
    id: "sub1",
    tenantId: "t1",
    plan: "dynamic",
    priceMonthly: 600_000,
    status: "active",
    paymentStatus: "Pagado",
    currentPeriodStart: new Date("2026-04-01"),
    currentPeriodEnd: new Date("2026-05-01"),
    billingCycle: "quarterly",
    addons: { premiumSupport: true },
    maxRooms: 30,
    maxBranches: 3,
    subscriptionDetails: "Suscripción Dinámica: 3 Sedes, 30 Habs."
  },
  {
    id: "sub2",
    tenantId: "t2",
    plan: "dynamic",
    priceMonthly: 300_000,
    status: "active",
    paymentStatus: "Pagado",
    currentPeriodStart: new Date("2026-04-01"),
    currentPeriodEnd: new Date("2026-05-01"),
    billingCycle: "bimonthly",
    addons: { premiumSupport: false },
    maxRooms: 15,
    maxBranches: 1,
    subscriptionDetails: "Suscripción Dinámica: 1 Sede, 15 Habs."
  },
  {
    id: "sub3",
    tenantId: "t3",
    plan: "dynamic",
    priceMonthly: 1_200_000,
    status: "past_due",
    paymentStatus: "Pendiente de Pago",
    currentPeriodStart: new Date("2026-03-01"),
    currentPeriodEnd: new Date("2026-04-01"),
    billingCycle: "annual",
    addons: { premiumSupport: true },
    maxRooms: 100,
    maxBranches: 5,
    subscriptionDetails: "Suscripción Dinámica: 5 Sedes, 100 Habs."
  },
];

export const MOCK_PROPERTIES: Property[] = [
  {
    id: "p1",
    tenantId: "t1",
    name: "Hotel Caribe Playa",
    address: "Cra 1 #32-45, Bocagrande",
    city: "Cartagena",
    country: "Colombia",
    phone: "+57 315 123 4567",
    roomCount: 45,
    active: true,
  },
  {
    id: "p2",
    tenantId: "t1",
    name: "Hotel Caribe Centro",
    address: "Calle 34 #8-12, Centro Histórico",
    city: "Cartagena",
    country: "Colombia",
    phone: "+57 315 987 6543",
    roomCount: 30,
    active: true,
  },
  {
    id: "p3",
    tenantId: "t2",
    name: "Posada La Montaña",
    address: "Vereda El Tablazo, Km 5",
    city: "Villa de Leyva",
    country: "Colombia",
    phone: "+57 310 555 1234",
    roomCount: 12,
    active: true,
  },
  {
    id: "p4",
    tenantId: "t3",
    name: "Resort Isla Bonita Principal",
    address: "Isla Barú, Sector Playa Blanca",
    city: "Cartagena",
    country: "Colombia",
    phone: "+57 318 222 3333",
    roomCount: 80,
    active: true,
  },
  {
    id: "p5",
    tenantId: "t3",
    name: "Isla Bonita Spa & Wellness",
    address: "Isla Barú, Sector Norte",
    city: "Cartagena",
    country: "Colombia",
    phone: "+57 318 222 4444",
    roomCount: 25,
    active: true,
  },
];

export const MOCK_HOTEL_ROOMS: HotelRoom[] = [
  { id: "rm1",  propertyId: "p1", number: "101", type: "single", floor: 1, active: true },
  { id: "rm2",  propertyId: "p1", number: "102", type: "double", floor: 1, active: true },
  { id: "rm3",  propertyId: "p1", number: "103", type: "double", floor: 1, active: true },
  { id: "rm4",  propertyId: "p1", number: "104", type: "twin",   floor: 1, active: true },
  { id: "rm5",  propertyId: "p1", number: "201", type: "suite",  floor: 2, active: true },
  { id: "rm6",  propertyId: "p1", number: "202", type: "deluxe", floor: 2, active: true },
  { id: "rm7",  propertyId: "p1", number: "203", type: "family", floor: 2, active: true },
  { id: "rm8",  propertyId: "p1", number: "204", type: "double", floor: 2, active: true },
  { id: "rm9",  propertyId: "p1", number: "301", type: "suite",  floor: 3, active: true },
  { id: "rm10", propertyId: "p1", number: "302", type: "deluxe", floor: 3, active: true },
  { id: "rm11", propertyId: "p3", number: "101", type: "double", floor: 1, active: true },
  { id: "rm12", propertyId: "p3", number: "102", type: "single", floor: 1, active: true },
  { id: "rm13", propertyId: "p3", number: "103", type: "family", floor: 1, active: true },
];

export const MOCK_ROOM_RATES: RoomRate[] = [
  {
    id: "rate1", propertyId: "p1", name: "Tarifa Estándar",
    type: "base", amount: 180_000, roomTypes: ["single", "double", "twin"], active: true,
  },
  {
    id: "rate2", propertyId: "p1", name: "Tarifa Premium",
    type: "base", amount: 350_000, roomTypes: ["suite", "deluxe", "family"], active: true,
  },
  {
    id: "rate3", propertyId: "p1", name: "Temporada Alta (Dic-Ene)",
    type: "high_season", amount: 280_000,
    startDate: new Date("2026-12-15"), endDate: new Date("2027-01-15"),
    roomTypes: ["single", "double", "twin"], active: true,
  },
  {
    id: "rate4", propertyId: "p1", name: "Promo Semana Santa",
    type: "promo", amount: 220_000, discountPercent: 15,
    startDate: new Date("2026-04-01"), endDate: new Date("2026-04-15"),
    roomTypes: ["single", "double", "twin", "suite", "deluxe", "family"], active: true,
  },
];

// ── Helper functions ──────────────────────────────────────────────────────────

export function getTenantById(id: string): Tenant | undefined {
  return MOCK_TENANTS.find((t) => t.id === id);
}

export function getPropertyById(id: string): Property | undefined {
  return MOCK_PROPERTIES.find((p) => p.id === id);
}

export function getPropertiesByTenant(tenantId: string): Property[] {
  return MOCK_PROPERTIES.filter((p) => p.tenantId === tenantId);
}

export function getSubscriptionByTenant(tenantId: string): Subscription | undefined {
  return MOCK_SUBSCRIPTIONS.find((s) => s.tenantId === tenantId);
}

export function getRoomsByProperty(propertyId: string): HotelRoom[] {
  return MOCK_HOTEL_ROOMS.filter((r) => r.propertyId === propertyId);
}

export function getRatesByProperty(propertyId: string): RoomRate[] {
  return MOCK_ROOM_RATES.filter((r) => r.propertyId === propertyId);
}

// ── Service functions ─────────────────────────────────────────────────────────

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Obtiene todos los tenants (super admin).
 * MAÑANA: return apiClient.get("/tenants");
 */
export async function getAllTenants(): Promise<Tenant[]> {
  await delay(600);
  return [...MOCK_TENANTS];
}

/**
 * Obtiene un tenant por ID.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}`);
 */
export async function getTenant(tenantId: string): Promise<Tenant | undefined> {
  await delay(600);
  return getTenantById(tenantId);
}

/**
 * Obtiene todas las propiedades (super admin).
 * MAÑANA: return apiClient.get("/properties");
 */
export async function getAllProperties(): Promise<Property[]> {
  await delay(600);
  return [...MOCK_PROPERTIES];
}

/**
 * Obtiene las propiedades de un tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/properties`);
 */
export async function getPropertiesForTenant(tenantId: string): Promise<Property[]> {
  await delay(600);
  return getPropertiesByTenant(tenantId);
}

/**
 * Obtiene una propiedad por ID.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}`);
 */
export async function getProperty(propertyId: string): Promise<Property | undefined> {
  await delay(600);
  return getPropertyById(propertyId);
}

/**
 * Obtiene todas las suscripciones (super admin).
 * MAÑANA: return apiClient.get("/subscriptions");
 */
export async function getAllSubscriptions(): Promise<Subscription[]> {
  await delay(600);
  return [...MOCK_SUBSCRIPTIONS];
}

/**
 * Obtiene la suscripción de un tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/subscription`);
 */
export async function getSubscription(tenantId: string): Promise<Subscription | undefined> {
  await delay(600);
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
