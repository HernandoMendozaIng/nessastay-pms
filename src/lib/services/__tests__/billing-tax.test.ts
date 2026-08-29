import { describe, it, expect } from "vitest";
import { evaluateLodgingVatSignal } from "../billing-tax";

describe("evaluateLodgingVatSignal", () => {
  it("no marca posible exención para un huésped colombiano", () => {
    const signal = evaluateLodgingVatSignal({ guestNationalityCountry: "Colombia" });
    expect(signal.possibleExemption).toBe(false);
  });

  it("marca posible exención para un huésped extranjero", () => {
    const signal = evaluateLodgingVatSignal({ guestNationalityCountry: "España" });
    expect(signal.possibleExemption).toBe(true);
  });

  it("NO marca exención para un extranjero que se sabe residente en Colombia", () => {
    const signal = evaluateLodgingVatSignal({
      guestNationalityCountry: "España",
      isColombianResident: true,
    });
    expect(signal.possibleExemption).toBe(false);
  });

  it("siempre exige confirmación humana, sin importar el resultado", () => {
    const colombiano = evaluateLodgingVatSignal({ guestNationalityCountry: "Colombia" });
    const extranjero = evaluateLodgingVatSignal({ guestNationalityCountry: "México" });
    expect(colombiano.requiresAccountantConfirmation).toBe(true);
    expect(extranjero.requiresAccountantConfirmation).toBe(true);
  });

  it("la razón explica el porqué en ambos casos, no solo devuelve un booleano ciego", () => {
    const signal = evaluateLodgingVatSignal({ guestNationalityCountry: "Argentina" });
    expect(signal.reason.length).toBeGreaterThan(20);
  });

  it("no distingue mayúsculas/minúsculas o espacios al comparar el país", () => {
    const signal = evaluateLodgingVatSignal({ guestNationalityCountry: "  colombia  " });
    expect(signal.possibleExemption).toBe(false);
  });
});
