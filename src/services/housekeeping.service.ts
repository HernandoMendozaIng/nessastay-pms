// ============================================================
// NessaStay PMS — Housekeeping Service (Capa de Servicios v1)
// ============================================================
// HOY: gestiona estados de limpieza en memoria
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
// ============================================================

// ─── Tipos locales de Housekeeping ───────────────────────────────────────────

export type CleaningStatus =
  | "clean"
  | "dirty"
  | "in_progress"
  | "inspecting"
  | "blocked";

export interface RoomCleaningState {
  roomId: string;
  roomNumber: string;
  floor: number;
  type: string;
  status: CleaningStatus;
  assignedTo?: string;
  lastUpdated: Date;
  notes?: string;
}

// ─── Estado mock en memoria ──────────────────────────────────────────────────
// Se inicializa a partir de las habitaciones de la propiedad p1

const MOCK_CLEANING_STATES: RoomCleaningState[] = [
  { roomId: "rm1", roomNumber: "101", floor: 1, type: "single", status: "dirty", lastUpdated: new Date() },
  { roomId: "rm2", roomNumber: "102", floor: 1, type: "double", status: "clean", lastUpdated: new Date() },
  { roomId: "rm3", roomNumber: "103", floor: 1, type: "double", status: "in_progress", assignedTo: "u3", lastUpdated: new Date() },
  { roomId: "rm4", roomNumber: "104", floor: 1, type: "twin", status: "inspecting", lastUpdated: new Date() },
  { roomId: "rm5", roomNumber: "201", floor: 2, type: "suite", status: "clean", lastUpdated: new Date() },
  { roomId: "rm6", roomNumber: "202", floor: 2, type: "deluxe", status: "dirty", lastUpdated: new Date() },
  { roomId: "rm7", roomNumber: "203", floor: 2, type: "family", status: "clean", lastUpdated: new Date() },
  { roomId: "rm8", roomNumber: "204", floor: 2, type: "double", status: "blocked", notes: "En reparación", lastUpdated: new Date() },
  { roomId: "rm9", roomNumber: "301", floor: 3, type: "suite", status: "dirty", lastUpdated: new Date() },
  { roomId: "rm10", roomNumber: "302", floor: 3, type: "deluxe", status: "clean", lastUpdated: new Date() },
];

// ─── Funciones del servicio ──────────────────────────────────────────────────

/**
 * Obtiene los estados de limpieza de todas las habitaciones.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/housekeeping`);
 */
export async function getCleaningStates(
  _propertyId?: string
): Promise<RoomCleaningState[]> {
  return [...MOCK_CLEANING_STATES];
}

/**
 * Actualiza el estado de limpieza de una habitación.
 * MAÑANA: return apiClient.patch(`/housekeeping/${roomId}`, { status, assignedTo, notes });
 */
export async function updateCleaningState(
  roomId: string,
  update: Partial<Pick<RoomCleaningState, "status" | "assignedTo" | "notes">>
): Promise<boolean> {
  const idx = MOCK_CLEANING_STATES.findIndex((r) => r.roomId === roomId);
  if (idx === -1) return false;
  MOCK_CLEANING_STATES[idx] = {
    ...MOCK_CLEANING_STATES[idx],
    ...update,
    lastUpdated: new Date(),
  };
  return true;
}

/**
 * Asigna una habitación a una persona de limpieza.
 * MAÑANA: return apiClient.post(`/housekeeping/${roomId}/assign`, { userId });
 */
export async function assignRoom(
  roomId: string,
  userId: string
): Promise<boolean> {
  return updateCleaningState(roomId, {
    assignedTo: userId,
    status: "in_progress",
  });
}

/**
 * Marca una habitación como lista para inspección.
 * MAÑANA: return apiClient.post(`/housekeeping/${roomId}/ready-for-inspection`);
 */
export async function markReadyForInspection(roomId: string): Promise<boolean> {
  return updateCleaningState(roomId, { status: "inspecting" });
}

/**
 * Aprueba la inspección y marca la habitación como limpia.
 * MAÑANA: return apiClient.post(`/housekeeping/${roomId}/approve`);
 */
export async function approveInspection(roomId: string): Promise<boolean> {
  return updateCleaningState(roomId, { status: "clean", assignedTo: undefined });
}
