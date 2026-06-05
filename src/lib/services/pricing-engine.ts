// ============================================================
// NessaStay PMS — Motor de Precios SaaS (Mercado Colombia 2026)
// ============================================================

export interface PricingConfig {
  totalRooms: number; // Suma global de habitaciones (Sede principal + sedes extra)
  totalBranches: number;
  extraBranchesSizes?: number[]; // Tamaños de las sedes adicionales [sede2, sede3...]
  premiumSupport: boolean;
  billingCycle: BillingCycle;
  customDiscountName?: string;
  customDiscountPercent?: number; // Representado como decimal (ej. 0.10)
}

export type BillingCycle = "monthly" | "bimonthly" | "quarterly" | "semiannual" | "annual";

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: "Mensual",
  bimonthly: "Bimensual",
  quarterly: "Trimestral",
  semiannual: "Semestral",
  annual: "Anual",
};

export const BILLING_CYCLE_MONTHS: Record<BillingCycle, number> = {
  monthly: 1,
  bimonthly: 2,
  quarterly: 3,
  semiannual: 6,
  annual: 12,
};

export const BILLING_DISCOUNTS: Record<BillingCycle, number> = {
  monthly: 0,
  bimonthly: 0.08,    // Aumentado
  quarterly: 0.12,    // Aumentado
  semiannual: 0.18,   // Aumentado
  annual: 0.25,       // Aumentado a 25% para máxima retención
};

