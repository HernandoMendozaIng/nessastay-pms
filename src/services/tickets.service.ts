// ============================================================
// NessaStay PMS — Tickets Service (Capa de Servicios v1)
// ============================================================
// HOY: retorna datos mock de src/lib/mock-data/tickets.ts
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
//         import { apiClient } from "@/lib/api-client";
// ============================================================

import { Ticket, TicketPriority, TicketStatus } from "@/lib/types/auth";

// ─── Datos mock centralizados ────────────────────────────────────────────────
// Estado mutable en memoria (simula base de datos hasta que haya backend)

export let MOCK_TICKETS: Ticket[] = [
  {
    id: "tk1",
    tenantId: "t1",
    propertyId: "p1",
    createdBy: "u2",
    title: "Error en el módulo de Check-in",
    description: "Al escanear el documento del huésped, la cámara se congela y no captura la imagen correctamente.",
    priority: "high",
    status: "open",
    createdAt: new Date("2026-04-05T10:30:00"),
    updatedAt: new Date("2026-04-05T10:30:00"),
  },
  {
    id: "tk2",
    tenantId: "t1",
    propertyId: "p1",
    createdBy: "u4",
    title: "POS no calcula IVA correctamente",
    description: "Los platos fuertes deberían tener IVA del 8%, pero el sistema aplica 19%.",
    priority: "medium",
    status: "in_progress",
    createdAt: new Date("2026-04-04T14:00:00"),
    updatedAt: new Date("2026-04-05T09:15:00"),
  },
  {
    id: "tk3",
    tenantId: "t2",
    propertyId: "p3",
    createdBy: "u8",
    title: "Sistema se cae al intentar cerrar caja",
    description: "Al presionar 'Cerrar Turno Oficial' en el módulo de caja, la pantalla se pone en blanco. Urgente: estamos en temporada alta.",
    priority: "critical",
    status: "open",
    createdAt: new Date("2026-04-06T08:45:00"),
    updatedAt: new Date("2026-04-06T08:45:00"),
  },
  {
    id: "tk4",
    tenantId: "t3",
    propertyId: "p4",
    createdBy: "u9",
    title: "Solicitud de nuevo reporte financiero",
    description: "Necesitamos un reporte que consolide ingresos por tipo de habitación mensualmente.",
    priority: "low",
    status: "open",
    createdAt: new Date("2026-04-03T16:20:00"),
    updatedAt: new Date("2026-04-03T16:20:00"),
  },
  {
    id: "tk5",
    tenantId: "t1",
    propertyId: "p2",
    createdBy: "u6",
    title: "Impresora de tickets no responde",
    description: "La impresora térmica de recepción dejó de funcionar después de la actualización del sistema.",
    priority: "high",
    status: "resolved",
    createdAt: new Date("2026-04-01T11:00:00"),
    updatedAt: new Date("2026-04-02T15:30:00"),
  },
  {
    id: "tk6",
    tenantId: "t3",
    propertyId: "p5",
    createdBy: "u10",
    title: "Datos de huésped no se sincronizan entre sedes",
    description: "Un huésped que hizo check-in en la sede principal no aparece en el sistema de Spa & Wellness.",
    priority: "critical",
    status: "in_progress",
    createdAt: new Date("2026-04-06T12:00:00"),
    updatedAt: new Date("2026-04-06T14:00:00"),
  },
];

// ─── Funciones del servicio ──────────────────────────────────────────────────

/**
 * Obtiene todos los tickets (para super admin).
 * MAÑANA: return apiClient.get("/tickets");
 */
export async function getAllTickets(): Promise<Ticket[]> {
  return [...MOCK_TICKETS];
}

/**
 * Obtiene tickets filtrados por tenant.
 * MAÑANA: return apiClient.get(`/tenants/${tenantId}/tickets`);
 */
export async function getTicketsByTenant(tenantId: string): Promise<Ticket[]> {
  return MOCK_TICKETS.filter((t) => t.tenantId === tenantId);
}

/**
 * Obtiene tickets filtrados por propiedad.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/tickets`);
 */
export async function getTicketsByProperty(propertyId: string): Promise<Ticket[]> {
  return MOCK_TICKETS.filter((t) => t.propertyId === propertyId);
}

/**
 * Crea un nuevo ticket de soporte.
 * MAÑANA: return apiClient.post("/tickets", data);
 */
export async function createTicket(data: {
  title: string;
  description: string;
  priority: TicketPriority;
  tenantId: string;
  propertyId: string;
  createdBy: string;
}): Promise<Ticket> {
  const newTicket: Ticket = {
    // AUD-013: Date.now() solo puede colisionar entre dos creaciones en el mismo
    // milisegundo; randomUUID() es resistente a colisiones sin dependencias nuevas.
    id: `tk${crypto.randomUUID()}`,
    tenantId: data.tenantId,
    propertyId: data.propertyId,
    createdBy: data.createdBy,
    title: data.title,
    description: data.description,
    priority: data.priority,
    status: "open",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  MOCK_TICKETS = [newTicket, ...MOCK_TICKETS];
  return newTicket;
}

/**
 * Actualiza el estado de un ticket.
 * MAÑANA: return apiClient.patch(`/tickets/${ticketId}/status`, { status });
 */
export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus
): Promise<boolean> {
  const idx = MOCK_TICKETS.findIndex((t) => t.id === ticketId);
  if (idx === -1) return false;
  MOCK_TICKETS[idx] = { ...MOCK_TICKETS[idx], status, updatedAt: new Date() };
  return true;
}
