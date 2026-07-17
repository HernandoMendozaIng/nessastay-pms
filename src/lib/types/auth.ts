// ============================================================
// NessaStay PMS — Multi-Tenant SaaS Core Types (v2)
// ============================================================

import { BillingCycle } from "@/lib/services/pricing-engine";

// ---- Roles ----
export type UserRole =
  | "super_admin"
  | "tenant_admin"
  | "sub_admin"
  | "receptionist"
  | "housekeeper"
  | "waiter"
  | "chef";

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin (Desarrollador)",
  tenant_admin: "Administrador de Hotel",
  sub_admin: "Sub-Administrador de Sede",
  receptionist: "Recepcionista",
  housekeeper: "Ama de Llaves",
  waiter: "Mesero",
  chef: "Chef / Cocina",
};

// ---- Modules ----
export type AppModule =
  | "sa_dashboard"
  | "sa_tenants"
  | "sa_subscriptions"
  | "sa_tickets"
  | "sa_impersonate"
  | "sa_audit"
  | "admin_dashboard"
  | "admin_properties"
  | "admin_users"
  | "admin_documents"
  | "admin_rooms"
  | "admin_rates"
  | "dashboard"
  | "reservations"
  | "checkin"
  | "cashier"
  | "housekeeping"
  | "restaurant"
  | "logbook"
  | "tickets"
  | "settings"
  | "change_password"
  | "reports";

export type PermissionAction = "read" | "create" | "update" | "delete";

export interface Permission {
  module: AppModule;
  actions: PermissionAction[];
}

// ---- RBAC Matrix ----
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    { module: "sa_dashboard", actions: ["read"] },
    { module: "sa_tenants", actions: ["read", "create", "update", "delete"] },
    { module: "sa_subscriptions", actions: ["read", "create", "update", "delete"] },
    { module: "sa_tickets", actions: ["read", "update"] },
    { module: "sa_impersonate", actions: ["read", "create"] },
    { module: "sa_audit", actions: ["read"] },
    { module: "change_password", actions: ["read", "update"] },
  ],
  tenant_admin: [
    { module: "admin_dashboard", actions: ["read"] },
    { module: "admin_properties", actions: ["read", "create", "update", "delete"] },
    { module: "admin_users", actions: ["read", "create", "update", "delete"] },
    { module: "admin_documents", actions: ["read", "create", "update", "delete"] },
    { module: "admin_rooms", actions: ["read", "create", "update", "delete"] },
    { module: "admin_rates", actions: ["read", "create", "update", "delete"] },
    { module: "dashboard", actions: ["read"] },
    { module: "reservations", actions: ["read", "create", "update", "delete"] },
    { module: "checkin", actions: ["read", "create", "update"] },
    { module: "cashier", actions: ["read", "create", "update"] },
    { module: "housekeeping", actions: ["read", "update"] },
    { module: "restaurant", actions: ["read", "create", "update"] },
    { module: "logbook", actions: ["read", "create"] },
    { module: "tickets", actions: ["read", "create", "update"] },
    { module: "settings", actions: ["read", "update"] },
    { module: "change_password", actions: ["read", "update"] },
    { module: "reports", actions: ["read", "create", "update", "delete"] },
  ],
  sub_admin: [
    { module: "admin_dashboard", actions: ["read"] },
    { module: "admin_users", actions: ["read", "create", "update"] },
    { module: "admin_documents", actions: ["read", "create", "update"] },
    { module: "admin_rooms", actions: ["read", "create", "update"] },
    { module: "admin_rates", actions: ["read", "create", "update"] },
    { module: "dashboard", actions: ["read"] },
    { module: "reservations", actions: ["read", "create", "update"] },
    { module: "checkin", actions: ["read", "create", "update"] },
    { module: "cashier", actions: ["read", "create", "update"] },
    { module: "housekeeping", actions: ["read", "update"] },
    { module: "restaurant", actions: ["read", "create", "update"] },
    { module: "logbook", actions: ["read", "create"] },
    { module: "tickets", actions: ["read", "create", "update"] },
    { module: "settings", actions: ["read", "update"] },
    { module: "change_password", actions: ["read", "update"] },
    { module: "reports", actions: ["read", "create", "update", "delete"] },
  ],
  receptionist: [
    { module: "dashboard", actions: ["read"] },
    { module: "reservations", actions: ["read", "create", "update"] },
    { module: "checkin", actions: ["read", "create", "update"] },
    { module: "cashier", actions: ["read", "create", "update"] },
    { module: "tickets", actions: ["read", "create"] },
    { module: "logbook", actions: ["read", "create"] },
    { module: "change_password", actions: ["read", "update"] },
    { module: "reports", actions: ["read"] },
  ],
  housekeeper: [
    { module: "dashboard", actions: ["read"] },
    { module: "housekeeping", actions: ["read", "update"] },
    { module: "tickets", actions: ["read", "create"] },
    { module: "logbook", actions: ["read", "create"] },
    { module: "change_password", actions: ["read", "update"] },
  ],
  waiter: [
    { module: "restaurant", actions: ["read", "create", "update"] },
    { module: "tickets", actions: ["read", "create"] },
    { module: "logbook", actions: ["read", "create"] },
    { module: "change_password", actions: ["read", "update"] },
  ],
  chef: [
    { module: "restaurant", actions: ["read"] },
    { module: "tickets", actions: ["read", "create"] },
    { module: "logbook", actions: ["read", "create"] },
    { module: "change_password", actions: ["read", "update"] },
  ],
};

