// ============================================================
// NessaStay PMS — Rooms Service (Capa de Servicios v1)
// ============================================================
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
// ============================================================

import { HotelRoom, RoomRate } from "@/lib/types/auth";
import {
  MOCK_HOTEL_ROOMS,
  MOCK_ROOM_RATES,
  getRoomsByProperty,
  getRatesByProperty,
} from "@/services/tenants.service";

// Estado mutable en memoria
let rooms: HotelRoom[] = [...MOCK_HOTEL_ROOMS];
let rates: RoomRate[] = [...MOCK_ROOM_RATES];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Obtiene las habitaciones de una propiedad.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/rooms`);
 */
export async function getRooms(propertyId: string): Promise<HotelRoom[]> {
  await delay(600);
  return getRoomsByProperty(propertyId);
}

/**
 * Obtiene todas las habitaciones (uso admin).
 * MAÑANA: return apiClient.get("/rooms");
 */
export async function getAllRooms(): Promise<HotelRoom[]> {
  return [...rooms];
}

/**
 * Actualiza el estado activo/inactivo de una habitación.
 * MAÑANA: return apiClient.patch(`/rooms/${roomId}`, { active });
 */
export async function updateRoomActive(
  roomId: string,
  active: boolean
): Promise<boolean> {
  const idx = rooms.findIndex((r) => r.id === roomId);
  if (idx === -1) return false;
  rooms[idx] = { ...rooms[idx], active };
  return true;
}

/**
 * Crea una nueva habitación.
 * MAÑANA: return apiClient.post(`/properties/${propertyId}/rooms`, data);
 */
export async function createRoom(
  data: Omit<HotelRoom, "id">
): Promise<HotelRoom> {
  // AUD-013: Date.now() solo puede colisionar entre dos creaciones en el mismo
  // milisegundo; randomUUID() es resistente a colisiones sin dependencias nuevas.
  const newRoom: HotelRoom = { ...data, id: `rm${crypto.randomUUID()}` };
  rooms = [newRoom, ...rooms];
  return newRoom;
}

// ─── Tarifas ─────────────────────────────────────────────────────────────────

/**
 * Obtiene las tarifas de una propiedad.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/rates`);
 */
export async function getRates(propertyId: string): Promise<RoomRate[]> {
  return getRatesByProperty(propertyId);
}

/**
 * Obtiene todas las tarifas (uso admin).
 * MAÑANA: return apiClient.get("/rates");
 */
export async function getAllRates(): Promise<RoomRate[]> {
  return [...rates];
}

/**
 * Actualiza una tarifa existente.
 * MAÑANA: return apiClient.put(`/rates/${rateId}`, data);
 */
export async function updateRate(
  rateId: string,
  data: Partial<RoomRate>
): Promise<boolean> {
  const idx = rates.findIndex((r) => r.id === rateId);
  if (idx === -1) return false;
  rates[idx] = { ...rates[idx], ...data };
  return true;
}

/**
 * Crea una nueva tarifa.
 * MAÑANA: return apiClient.post(`/properties/${propertyId}/rates`, data);
 */
export async function createRate(data: Omit<RoomRate, "id">): Promise<RoomRate> {
  // AUD-013: Date.now() solo puede colisionar entre dos creaciones en el mismo
  // milisegundo; randomUUID() es resistente a colisiones sin dependencias nuevas.
  const newRate: RoomRate = { ...data, id: `rate${crypto.randomUUID()}` };
  rates = [newRate, ...rates];
  return newRate;
}
