import { describe, it, expect } from "vitest";
import { calculateCashierBalance } from "../cashier-calculations";

describe("calculateCashierBalance (AUD-011)", () => {
  it("con caja recién abierta y sin movimientos, el balance teórico es el fondo base", () => {
    const result = calculateCashierBalance(100_000, [], 0);
    expect(result.totalIngresos).toBe(0);
    expect(result.totalEgresos).toBe(0);
    expect(result.theoreticalBalance).toBe(100_000);
  });

  it("suma ingresos y resta egresos sobre el fondo base", () => {
    const result = calculateCashierBalance(
      100_000,
      [
        { type: "ingreso", amount: 50_000 },
        { type: "ingreso", amount: 30_000 },
        { type: "egreso", amount: 20_000 },
      ],
      0
    );
    expect(result.totalIngresos).toBe(80_000);
    expect(result.totalEgresos).toBe(20_000);
    // 100.000 + 80.000 - 20.000
    expect(result.theoreticalBalance).toBe(160_000);
  });

  it("discrepancy es cero cuando el efectivo contado coincide exactamente con el teórico", () => {
    const result = calculateCashierBalance(100_000, [{ type: "ingreso", amount: 50_000 }], 150_000);
    expect(result.discrepancy).toBe(0);
  });

  it("discrepancy es positivo cuando hay más efectivo contado del esperado (sobrante)", () => {
    const result = calculateCashierBalance(100_000, [], 105_000);
    expect(result.discrepancy).toBe(5_000);
  });

  it("discrepancy es negativo cuando hay menos efectivo contado del esperado (faltante)", () => {
    const result = calculateCashierBalance(100_000, [], 90_000);
    expect(result.discrepancy).toBe(-10_000);
  });
});