// ---- Tenant / Company ----
export type SubscriptionPlan = "dynamic" | "legacy";

export const PLAN_LABELS: Record<SubscriptionPlan, string> = {
  dynamic: "Plan Dinámico",
  legacy: "Plan Heredado",
};

export interface FiscalData {
  nit: string;
  email: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: SubscriptionPlan;
  createdAt: Date;
  active: boolean;
  adminContact?: {
    firstName: string;
    lastName: string;
    docNumber: string;
  };
}

export interface Subscription {
  id: string;
  tenantId: string;
  plan: SubscriptionPlan;
  priceMonthly: number;
  status: "active" | "past_due" | "canceled";
  paymentStatus: "Pendiente de Pago" | "Pagado";
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  billingCycle: BillingCycle;
  addons: { premiumSupport: boolean };
  maxRooms: number;
  maxBranches: number;
  extraBranchesSizes?: number[];
  customDiscountName?: string;
  customDiscountPercent?: number;
  subscriptionDetails: string;
  fiscalData?: FiscalData;
}

export interface Property {
  id: string;
  tenantId: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  roomCount: number;
  active: boolean;
}

export interface User {
  id: string;
  tenantId: string;
  propertyId: string;
  email: string;
  username: string;
  docNumber: string;
  /**
   * @deprecated Usar `passwordHash` en su lugar.
   * Campo mantenido temporalmente para compatibilidad con el código legado.
   * NUNCA almacenar contraseñas en plaintext en producción.
   */
  password?: string;
  /**
   * Hash SHA-256 de la contraseña (hex string de 64 caracteres).
   * Este es el campo canónico para verificación de contraseñas.
   * En producción: usar bcrypt/argon2 en el backend.
   */
  passwordHash?: string;
  /** @deprecated Usar passwordHash. XOR ≠ AES-256. */
  encryptedPassword?: string;
  mustChangePassword: boolean;
  loginCount: number;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatarSkin: string;
  primaryColor: string;
  active: boolean;
  createdAt: Date;
  allowedReports?: string[];
}

// ---- Hotel Rooms ----
export type RoomType = "single" | "double" | "twin" | "suite" | "deluxe" | "family";

export const ROOM_TYPE_LABELS_ADMIN: Record<RoomType, string> = {
  single: "Individual",
  double: "Doble",
  twin: "Twin",
  suite: "Suite",
  deluxe: "Deluxe",
  family: "Familiar",
};

export interface HotelRoom {
  id: string;
  propertyId: string;
  number: string;
  type: RoomType;
  floor: number;
  active: boolean;
}

// ---- Room Rates / Tariffs ----
export type RateType = "base" | "high_season" | "low_season" | "promo";

export const RATE_TYPE_LABELS: Record<RateType, string> = {
  base: "Tarifa Base",
  high_season: "Temporada Alta",
  low_season: "Temporada Baja",
  promo: "Oferta / Promoción",
};

export interface RoomRate {
  id: string;
  propertyId: string;
  name: string;
  type: RateType;
  amount: number; // COP
  startDate?: Date;
  endDate?: Date;
  discountPercent?: number;
  roomTypes: RoomType[];
  active: boolean;
}

// ---- Support Tickets ----
export type TicketPriority = "low" | "medium" | "high" | "critical";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  critical: "Crítica",
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Abierto",
  in_progress: "En Progreso",
  resolved: "Resuelto",
  closed: "Cerrado",
};

export interface Ticket {
  id: string;
  tenantId: string;
  propertyId: string;
  createdBy: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
}

// ---- Document Templates ----
export type DocumentType = "policy" | "regulation" | "data_treatment";

export interface SignatureMapping {
  id: string;
  pageNumber: number;
  x: number; // 0-1 normalized
  y: number; // 0-1 normalized
  width: number;
  height: number;
  label: string;
}

export interface DocumentTemplate {
  id: string;
  propertyId: string;
  title: string;
  fileUrl: string;
  type: DocumentType;
  requiredAtCheckin: boolean;
  signatureMappings: SignatureMapping[];
  createdAt: Date;
}

// ---- Auth Session ----
export interface AuthSession {
  user: User;
  tenant: Tenant;
  property: Property;
  isImpersonating: boolean;
  originalUser?: User;
}
