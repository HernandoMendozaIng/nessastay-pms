// ============================================================
// NessaStay PMS — SIRE Service (Migración Colombia)
// ============================================================
// Ver documentacion/sire/investigacion-sire.md y documentacion/decisions/ADR-007-integracion-sire.md
// antes de tocar este archivo.
//
// HOY: prepara y valida el reporte, y simula el envío (mock, con log en memoria).
// MAÑANA: submitSireReport() se reemplaza por la llamada real al endpoint
// verificado de Migración Colombia, usando las credenciales propias del hotel
// (nunca las de NessaStay) — solo cuando exista backend y se haya confirmado
// el contrato técnico oficial. NO se debe simular una llamada de red real aquí.
// ============================================================

export type SireDocType = "dni" | "passport" | "cedula";
export type SireMovementType = "entrada" | "salida";

// Solo los huéspedes con pasaporte se reportan en SIRE — los nacionales con
// cédula quedan fuera (confirmado triangulando la documentación de 3 PMS
// que operan en Colombia, ver investigación).
export function isPassportGuest(docType: SireDocType): boolean {
  return docType === "passport";
}

export interface SireReportInput {
  firstName: string;
  lastName: string;
  docType: SireDocType;
  docNumber: string;
  /** Hoy: nombre del país en texto. El código oficial de nacionalidad que usa
   *  SIRE está pendiente de conseguir (ver investigación, sección 6). */
  nationality: string;
  /** Fecha de nacimiento en formato ISO (yyyy-mm-dd). */
  birthDate: string;
  movementType: SireMovementType;
  movementDate: Date;
  propertyId: string;
}

export interface SireValidationResult {
  valid: boolean;
  missingFields: string[];
}

const REQUIRED_FIELD_LABELS: Record<string, string> = {
  firstName: "nombre",
  lastName: "apellido",
  docType: "tipo de documento (debe ser pasaporte)",
  docNumber: "número de documento",
  nationality: "nacionalidad",
  birthDate: "fecha de nacimiento",
  movementDate: "fecha de movimiento",
  propertyId: "propiedad",
};

export function validateSireReportData(input: Partial<SireReportInput>): SireValidationResult {
  const missingFields: string[] = [];

  if (!input.firstName?.trim()) missingFields.push("firstName");
  if (!input.lastName?.trim()) missingFields.push("lastName");
  if (input.docType !== "passport") missingFields.push("docType");
  if (!input.docNumber?.trim()) missingFields.push("docNumber");
  if (!input.nationality?.trim()) missingFields.push("nationality");
  if (!input.birthDate?.trim()) missingFields.push("birthDate");
  if (!input.movementDate) missingFields.push("movementDate");
  if (!input.propertyId?.trim()) missingFields.push("propertyId");

  return { valid: missingFields.length === 0, missingFields };
}

export function describeMissingFields(missingFields: string[]): string {
  return missingFields.map((f) => REQUIRED_FIELD_LABELS[f] ?? f).join(", ");
}

export interface SireReport {
  id: string;
  propertyId: string;
  guestFullName: string;
  docNumber: string;
  nationality: string;
  movementType: SireMovementType;
  movementDate: Date;
  status: "prepared";
  createdAt: Date;
  /** true mientras no se consiga el catálogo oficial de códigos de nacionalidad
   *  y ciudad — ver investigación. El reporte real de SIRE los necesita. */
  pendingOfficialCatalogCodes: true;
}

export interface PrepareSireReportResult {
  success: boolean;
  report?: SireReport;
  error?: string;
}

export function prepareSireReport(input: SireReportInput): PrepareSireReportResult {
  const validation = validateSireReportData(input);
  if (!validation.valid) {
    return {
      success: false,
      error: `Faltan datos requeridos por SIRE: ${describeMissingFields(validation.missingFields)}.`,
    };
  }

  return {
    success: true,
    report: {
      id: `sire-${crypto.randomUUID()}`,
      propertyId: input.propertyId,
      guestFullName: `${input.firstName} ${input.lastName}`.trim(),
      docNumber: input.docNumber,
      nationality: input.nationality,
      movementType: input.movementType,
      movementDate: input.movementDate,
      status: "prepared",
      createdAt: new Date(),
      pendingOfficialCatalogCodes: true,
    },
  };
}

export interface SireSubmissionResult {
  reportId: string;
  status: "sent" | "error";
  submittedAt: Date;
  errorMessage?: string;
}

// Log en memoria — HOY simula la trazabilidad que pide el encargo original
// (quién/qué/cuándo/resultado). MAÑANA esto vive en el audit log del backend.
const SIRE_SUBMISSION_LOG: SireSubmissionResult[] = [];

/**
 * MOCK — no llama a ningún servicio real. Ver el comentario al inicio del archivo.
 */
export async function submitSireReport(report: SireReport): Promise<SireSubmissionResult> {
  const result: SireSubmissionResult = {
    reportId: report.id,
    status: "sent",
    submittedAt: new Date(),
  };
  SIRE_SUBMISSION_LOG.push(result);
  return result;
}

export function getSireSubmissionLog(): SireSubmissionResult[] {
  return [...SIRE_SUBMISSION_LOG];
}
