import { describe, it, expect } from "vitest";
import {
  isPassportGuest,
  validateSireReportData,
  describeMissingFields,
  prepareSireReport,
  submitSireReport,
  getSireSubmissionLog,
  SireReportInput,
} from "../sire.service";

function validInput(overrides: Partial<SireReportInput> = {}): SireReportInput {
  return {
    firstName: "Juan",
    lastName: "García",
    docType: "passport",
    docNumber: "AB123456",
    nationality: "Perú",
    birthDate: "1990-05-15",
    movementType: "entrada",
    movementDate: new Date("2026-09-01"),
    propertyId: "p1",
    ...overrides,
  };
}

describe("isPassportGuest", () => {
  it("solo el tipo de documento 'passport' requiere reporte SIRE", () => {
    expect(isPassportGuest("passport")).toBe(true);
    expect(isPassportGuest("dni")).toBe(false);
    expect(isPassportGuest("cedula")).toBe(false);
  });
});

describe("validateSireReportData", () => {
  it("es válido cuando todos los campos requeridos están presentes", () => {
    const result = validateSireReportData(validInput());
    expect(result.valid).toBe(true);
    expect(result.missingFields).toEqual([]);
  });

  it("marca docType como faltante si no es 'passport' (dni/cedula no se reportan)", () => {
    const result = validateSireReportData(validInput({ docType: "dni" }));
    expect(result.valid).toBe(false);
    expect(result.missingFields).toContain("docType");
  });

  it("detecta cada campo obligatorio faltante individualmente", () => {
    expect(validateSireReportData({}).missingFields).toEqual(
      expect.arrayContaining([
        "firstName",
        "lastName",
        "docType",
        "docNumber",
        "nationality",
        "birthDate",
        "movementDate",
        "propertyId",
      ])
    );
  });

  it("no acepta strings vacíos o solo espacios como datos válidos", () => {
    const result = validateSireReportData(validInput({ firstName: "   " }));
    expect(result.valid).toBe(false);
    expect(result.missingFields).toContain("firstName");
  });
});

describe("describeMissingFields", () => {
  it("traduce los nombres de campo a una descripción legible en español", () => {
    const description = describeMissingFields(["docNumber", "nationality"]);
    expect(description).toContain("número de documento");
    expect(description).toContain("nacionalidad");
  });
});

describe("prepareSireReport", () => {
  it("prepara el reporte cuando los datos son válidos", () => {
    const result = prepareSireReport(validInput());
    expect(result.success).toBe(true);
    expect(result.report?.guestFullName).toBe("Juan García");
    expect(result.report?.pendingOfficialCatalogCodes).toBe(true);
    expect(result.report?.status).toBe("prepared");
  });

  it("rechaza la preparación y explica qué falta cuando los datos son incompletos", () => {
    const result = prepareSireReport(validInput({ nationality: "" }));
    expect(result.success).toBe(false);
    expect(result.report).toBeUndefined();
    expect(result.error).toMatch(/nacionalidad/);
  });

  it("rechaza la preparación para un huésped sin pasaporte", () => {
    const result = prepareSireReport(validInput({ docType: "cedula" }));
    expect(result.success).toBe(false);
  });
});

describe("submitSireReport — mock", () => {
  it("simula el envío y lo registra en el log en memoria", async () => {
    const { report } = prepareSireReport(validInput({ docNumber: "SUBMIT-TEST-1" }));
    const logBefore = getSireSubmissionLog().length;

    const submission = await submitSireReport(report!);

    expect(submission.status).toBe("sent");
    expect(submission.reportId).toBe(report!.id);
    expect(submission.submittedAt).toBeInstanceOf(Date);

    const logAfter = getSireSubmissionLog();
    expect(logAfter.length).toBe(logBefore + 1);
    expect(logAfter.some((s) => s.reportId === report!.id)).toBe(true);
  });
});
