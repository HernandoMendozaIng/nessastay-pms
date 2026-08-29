import { describe, it, expect } from "vitest";
import { calculateSupportCost, calculateSubscriptionCost, PricingConfig } from "../pricing-engine";

// Casos de calculateSupportCost tomados literalmente de los ejemplos documentados
// en el docstring de la función — son el oráculo más confiable disponible porque
// los escribió quien implementó la fórmula.
describe("calculateSupportCost", () => {
  it.each([
    { rooms: 5, expected: 100_000 },
    { rooms: 15, expected: 100_000 },
    { rooms: 20, expected: 125_000 },
    { rooms: 30, expected: 175_000 },
    { rooms: 50, expected: 275_000 },
  ])("con $rooms habitaciones cuesta $expected COP/mes de soporte", ({ rooms, expected }) => {
    expect(calculateSupportCost(rooms)).toBe(expected);
  });
});

function baseConfig(overrides: Partial<PricingConfig> = {}): PricingConfig {
  return {
    totalRooms: 15,
    totalBranches: 1,
    premiumSupport: false,
    billingCycle: "monthly",
    ...overrides,
  };
}

describe("calculateSubscriptionCost — plan base", () => {
  it("15 habitaciones, 1 sede, sin soporte, ciclo mensual: solo el plan base", () => {
    const result = calculateSubscriptionCost(baseConfig());

    expect(result.totalMonthly).toBe(300_000);
    expect(result.discountPercent).toBe(0);
    expect(result.totalWithDiscount).toBe(300_000);
    expect(result.totalPeriod).toBe(300_000);
    expect(result.billingMonths).toBe(1);
  });
});

describe("calculateSubscriptionCost — habitaciones adicionales", () => {
  it("cobra la tarifa mensual dinámica por cada habitación por encima de 15", () => {
    const result = calculateSubscriptionCost(baseConfig({ totalRooms: 20 }));
    // 5 habitaciones extra × $10.000 (tarifa mensual) = $50.000
    expect(result.totalMonthly).toBe(350_000);
  });

  it("la tarifa por habitación extra baja según el ciclo de facturación (anual = $8.000)", () => {
    const result = calculateSubscriptionCost(
      baseConfig({ totalRooms: 20, billingCycle: "annual" })
    );
    // 5 extra × $8.000 = $40.000 sobre el total mensual, antes del descuento por ciclo
    expect(result.totalMonthly).toBe(340_000);
  });
});

describe("calculateSubscriptionCost — sedes adicionales", () => {
  it("cobra $150.000 por una sede extra pequeña (< 25 habitaciones)", () => {
    const result = calculateSubscriptionCost(
      baseConfig({ totalBranches: 2, extraBranchesSizes: [10] })
    );
    expect(result.totalMonthly).toBe(300_000 + 150_000);
  });

  it("cobra $200.000 por una sede extra grande (>= 25 habitaciones)", () => {
    const result = calculateSubscriptionCost(
      baseConfig({ totalBranches: 2, extraBranchesSizes: [30] })
    );
    expect(result.totalMonthly).toBe(300_000 + 200_000);
  });

  it("la primera sede está incluida en el plan base (no se cobra aparte)", () => {
    const result = calculateSubscriptionCost(baseConfig({ totalBranches: 1 }));
    expect(result.breakdown.some((li) => li.concept.startsWith("Sede adicional"))).toBe(false);
  });
});

describe("calculateSubscriptionCost — soporte premium", () => {
  it("agrega el costo de soporte dinámico cuando premiumSupport es true", () => {
    const result = calculateSubscriptionCost(baseConfig({ premiumSupport: true }));
    expect(result.supportCost).toBe(100_000);
    expect(result.totalMonthly).toBe(300_000 + 100_000);
  });

  it("no agrega línea de soporte cuando premiumSupport es false, aunque supportCost se calcule igual", () => {
    const result = calculateSubscriptionCost(baseConfig({ premiumSupport: false }));
    expect(result.supportCost).toBe(100_000); // se calcula siempre, solo no se cobra
    expect(result.totalMonthly).toBe(300_000);
  });
});

describe("calculateSubscriptionCost — descuento pequeños hoteles", () => {
  it("aplica 15% de descuento cuando hay menos de 15 habitaciones y 1 sola sede", () => {
    const result = calculateSubscriptionCost(baseConfig({ totalRooms: 10 }));
    // Base $300.000 (no hay habitaciones "extra" porque 10 < 15) - 15% = $255.000
    expect(result.totalMonthly).toBe(255_000);
  });

  it("no aplica el descuento de pequeños hoteles si hay más de una sede", () => {
    const result = calculateSubscriptionCost(
      baseConfig({ totalRooms: 10, totalBranches: 2, extraBranchesSizes: [5] })
    );
    const hasDiscount = result.breakdown.some((li) => li.concept.includes("Pequeños Hoteles"));
    expect(hasDiscount).toBe(false);
  });
});

describe("calculateSubscriptionCost — descuento por ciclo de facturación", () => {
  it("ciclo anual aplica 25% de descuento y multiplica el total por 12 meses", () => {
    const result = calculateSubscriptionCost(baseConfig({ billingCycle: "annual" }));

    expect(result.discountPercent).toBe(0.25);
    expect(result.discountAmount).toBe(75_000); // 25% de 300.000
    expect(result.totalWithDiscount).toBe(225_000);
    expect(result.billingMonths).toBe(12);
    expect(result.totalPeriod).toBe(225_000 * 12);
  });

  it("ciclo mensual no aplica ningún descuento por ciclo", () => {
    const result = calculateSubscriptionCost(baseConfig({ billingCycle: "monthly" }));
    expect(result.discountPercent).toBe(0);
    expect(result.discountAmount).toBe(0);
  });
});

describe("calculateSubscriptionCost — descuento personalizado", () => {
  it("resta un descuento personalizado adicional sobre el total mensual", () => {
    const result = calculateSubscriptionCost(
      baseConfig({ customDiscountPercent: 0.1, customDiscountName: "Promo Lanzamiento" })
    );
    expect(result.customDiscountAmount).toBe(30_000); // 10% de 300.000
    expect(result.totalWithDiscount).toBe(270_000);
  });
});
