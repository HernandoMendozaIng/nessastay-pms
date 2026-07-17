// ============================================================
// NessaStay PMS — Reports Module: Complete Type Definitions
// ============================================================

// ─── Report Categories ───────────────────────────────────────
export type ReportCategory =
  | "dashboard"
  | "financiero"
  | "revenue"
  | "facturacion"
  | "pagos"
  | "productos"
  | "habitaciones"
  | "camareria"
  | "reservas"
  | "huespedes"
  | "inventario"
  | "sire"
  | "auditoria";

export interface ReportCategoryMeta {
  label: string;
  icon: string;
  color: string;
  description: string;
}

export const REPORT_CATEGORY_META: Record<ReportCategory, ReportCategoryMeta> = {
  dashboard:    { label: "Dashboard Ejecutivo",        icon: "LayoutDashboard", color: "indigo",  description: "Paneles de mando gerenciales e indicadores en tiempo real" },
  financiero:   { label: "Financieros",                icon: "DollarSign",      color: "emerald", description: "Cuadres de caja, flujo de efectivo, utilidades y gastos" },
  revenue:      { label: "Revenue Management",         icon: "TrendingUp",      color: "blue",    description: "ADR, RevPAR, GOPPAR, Forecast y métricas de ocupación" },
  facturacion:  { label: "Facturación",                icon: "Receipt",         color: "violet",  description: "Facturas emitidas, anuladas, notas crédito y débito" },
  pagos:        { label: "Pagos",                      icon: "CreditCard",      color: "cyan",    description: "Métodos de pago, OTA, comisiones y conciliación" },
  productos:    { label: "Productos y Servicios",      icon: "ShoppingCart",    color: "orange",  description: "Ventas, inventario, consumos y kardex de productos" },
  habitaciones: { label: "Habitaciones",               icon: "BedDouble",       color: "rose",    description: "Ocupación, rentabilidad, traslados y estado de habitaciones" },
  camareria:    { label: "Camarería",                  icon: "Sparkles",        color: "pink",    description: "Limpieza, productividad del personal y supervisión" },
  reservas:     { label: "Reservas",                   icon: "CalendarDays",    color: "amber",   description: "Check-in, check-out, no shows, cancelaciones y canales" },
  huespedes:    { label: "Huéspedes",                  icon: "Users",           color: "teal",    description: "Histórico, VIP, frecuentes, nacionalidades y estadías" },
  inventario:   { label: "Inventario",                 icon: "Package",         color: "lime",    description: "Kardex, stock mínimo, proveedores y movimientos" },
  sire:         { label: "SIRE y Cumplimiento Legal",  icon: "Shield",          color: "red",     description: "Registro SIRE, Migración, DIAN, Policía Nacional" },
  auditoria:    { label: "Auditorías y Logs",          icon: "ClipboardList",   color: "slate",   description: "Historial de cambios, logs inmutables y trazabilidad" },
};

// ─── Report Definition ───────────────────────────────────────
export type ChartType = "bar" | "line" | "pie" | "area" | "none";
export type ReportAccess = "all_admins" | "management_only" | "with_permission";

export interface ReportDefinition {
  id: string;
  name: string;
  description: string;
  category: ReportCategory;
  chartType: ChartType;
  access: ReportAccess;
  isSIRE?: boolean;
  isAudit?: boolean;
  /** Help content for user training */
  help: {
    purpose: string;
    whenToUse: string;
    useCases: string[];
    recommendedFrequency: string;
    alertPoints: string[];
    roles: string[];
  };
  /** Default KPI labels to show */
  kpiLabels: string[];
  /** Column headers for preview table */
  tableHeaders: string[];
}

// ─── Report Filters ──────────────────────────────────────────
export type DateRangePreset = "today" | "week" | "month" | "year" | "custom";

export interface ReportFilters {
  datePreset: DateRangePreset;
  dateFrom?: string;
  dateTo?: string;
  userId?: string;
  shift?: "morning" | "afternoon" | "night" | "";
  propertyId?: string;
  hotelId?: string;
  roomId?: string;
  roomType?: string;
  channel?: string;
  cashierId?: string;
  receptionistId?: string;
  status?: string;
  paymentMethod?: string;
  clientId?: string;
  country?: string;
  nationality?: string;
}

export const DEFAULT_FILTERS: ReportFilters = {
  datePreset: "today",
  shift: "",
};

// ─── KPI Card ────────────────────────────────────────────────
export interface KPICard {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: "up" | "down" | "neutral";
  trendPercent?: number;
  format?: "currency" | "percent" | "number" | "text";
}

// ─── Preview Data ────────────────────────────────────────────
export interface PreviewRow {
  [key: string]: string | number | boolean;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  value2?: number;
  value3?: number;
}

export interface ReportPreviewData {
  kpis: KPICard[];
  chartData: ChartDataPoint[];
  tableRows: PreviewRow[];
  executiveSummary: string;
}

// ─── Audit Log (Immutable) ───────────────────────────────────
export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  userId: string;
  userName: string;
  userRole: string;
  hotelName: string;
  propertyId: string;
  shift: string;
  reportId: string;
  reportName: string;
  action: "view" | "generate" | "modify" | "delete" | "export";
  previousData?: string;
  newData?: string;
  reason?: string;
  hash: string; // SHA-256 hex for immutability proof
  ipAddress?: string;
}

// ─── SIRE Types ──────────────────────────────────────────────
export type SIREStepStatus = "pending" | "running" | "done" | "error";

export interface SIREStep {
  id: number;
  label: string;
  description: string;
  status: SIREStepStatus;
  internalAction: string; // What the system is REALLY doing
}

export const SIRE_STEPS: Omit<SIREStep, "status">[] = [
  {
    id: 1, label: "Preparando información del huésped",
    description: "Cargando datos personales, documentos y registros del huésped...",
    internalAction: "Leyendo campos: nombre, apellido, documento, nacionalidad, fecha nacimiento",
  },
  {
    id: 2, label: "Verificando datos registrados",
    description: "Comprobando integridad y consistencia de la información ingresada...",
    internalAction: "Validando formato documento, cruzando contra base RUNT, verificando fecha entrada/salida",
  },
  {
    id: 3, label: "Generando registro SIRE",
    description: "Construyendo el registro oficial para el sistema de información de registro...",
    internalAction: "Generando XML SIRE v2.1, asignando consecutivo, sellando timestamp",
  },
  {
    id: 4, label: "Validando información",
    description: "Ejecutando auditorías automáticas de cumplimiento legal...",
    internalAction: "Validando contra RNT, cruzando con listas restrictivas, auditando campos obligatorios",
  },
  {
    id: 5, label: "Preparando auditoría",
    description: "Consolidando logs y preparando comprobantes para Migración Colombia...",
    internalAction: "Generando PDF certificado, Excel consolidado, log inmutable SHA-256, preparando envío",
  },
  {
    id: 6, label: "Registro finalizado correctamente",
    description: "El huésped ha sido registrado exitosamente en el sistema SIRE.",
    internalAction: "Registro almacenado, PDF generado, logs registrados, notificación enviada",
  },
];

// ─── Export Actions ──────────────────────────────────────────
export type ExportFormat = "pdf" | "excel" | "print" | "share" | "schedule" | "sign";

// ─── Legacy compatibility (for RBAC/AdminUsers) ──────────────
// Re-exporting simplified types used in old AdminUsers report permission system
export type ReportCategorySimple = ReportCategory;
export const REPORT_CATEGORIES = REPORT_CATEGORY_META;
export const AVAILABLE_REPORTS: ReportDefinition[] = []; // Populated in reportDefinitions.ts
