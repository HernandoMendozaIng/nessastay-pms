// ============================================================
// NessaStay PMS — Reservations Service (Capa de Servicios v1)
// ============================================================
// HOY: retorna datos mock
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
//         import { apiClient } from "@/lib/api-client";
// ============================================================

import { Room, Reservation } from "@/components/reservations/types";
import { addDays, startOfToday } from "date-fns";

// ─── Datos mock centralizados ────────────────────────────────────────────────
// Movidos desde src/components/reservations/mockData.ts
// El componente ya NO importa mocks directamente — usa este servicio.

const today = startOfToday();

export const MOCK_ROOMS: Room[] = [
  { id: "r1", name: "101", type: "single", floor: 1 },
  { id: "r2", name: "102", type: "single", floor: 1 },
  { id: "r3", name: "103", type: "double", floor: 1 },
  { id: "r4", name: "201", type: "double", floor: 2 },
  { id: "r5", name: "202", type: "double", floor: 2 },
  { id: "r6", name: "203", type: "suite", floor: 2 },
  { id: "r7", name: "301", type: "suite", floor: 3 },
  { id: "r8", name: "302", type: "deluxe", floor: 3 },
  { id: "r9", name: "303", type: "deluxe", floor: 3 },
  { id: "r10", name: "401", type: "deluxe", floor: 4 },
];

// Estado mutable en memoria (simula base de datos hasta que haya backend)
export let MOCK_RESERVATIONS: Reservation[] = [
  {
    id: "res1", roomId: "r1", guestName: "María García",
    checkIn: addDays(today, -2), checkOut: addDays(today, 3),
    status: "checked-in", country: "España", adults: 1, children: 0, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: true, dinner: true },
  },
  {
    id: "res2", roomId: "r3", guestName: "Carlos López",
    checkIn: addDays(today, 1), checkOut: addDays(today, 5),
    status: "confirmed", country: "México", adults: 2, children: 1, pets: 0, vehicles: 1,
    meals: { breakfast: true, lunch: false, dinner: true },
  },
  {
    id: "res3", roomId: "r4", guestName: "Ana Martínez",
    checkIn: addDays(today, -1), checkOut: addDays(today, 2),
    status: "checked-in", country: "Colombia", adults: 2, children: 0, pets: 1, vehicles: 0,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res4", roomId: "r6", guestName: "Pedro Sánchez",
    checkIn: addDays(today, 3), checkOut: addDays(today, 7),
    status: "pending", country: "Argentina", adults: 2, children: 2, pets: 0, vehicles: 1,
    meals: { breakfast: true, lunch: true, dinner: true },
  },
  {
    id: "res5", roomId: "r8", guestName: "Laura Fernández",
    checkIn: addDays(today, -4), checkOut: addDays(today, -1),
    status: "checked-out", country: "Chile", adults: 1, children: 0, pets: 0, vehicles: 1,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res6", roomId: "r5", guestName: "Roberto Díaz",
    checkIn: addDays(today, 0), checkOut: addDays(today, 4),
    status: "confirmed", country: "Perú", adults: 2, children: 0, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: false, dinner: false },
  },
  {
    id: "res7", roomId: "r7", guestName: "Isabel Torres",
    checkIn: addDays(today, 5), checkOut: addDays(today, 9),
    status: "pending", country: "Ecuador", adults: 1, children: 1, pets: 1, vehicles: 0,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res8", roomId: "r2", guestName: "Fernando Ruiz",
    checkIn: addDays(today, 2), checkOut: addDays(today, 6),
    status: "confirmed", country: "Estados Unidos", adults: 2, children: 0, pets: 0, vehicles: 1,
    meals: { breakfast: true, lunch: true, dinner: false },
  },
  {
    id: "res9", roomId: "r9", guestName: "Carmen Vega",
    checkIn: addDays(today, -3), checkOut: addDays(today, 1),
    status: "checked-in", country: "Venezuela", adults: 1, children: 2, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: true, dinner: true },
  },
  {
    id: "res10", roomId: "r10", guestName: "Miguel Herrera",
    checkIn: addDays(today, 6), checkOut: addDays(today, 10),
    status: "pending", country: "Costa Rica", adults: 2, children: 0, pets: 2, vehicles: 1,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res11", roomId: "r4", guestName: "Sofía Castro",
    checkIn: addDays(today, 8), checkOut: addDays(today, 12),
    status: "canceled", country: "Perú", adults: 1, children: 0, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: false, dinner: false },
  },
];