export interface PricingLineItem {
  concept: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PricingResult {
  breakdown: PricingLineItem[];
  totalMonthly: number;
  discountPercent: number;
  discountAmount: number;
  totalWithDiscount: number;
  billingCycle: BillingCycle;
  billingMonths: number;
  totalPeriod: number;
  customDiscountName?: string;
  customDiscountAmount?: number;
  supportCost: number; // Costo calculado del soporte (para mostrar en UI)
}

// ══════════════════════════════════════════════════════════
// Constantes de precio 2026 (COP)
// ══════════════════════════════════════════════════════════
// Modelo de precios NessaStay:
//   Base: $300.000 COP/mes con 15 habitaciones incluidas (~$75 USD)
//   Hab. extra: $15.000 COP/hab/mes (~$3.75 USD)
//   Sede extra: $150.000 COP/sede/mes (~$37.50 USD)
//   Soporte 24/7: Base $100.000 + $5.000 por habitación (escala con tamaño)
//
// Ejemplo hotel 15 hab sin soporte: $300.000 COP (~$75 USD)
// Ejemplo hotel 30 hab con soporte: $300K + $225K + $250K = $775K (~$194 USD)
// Competitivo vs Cloudbeds ($180-$400 USD) y RoomRaccoon ($200-$600 USD)
// ══════════════════════════════════════════════════════════

const BASE_ROOMS = 15;
const BASE_COST = 300_000;            // $300.000 COP/mes — Plan base con 15 hab
const EXTRA_ROOM_COST = 10_000;       // Costo base exportado por defecto
const EXTRA_BRANCH_COST_BASE = 150_000;  // $150.000 COP/sede adicional (< 25 hab)
const EXTRA_BRANCH_COST_LARGE = 200_000; // $200.000 COP/sede adicional (>= 25 hab)
const LARGE_BRANCH_THRESHOLD = 25;
const SMALL_HOTEL_DISCOUNT_PERCENTAGE = 0.15; // 15% de descuento para PYMES pequeñas (< 15 hab, 1 sede)

// Tarifa dinámica para habitaciones extras según el ciclo de facturación
export const EXTRA_ROOM_COST_BY_CYCLE: Record<BillingCycle, number> = {
  monthly: 10_000,
  bimonthly: 9_500,
  quarterly: 9_000,
  semiannual: 8_500,
  annual: 8_000,
};

// Soporte Premium 24/7 — ESCALA con el número de habitaciones
const SUPPORT_BASE_COST = 100_000;    // $100.000 COP base soporte
const SUPPORT_PER_ROOM = 5_000;       // +$5.000 COP por cada habitación del hotel

/**
 * Calcula el costo dinámico del soporte premium basado en el total de habitaciones.
 * Fórmula: $100.000 fijo hasta 15 hab. A partir de la hab 16: +$5.000/hab extra
 *
 * Ejemplos:
 *   5 hab  → $100.000 COP/mes (mínimo)
 *   15 hab → $100.000 COP/mes (mínimo)
 *   20 hab → $100K + (5 × $5K) = $125.000 COP/mes
 *   30 hab → $100K + (15 × $5K) = $175.000 COP/mes
 *   50 hab → $100K + (35 × $5K) = $275.000 COP/mes
 */
export function calculateSupportCost(totalRooms: number): number {
  const extraRooms = Math.max(0, totalRooms - BASE_ROOMS);
  return SUPPORT_BASE_COST + (extraRooms * SUPPORT_PER_ROOM);
}

/**
 * Calcula el costo total de la suscripción basado en la configuración.
 * Implementa la fórmula dinámica del mercado colombiano para hoteles PYME.
 */
export function calculateSubscriptionCost(config: PricingConfig): PricingResult {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("💰 PRICING ENGINE — Calculando suscripción NessaStay");
  console.log("═══════════════════════════════════════════════════════════");
  console.log(`   📊 Configuración:`);
  console.log(`      Habitaciones: ${config.totalRooms}`);
  console.log(`      Sedes: ${config.totalBranches}`);
  console.log(`      Soporte Premium: ${config.premiumSupport ? "Sí" : "No"}`);
  console.log(`      Ciclo: ${BILLING_CYCLE_LABELS[config.billingCycle]}`);

  const breakdown: PricingLineItem[] = [];

  // 1. Plan base (15 habitaciones incluidas)
  breakdown.push({
    concept: `Plan Base (${BASE_ROOMS} habitaciones incluidas)`,
    quantity: 1,
    unitPrice: BASE_COST,
    subtotal: BASE_COST,
  });
  console.log(`   [1] Base: $${BASE_COST.toLocaleString("es-CO")} COP (${BASE_ROOMS} hab incluidas)`);

  // 2. Habitaciones adicionales (más allá de las 15 del plan base)
  const extraRooms = Math.max(0, config.totalRooms - BASE_ROOMS);
  if (extraRooms > 0) {
    const dynamicRoomCost = EXTRA_ROOM_COST_BY_CYCLE[config.billingCycle];
    const extraRoomTotal = extraRooms * dynamicRoomCost;
    breakdown.push({
      concept: `Habitaciones adicionales (${extraRooms} × $${dynamicRoomCost.toLocaleString("es-CO")})`,
      quantity: extraRooms,
      unitPrice: dynamicRoomCost,
      subtotal: extraRoomTotal,
    });
    console.log(`   [2] Hab. extra: ${extraRooms} × $${dynamicRoomCost.toLocaleString("es-CO")} = $${extraRoomTotal.toLocaleString("es-CO")} COP`);
  }

  // 3. Sedes adicionales (primera incluida en el plan base)
  const extraBranchesCount = Math.max(0, config.totalBranches - 1);
  if (extraBranchesCount > 0) {
    const sizes = config.extraBranchesSizes || Array(extraBranchesCount).fill(0);
    
    for (let i = 0; i < extraBranchesCount; i++) {
      const branchSize = sizes[i] || 0;
      const isLarge = branchSize >= LARGE_BRANCH_THRESHOLD;
      const branchCost = isLarge ? EXTRA_BRANCH_COST_LARGE : EXTRA_BRANCH_COST_BASE;
      
      breakdown.push({
        concept: `Sede adicional ${i + 2}${branchSize > 0 ? ` (${branchSize} hab)` : ''}`,
        quantity: 1,
        unitPrice: branchCost,
        subtotal: branchCost,
      });
      console.log(`   [3] Sede extra ${i + 2}: $${branchCost.toLocaleString("es-CO")} COP`);
    }
  }

  // 4. Soporte Premium 24/7 — DINÁMICO según habitaciones
  const supportCost = calculateSupportCost(config.totalRooms);
  if (config.premiumSupport) {
    breakdown.push({
      concept: `Soporte 24/7 ($${SUPPORT_BASE_COST.toLocaleString("es-CO")} + ${config.totalRooms} hab × $${SUPPORT_PER_ROOM.toLocaleString("es-CO")})`,
      quantity: 1,
      unitPrice: supportCost,
      subtotal: supportCost,
    });
    console.log(`   [4] Soporte 24/7: $${SUPPORT_BASE_COST.toLocaleString("es-CO")} base + ${config.totalRooms} × $${SUPPORT_PER_ROOM.toLocaleString("es-CO")} = $${supportCost.toLocaleString("es-CO")} COP`);
  }

  // Descuento para pequeños hoteles (< 15 habitaciones completas y 1 sola sede)
  if (config.totalRooms < 15 && config.totalBranches === 1) {
    const subtotalSoFar = breakdown.reduce((sum, item) => sum + item.subtotal, 0);
    const shDiscountAmount = Math.round(subtotalSoFar * SMALL_HOTEL_DISCOUNT_PERCENTAGE);
    breakdown.push({
      concept: `Descuento Especial Pequeños Hoteles (-${SMALL_HOTEL_DISCOUNT_PERCENTAGE * 100}%)`,
      quantity: 1,
      unitPrice: -shDiscountAmount,
      subtotal: -shDiscountAmount,
    });
    console.log(`   [5] Dcto Pequeños Hoteles: -$${shDiscountAmount.toLocaleString("es-CO")} COP`);
  }

  // Total mensual
  const totalMonthly = breakdown.reduce((sum, item) => sum + item.subtotal, 0);
  console.log(`   ────────────────────────────────`);
  console.log(`   💵 Total mensual: $${totalMonthly.toLocaleString("es-CO")} COP`);

  // Descuento por ciclo de facturación
  const discountPercent = BILLING_DISCOUNTS[config.billingCycle];
  const discountAmount = Math.round(totalMonthly * discountPercent);

  // Descuento personalizado opcional
  const customDiscountPercent = config.customDiscountPercent || 0;
  const customDiscountAmount = Math.round(totalMonthly * customDiscountPercent);

  const totalWithDiscount = totalMonthly - discountAmount - customDiscountAmount;
  const billingMonths = BILLING_CYCLE_MONTHS[config.billingCycle];
  const totalPeriod = totalWithDiscount * billingMonths;

  if (discountPercent > 0) {
    console.log(`   🏷️ Descuento ${BILLING_CYCLE_LABELS[config.billingCycle]}: -${discountPercent * 100}% = -$${discountAmount.toLocaleString("es-CO")} COP`);
  }
  if (customDiscountAmount > 0) {
    console.log(`   🎁 Bono ${config.customDiscountName || "Personalizado"}: -${customDiscountPercent * 100}% = -$${customDiscountAmount.toLocaleString("es-CO")} COP`);
  }
  
  if (discountPercent > 0 || customDiscountAmount > 0) {
    console.log(`   💵 Total con descuento: $${totalWithDiscount.toLocaleString("es-CO")} COP/mes`);
  }
  console.log(`   📅 A pagar (${billingMonths} meses): $${totalPeriod.toLocaleString("es-CO")} COP`);
  console.log("═══════════════════════════════════════════════════════════");

  return {
    breakdown,
    totalMonthly,
    discountPercent,
    discountAmount,
    totalWithDiscount,
    billingCycle: config.billingCycle,
    billingMonths,
    totalPeriod,
    customDiscountAmount,
    customDiscountName: config.customDiscountName,
    supportCost,
  };
}

export { 
  BASE_ROOMS, 
  BASE_COST, 
  EXTRA_ROOM_COST, 
  EXTRA_BRANCH_COST_BASE as EXTRA_BRANCH_COST, // Export alias for backwards compatibility
  EXTRA_BRANCH_COST_LARGE,
  SUPPORT_BASE_COST, 
  SUPPORT_PER_ROOM 
};
