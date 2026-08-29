// ============================================================
// NessaStay PMS — Cálculo de arqueo de caja (AUD-011)
// ============================================================
// Antes vivía inline dentro de Cashier.tsx, sin poder probarse aislado.
// No depende de ningún mock — es aritmética pura sobre lo que ya tiene
// el turno de caja en memoria (base + ingresos - egresos vs. lo contado).

export interface CashTransactionLike {
  type: "ingreso" | "egreso";
  amount: number;
}

export interface CashierBalance {
  totalIngresos: number;
  totalEgresos: number;
  theoreticalBalance: number;
  discrepancy: number;
}

export function calculateCashierBalance(
  baseAmount: number,
  transactions: CashTransactionLike[],
  declaredCash: number
): CashierBalance {
  const totalIngresos = transactions
    .filter((t) => t.type === "ingreso")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalEgresos = transactions
    .filter((t) => t.type === "egreso")
    .reduce((acc, t) => acc + t.amount, 0);
  const theoreticalBalance = baseAmount + totalIngresos - totalEgresos;
  const discrepancy = declaredCash - theoreticalBalance;

  return { totalIngresos, totalEgresos, theoreticalBalance, discrepancy };
}
