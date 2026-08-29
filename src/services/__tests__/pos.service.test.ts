import { describe, it, expect } from "vitest";
import { calculateOrderTotal, getMenu, getMenuByCategory, getMenuCategories } from "../pos.service";

describe("pos.service — lecturas del menú", () => {
  it("getMenu devuelve el menú completo", async () => {
    const menu = await getMenu();
    expect(menu.length).toBeGreaterThan(0);
  });

  it("getMenuByCategory filtra por categoría y solo devuelve ítems disponibles", async () => {
    const bar = await getMenuByCategory("bar");
    expect(bar.length).toBeGreaterThan(0);
    expect(bar.every((item) => item.category === "bar" && item.available)).toBe(true);
  });

  it("getMenuCategories devuelve categorías únicas", async () => {
    const categories = await getMenuCategories();
    expect(new Set(categories).size).toBe(categories.length);
  });
});

describe("calculateOrderTotal (AUD-011)", () => {
  it("retorna cero para una orden vacía", () => {
    expect(calculateOrderTotal([])).toEqual({ subtotal: 0, tax: 0, total: 0 });
  });

  it("calcula subtotal, impuesto y total para un solo ítem", () => {
    // $20.000 × 2 unidades, IVA 8%
    const result = calculateOrderTotal([{ quantity: 2, unitPrice: 20_000, taxRate: 0.08 }]);
    expect(result.subtotal).toBe(40_000);
    expect(result.tax).toBe(3_200); // 40.000 × 0.08
    expect(result.total).toBe(43_200);
  });

  it("suma correctamente una orden mixta con IVA 8% (comida) y 19% (bar) en el mismo pedido", () => {
    const result = calculateOrderTotal([
      { quantity: 1, unitPrice: 35_000, taxRate: 0.08 }, // Bandeja Paisa
      { quantity: 2, unitPrice: 8_000, taxRate: 0.19 },  // 2 cervezas nacionales
    ]);

    // Subtotal: 35.000 + (2 × 8.000) = 51.000
    expect(result.subtotal).toBe(51_000);
    // Impuesto: (35.000 × 0.08) + (16.000 × 0.19) = 2.800 + 3.040 = 5.840
    expect(result.tax).toBe(5_840);
    expect(result.total).toBe(56_840);
  });

  it("no muta el arreglo de ítems recibido", () => {
    const items = [{ quantity: 1, unitPrice: 10_000, taxRate: 0.19 }];
    const snapshot = JSON.parse(JSON.stringify(items));
    calculateOrderTotal(items);
    expect(items).toEqual(snapshot);
  });
});
