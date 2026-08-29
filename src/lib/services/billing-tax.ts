// ============================================================
// NessaStay PMS — Señales tributarias de facturación (Colombia)
// ============================================================
// Ver documentacion/accounting/investigacion-dian.md y
// documentacion/decisions/ADR-008-facturacion-electronica-dian.md antes de tocar esto.
//
// IMPORTANTE: nada de este archivo aplica un descuento o exención de forma
// automática. La exención de IVA turístico para extranjeros no residentes
// depende de condiciones que el software no puede verificar por sí solo
// (registro RNT del hotel, si la venta califica como "paquete turístico"), y
// está sujeta a una reforma tributaria en discusión a la fecha de la
// investigación. Estas funciones solo producen una SEÑAL para que un humano
// (recepción/contador) decida — nunca un total ya descontado.
// ============================================================

export interface LodgingVatSignalInput {
  /** Nombre del país del huésped, ej. "Colombia", "España". */
  guestNationalityCountry: string;
  /** Si se sabe con certeza que el huésped reside en Colombia aunque su
   *  nacionalidad sea otra (la exención es por residencia, no solo nacionalidad). */
  isColombianResident?: boolean;
}

export interface LodgingVatSignal {
  possibleExemption: boolean;
  /** Siempre true — ninguna llamada a esta función basta para decidir el cobro real. */
  requiresAccountantConfirmation: true;
  reason: string;
}

export function evaluateLodgingVatSignal(input: LodgingVatSignalInput): LodgingVatSignal {
  const country = input.guestNationalityCountry?.trim();
  const isForeign = !!country && country.toLowerCase() !== "colombia";
  const treatedAsResident = input.isColombianResident === true;

  if (!isForeign || treatedAsResident) {
    return {
      possibleExemption: false,
      requiresAccountantConfirmation: true,
      reason:
        "Huésped colombiano o tratado como residente en Colombia: no aplica la exención de IVA turístico para no residentes.",
    };
  }

  return {
    possibleExemption: true,
    requiresAccountantConfirmation: true,
    reason:
      "Huésped extranjero no residente: podría calificar para la exención de IVA en servicios " +
      "turísticos, sujeta a que el hotel esté registrado en el RNT y a cómo se estructura la venta. " +
      "Hay además una reforma tributaria en discusión que podría eliminar esta exención (ver " +
      "documentacion/accounting/investigacion-dian.md). Confirmar con el contador del hotel antes de aplicar " +
      "cualquier descuento — este sistema nunca lo aplica solo.",
  };
}
