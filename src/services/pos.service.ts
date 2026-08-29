// ============================================================
// NessaStay PMS — POS Service (Capa de Servicios v1)
// ============================================================
// HOY: retorna datos mock de src/lib/mock-data/pos-menu.ts
// MAÑANA: reemplazar cuerpo de cada función con llamadas HTTP
//         import { apiClient } from "@/lib/api-client";
// ============================================================

import { MenuItem } from "@/lib/types/pos";

// ─── Cálculo de totales de orden (AUD-011) ───────────────────────────────────
// Antes vivía duplicado dentro de RestaurantPOS.tsx (y potencialmente Cashier.tsx),
// sin forma de probarlo aislado. Cada ítem del menú tiene su propio taxRate
// (8% comida, 19% bar), así que una orden mixta necesita sumar el impuesto
// ítem por ítem, no aplicar una sola tasa al subtotal completo.

export interface OrderTotalLineItem {
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

export interface OrderTotal {
  subtotal: number;
  tax: number;
  total: number;
}

export function calculateOrderTotal(items: OrderTotalLineItem[]): OrderTotal {
  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const tax = items.reduce((acc, item) => acc + item.unitPrice * item.quantity * item.taxRate, 0);
  return { subtotal, tax, total: subtotal + tax };
}

// ─── Datos mock centralizados ────────────────────────────────────────────────
// Movidos desde src/lib/mock-data/pos-menu.ts

export const MOCK_MENU: MenuItem[] = [
  // ---- Desayunos ----
  { id: "m1", name: "Desayuno Continental", category: "desayunos", price: 18000, taxRate: 0.08, available: true, description: "Jugo, pan, mermelada, café o chocolate" },
  { id: "m2", name: "Desayuno Americano", category: "desayunos", price: 25000, taxRate: 0.08, available: true, description: "Huevos, pan tostado, tocino, fruta, café" },
  { id: "m3", name: "Huevos al Gusto", category: "desayunos", price: 12000, taxRate: 0.08, available: true, description: "Revueltos, fritos o en omelette" },
  { id: "m4", name: "Pancakes con Miel", category: "desayunos", price: 15000, taxRate: 0.08, available: true, description: "3 pancakes con miel de maple y fruta" },

  // ---- Bebidas ----
  { id: "m5", name: "Agua Mineral", category: "bebidas", price: 5000, taxRate: 0.08, available: true },
  { id: "m6", name: "Jugo Natural", category: "bebidas", price: 8000, taxRate: 0.08, available: true, description: "Naranja, maracuyá o lulada" },
  { id: "m7", name: "Gaseosa", category: "bebidas", price: 6000, taxRate: 0.08, available: true },
  { id: "m8", name: "Café Americano", category: "bebidas", price: 5000, taxRate: 0.08, available: true },
  { id: "m9", name: "Limonada de Coco", category: "bebidas", price: 10000, taxRate: 0.08, available: true },

  // ---- Entradas ----
  { id: "m10", name: "Ceviche de Camarón", category: "entradas", price: 28000, taxRate: 0.08, available: true, description: "Camarón fresco, limón, ají, cebolla morada" },
  { id: "m11", name: "Patacones con Hogao", category: "entradas", price: 14000, taxRate: 0.08, available: true },
  { id: "m12", name: "Sopa del Día", category: "entradas", price: 12000, taxRate: 0.08, available: true },
  { id: "m13", name: "Ensalada Tropical", category: "entradas", price: 16000, taxRate: 0.08, available: true, description: "Mix de verdes, mango, aguacate, vinagreta" },

  // ---- Platos Fuertes ----
  { id: "m14", name: "Bandeja Paisa", category: "platos_fuertes", price: 35000, taxRate: 0.08, available: true, description: "Fríjoles, arroz, carne, chicharrón, huevo, tajada" },
  { id: "m15", name: "Pescado a la Plancha", category: "platos_fuertes", price: 38000, taxRate: 0.08, available: true, description: "Mojarra roja con patacones y ensalada" },
  { id: "m16", name: "Lomo de Res", category: "platos_fuertes", price: 45000, taxRate: 0.08, available: true, description: "Corte premium con guarnición al gusto" },
  { id: "m17", name: "Arroz con Mariscos", category: "platos_fuertes", price: 42000, taxRate: 0.08, available: true, description: "Arroz meloso con camarón, calamar y pulpo" },
  { id: "m18", name: "Pollo al Limón", category: "platos_fuertes", price: 28000, taxRate: 0.08, available: true, description: "Pechuga de pollo, salsa de limón, verduras" },

  // ---- Postres ----
  { id: "m19", name: "Tres Leches", category: "postres", price: 12000, taxRate: 0.08, available: true },
  { id: "m20", name: "Helado Artesanal", category: "postres", price: 8000, taxRate: 0.08, available: true, description: "Coco, maracuyá o chocolate" },
  { id: "m21", name: "Flan de Caramelo", category: "postres", price: 10000, taxRate: 0.08, available: true },

  // ---- Bar & Cocteles ----
  { id: "m22", name: "Cerveza Nacional", category: "bar", price: 8000, taxRate: 0.19, available: true },
  { id: "m23", name: "Cerveza Importada", category: "bar", price: 14000, taxRate: 0.19, available: true },
  { id: "m24", name: "Mojito", category: "bar", price: 22000, taxRate: 0.19, available: true, description: "Ron, menta, limón, azúcar, soda" },
  { id: "m25", name: "Piña Colada", category: "bar", price: 25000, taxRate: 0.19, available: true, description: "Ron, crema de coco, jugo de piña" },
  { id: "m26", name: "Margarita", category: "bar", price: 24000, taxRate: 0.19, available: true, description: "Tequila, triple sec, limón, sal" },
  { id: "m27", name: "Copa de Vino Tinto", category: "bar", price: 18000, taxRate: 0.19, available: true },
  { id: "m28", name: "Aguardiente (Botella)", category: "bar", price: 65000, taxRate: 0.19, available: true },
  { id: "m29", name: "Ron Añejo (Trago)", category: "bar", price: 15000, taxRate: 0.19, available: true },
];

// ─── Funciones del servicio ──────────────────────────────────────────────────

/**
 * Obtiene el menú completo de un establecimiento.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/menu`);
 */
export async function getMenu(_propertyId?: string): Promise<MenuItem[]> {
  return [...MOCK_MENU];
}

/**
 * Obtiene los ítems de menú filtrados por categoría.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/menu?category=${category}`);
 */
export async function getMenuByCategory(
  category: string,
  _propertyId?: string
): Promise<MenuItem[]> {
  return MOCK_MENU.filter((m) => m.category === category && m.available);
}

/**
 * Obtiene las categorías únicas del menú.
 * MAÑANA: return apiClient.get(`/properties/${propertyId}/menu/categories`);
 */
export async function getMenuCategories(_propertyId?: string): Promise<string[]> {
  return [...new Set(MOCK_MENU.map((m) => m.category))];
}

/**
 * Actualiza la disponibilidad de un ítem del menú.
 * MAÑANA: return apiClient.patch(`/menu/${itemId}`, { available });
 */
export async function updateMenuItemAvailability(
  itemId: string,
  available: boolean
): Promise<boolean> {
  const item = MOCK_MENU.find((m) => m.id === itemId);
  if (!item) return false;
  (item as { available: boolean }).available = available;
  return true;
}
