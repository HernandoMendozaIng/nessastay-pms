// ============================================================
// NessaStay PMS — Mock Data: Tenants, Properties, Users (v2)
// ============================================================

import { Tenant, Property, User, Subscription, HotelRoom, RoomRate } from "@/lib/types/auth";
import { encryptAES256, generateUsername } from "@/lib/services/crypto-service";

// ---- Tenants (Empresas Hoteleras) ----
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

// ---- Subscriptions (v2: with billing cycle + addons) ----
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

// ---- Properties (Sedes / Hoteles) ----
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

// ---- Helper to build user ----
function mkUser(
  id: string, tenantId: string, propertyId: string,
  email: string, password: string,
  firstName: string, lastName: string, docNumber: string,
  role: User["role"], avatarSkin: string, primaryColor: string,
  active: boolean, createdAt: Date,
  mustChangePassword = false, loginCount = 5
): User {
  return {
    id, tenantId, propertyId, email, password,
    username: generateUsername(firstName, lastName, docNumber),
    docNumber,
    encryptedPassword: encryptAES256(password),
    mustChangePassword,
    loginCount,
    firstName, lastName, role, avatarSkin, primaryColor,
    active, createdAt,
  };
}

// ---- Users (v2: with username, docNumber, encrypted password) ----
export const MOCK_USERS: User[] = [
  // === SUPER ADMIN (SaaS Developer) ===
  mkUser("u0", "", "", "dev@nessastay.com", "admin123",
    "Carlos", "NessaDev", "10203040",
    "super_admin", "m1", "265 83% 57%", true, new Date("2025-01-01"), false, 100),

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

// ---- Hotel Rooms (Mock data for property p1) ----
export const MOCK_HOTEL_ROOMS: HotelRoom[] = [
  { id: "rm1", propertyId: "p1", number: "101", type: "single", floor: 1, active: true },
  { id: "rm2", propertyId: "p1", number: "102", type: "double", floor: 1, active: true },
  { id: "rm3", propertyId: "p1", number: "103", type: "double", floor: 1, active: true },
  { id: "rm4", propertyId: "p1", number: "104", type: "twin", floor: 1, active: true },
  { id: "rm5", propertyId: "p1", number: "201", type: "suite", floor: 2, active: true },
  { id: "rm6", propertyId: "p1", number: "202", type: "deluxe", floor: 2, active: true },
  { id: "rm7", propertyId: "p1", number: "203", type: "family", floor: 2, active: true },
  { id: "rm8", propertyId: "p1", number: "204", type: "double", floor: 2, active: true },
  { id: "rm9", propertyId: "p1", number: "301", type: "suite", floor: 3, active: true },
  { id: "rm10", propertyId: "p1", number: "302", type: "deluxe", floor: 3, active: true },
  { id: "rm11", propertyId: "p3", number: "101", type: "double", floor: 1, active: true },
  { id: "rm12", propertyId: "p3", number: "102", type: "single", floor: 1, active: true },
  { id: "rm13", propertyId: "p3", number: "103", type: "family", floor: 1, active: true },
];

// ---- Room Rates (Mock data for property p1) ----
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

// ---- Helper functions ----
export function findUserByEmail(email: string): User | undefined {
  return MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserByUsername(username: string): User | undefined {
  return MOCK_USERS.find((u) => u.username.toLowerCase() === username.toLowerCase());
}

export function findUserByLogin(login: string): User | undefined {
  return findUserByEmail(login) || findUserByUsername(login);
}

export function getTenantById(id: string): Tenant | undefined {
  return MOCK_TENANTS.find((t) => t.id === id);
}

export function getPropertyById(id: string): Property | undefined {
  return MOCK_PROPERTIES.find((p) => p.id === id);
}

export function getPropertiesByTenant(tenantId: string): Property[] {
  return MOCK_PROPERTIES.filter((p) => p.tenantId === tenantId);
}

export function getUsersByProperty(propertyId: string): User[] {
  return MOCK_USERS.filter((u) => u.propertyId === propertyId);
}

export function getUsersByTenant(tenantId: string): User[] {
  return MOCK_USERS.filter((u) => u.tenantId === tenantId);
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
