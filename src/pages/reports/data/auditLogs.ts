// ============================================================
// NessaStay PMS — Immutable Audit Log Service
// ============================================================
// Logs are stored in memory during the session (in a real system,
// these would be written to an append-only database with SHA-256 hashing).
// ============================================================

import { AuditLogEntry } from "@/lib/types/reports";

// ─── Simple hash (deterministic for demo; real app uses Web Crypto API) ──────
function generateHash(entry: Omit<AuditLogEntry, "hash">): string {
  const raw = JSON.stringify({
    ts: entry.timestamp.toISOString(),
    u: entry.userId,
    r: entry.reportId,
    a: entry.action,
    p: entry.previousData,
    n: entry.newData,
  });
  // Simple deterministic pseudo-hash for demo
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const hexHash = Math.abs(hash).toString(16).padStart(8, "0");
  // Make it look like a proper SHA-256 (64 chars)
  return Array.from({ length: 8 }, (_, i) =>
    (Math.abs(hash ^ (i * 0x9e3779b9)) >>> 0).toString(16).padStart(8, "0")
  ).join("");
}

// ─── Seed data (initial audit logs) ──────────────────────────
const SEED_LOGS: AuditLogEntry[] = [
  {
    id: "LOG-001",
    timestamp: new Date(Date.now() - 3600000 * 2),
    userId: "admin@hotelcaribe.com",
    userName: "Admin Hotel Caribe",
    userRole: "Administrador",
    hotelName: "Hotel Caribe Barranquilla",
    propertyId: "prop-hotel-caribe",
    shift: "Mañana (06:00 - 14:00)",
    reportId: "fin_cuadre_caja",
    reportName: "Cuadre de Caja",
    action: "view",
    hash: "a1b2c3d4e5f67890a1b2c3d4e5f67890a1b2c3d4e5f67890a1b2c3d4e5f67890",
  },
  {
    id: "LOG-002",
    timestamp: new Date(Date.now() - 3600000),
    userId: "subadmin@hotelcaribe.com",
    userName: "Sub-Admin Hotel",
    userRole: "Sub-Administrador",
    hotelName: "Hotel Caribe Barranquilla",
    propertyId: "prop-hotel-caribe",
    shift: "Tarde (14:00 - 22:00)",
    reportId: "rev_adr",
    reportName: "ADR (Tarifa Promedio Diaria)",
    action: "generate",
    hash: "b2c3d4e5f67890a1b2c3d4e5f67890a1b2c3d4e5f67890a1b2c3d4e5f678901b",
  },
  {
    id: "LOG-003",
    timestamp: new Date(Date.now() - 1800000),
    userId: "admin@hotelcaribe.com",
    userName: "Admin Hotel Caribe",
    userRole: "Administrador",
    hotelName: "Hotel Caribe Barranquilla",
    propertyId: "prop-hotel-caribe",
    shift: "Mañana (06:00 - 14:00)",
    reportId: "fin_cuadre_caja",
    reportName: "Cuadre de Caja",
    action: "modify",
    previousData: "Total Caja: $4.850.000 | Efectivo Contado: $4.800.000 | Diferencia: -$50.000",
    newData: "Total Caja: $4.850.000 | Efectivo Contado: $4.850.000 | Diferencia: $0 (Corrección por billetes extraviados y recuperados)",
    reason: "Se encontró un billete de $50.000 que había caído detrás del cajón de caja. Se ajusta el cuadre.",
    hash: "c3d4e5f67890a1b2c3d4e5f67890a1b2c3d4e5f67890a1b2c3d4e5f678901c2d",
  },
];

// ─── In-memory store (append-only in this session) ────────────
let auditLogStore: AuditLogEntry[] = [...SEED_LOGS];

// ─── Public API ───────────────────────────────────────────────

/** Add a new audit log entry. Returns the created entry. */
export function addAuditLog(
  entry: Omit<AuditLogEntry, "id" | "hash">
): AuditLogEntry {
  const withoutHash = { ...entry };
  const hash = generateHash(withoutHash as AuditLogEntry);
  const newEntry: AuditLogEntry = {
    ...entry,
    id: `LOG-${Date.now()}`,
    hash,
  };
  auditLogStore = [...auditLogStore, newEntry]; // Immutable push
  return newEntry;
}

/** Get all audit logs (most recent first) */
export function getAllAuditLogs(): AuditLogEntry[] {
  return [...auditLogStore].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

/** Get audit logs for a specific report */
export function getAuditLogsForReport(reportId: string): AuditLogEntry[] {
  return getAllAuditLogs().filter(l => l.reportId === reportId);
}

/** Get audit logs for a specific user */
export function getAuditLogsForUser(userId: string): AuditLogEntry[] {
  return getAllAuditLogs().filter(l => l.userId === userId);
}

/** Get only modification logs */
export function getModificationLogs(): AuditLogEntry[] {
  return getAllAuditLogs().filter(l => l.action === "modify");
}

/** Get recent logs (last N) */
export function getRecentLogs(n = 20): AuditLogEntry[] {
  return getAllAuditLogs().slice(0, n);
}