// ─── Funciones del servicio ──────────────────────────────────────────────────

/**
 * Obtiene todas las habitaciones disponibles para un propertyId.
 * HOY: retorna mocks filtrados.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/rooms`);
 */
export async function getRooms(_propertyId?: string): Promise<Room[]> {
  // MAÑANA: return apiClient.get(`/properties/${propertyId}/rooms`);
  return [...MOCK_ROOMS];
}

/**
 * Obtiene todas las reservaciones activas.
 * HOY: retorna copia del array en memoria.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/reservations`);
 */
export async function getReservations(_propertyId?: string): Promise<Reservation[]> {
  // MAÑANA: return apiClient.get(`/properties/${propertyId}/reservations`);
  return [...MOCK_RESERVATIONS];
}

/**
 * AUD-012: comprueba si una habitación ya tiene una reservación activa que se
 * solape con el rango [checkIn, checkOut). Las reservaciones canceladas no
 * cuentan como ocupación. Función pura para poder testearla aislada de
 * MOCK_RESERVATIONS y reutilizarla el día que exista un constraint real en BD.
 */
export function hasOverlap(
  roomId: string,
  checkIn: Date,
  checkOut: Date,
  reservations: Reservation[],
  excludeReservationId?: string
): boolean {
  return reservations.some((r) => {
    if (r.roomId !== roomId) return false;
    if (r.status === "canceled") return false;
    if (excludeReservationId && r.id === excludeReservationId) return false;
    // Solapamiento de rangos semi-abiertos: un check-out el mismo día del
    // check-in de otra reserva en la misma habitación NO es un conflicto.
    return checkIn.getTime() < r.checkOut.getTime() && r.checkIn.getTime() < checkOut.getTime();
  });
}

export interface CreateReservationResult {
  success: boolean;
  reservation?: Reservation;
  error?: string;
}

/**
 * Crea una nueva reservación.
 * HOY: agrega al array en memoria, rechazando solapamientos (AUD-012).
 * MAÑANA: return apiClient.post("/reservations", data); — el backend debe
 * reforzar esto también con un constraint de exclusión por rango de fechas,
 * esta validación de aquí no basta por sí sola una vez haya usuarios concurrentes.
 */
export async function createReservation(
  data: Omit<Reservation, "id">
): Promise<CreateReservationResult> {
  // MAÑANA: return apiClient.post("/reservations", data);
  if (hasOverlap(data.roomId, data.checkIn, data.checkOut, MOCK_RESERVATIONS)) {
    return {
      success: false,
      error: "Esta habitación ya tiene una reservación activa que se solapa con esas fechas.",
    };
  }

  const newReservation: Reservation = {
    ...data,
    // AUD-013: Date.now() solo puede colisionar entre dos creaciones en el mismo
    // milisegundo; randomUUID() es resistente a colisiones sin dependencias nuevas.
    id: `res${crypto.randomUUID()}`,
  };
  MOCK_RESERVATIONS = [newReservation, ...MOCK_RESERVATIONS];
  return { success: true, reservation: newReservation };
}

/**
 * Actualiza el estado de una reservación.
 * HOY: muta el array en memoria.
 * MAÑANA: return apiClient.patch(`/reservations/${reservationId}/status`, { status });
 */
export async function updateReservationStatus(
  reservationId: string,
  status: Reservation["status"]
): Promise<boolean> {
  // MAÑANA: return apiClient.patch(`/reservations/${reservationId}/status`, { status });
  const idx = MOCK_RESERVATIONS.findIndex((r) => r.id === reservationId);
  if (idx === -1) return false;
  MOCK_RESERVATIONS[idx] = { ...MOCK_RESERVATIONS[idx], status };
  return true;
}

/**
 * Elimina / cancela una reservación.
 * HOY: cambia status a "canceled" en memoria.
 * MAÑANA: return apiClient.delete(`/reservations/${reservationId}`);
 */
export async function cancelReservation(reservationId: string): Promise<boolean> {
  // MAÑANA: return apiClient.delete(`/reservations/${reservationId}`);
  return updateReservationStatus(reservationId, "canceled");
}
