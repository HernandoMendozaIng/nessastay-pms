# ADR-008 — Facturación electrónica DIAN e IVA de alojamiento

**Estado:** Decisión de arquitectura tomada (no ser Proveedor Tecnológico). Implementación real pendiente de backend y de decisión comercial (Variante A/B, ver abajo). Se implementó hoy solo una señal de posible exención de IVA para revisión humana — nunca un descuento automático.
**Fecha:** 2026-08-29
**Investigación relacionada:** `documentacion/accounting/investigacion-dian.md`

## Contexto

Cada hotel cliente de NessaStay es, legalmente, el "facturador electrónico" — la obligación de facturar es de ellos, no de NessaStay. Convertirse en "Proveedor Tecnológico" acreditado por la DIAN (para poder ofrecer facturación electrónica como servicio a terceros) es un trámite corporativo formal: sociedad constituida en Colombia, objeto social específico, visita de verificación de la DIAN. No es una integración técnica de corto plazo.

Además, la investigación encontró que la exención de IVA para turistas extranjeros no residentes está bajo una reforma tributaria en discusión activa (julio de 2026) que podría eliminarla — es un dato que cambia con el tiempo, no una constante del sistema.

## Decisión 1 — No convertirse en Proveedor Tecnológico

NessaStay integra la facturación electrónica **vía API con un Proveedor Tecnológico ya acreditado por la DIAN**, en vez de intentar acreditarse ella misma. Dos variantes de negocio quedan abiertas, y son una decisión de Hernando y su socio, no algo que se resuelva en este documento:

- **Variante A:** cada hotel usa su propio Proveedor Tecnológico ya contratado; NessaStay solo envía los datos de la venta a la API de ese proveedor con las credenciales del hotel.
- **Variante B:** NessaStay negocia un acuerdo comercial con un Proveedor Tecnológico específico y lo ofrece integrado a todos sus clientes.

Ninguna de las dos está implementada todavía — ambas requieren backend (Fase 3-4) y, en el caso de la Variante B, una negociación comercial que no se investigó en esta pasada (comparar Siigo, Alegra, Factus, Gosocket u otros queda como tarea aparte).

## Decisión 2 — Nunca aplicar la exención de IVA a extranjeros de forma automática y silenciosa

Dado que (a) la exención depende de condiciones que el sistema no puede verificar por sí solo (registro RNT del hotel, si la venta califica como "paquete turístico") y (b) está sujeta a una reforma tributaria en curso cuyo desenlace no pude confirmar, la implementación de hoy **no** cobra 0% de IVA automáticamente a ningún huésped extranjero. En cambio:

- Se implementó `evaluateLodgingVatSignal()` en `src/lib/services/billing-tax.ts`: una función pura que, dado un huésped, devuelve una **señal** (`possibleExemption: boolean`, con `reason` y `requiresAccountantConfirmation: true` siempre en `true`) para que la interfaz pueda mostrarle al recepcionista o al administrador "este huésped podría calificar para exención de IVA turístico — confírmalo con el contador del hotel", nunca un descuento que se aplique solo.
- Esta función se probó explícitamente con casos de huésped extranjero y huésped colombiano, y el resultado siempre incluye la marca de confirmación requerida — no hay ningún camino de código que devuelva una exención "ya decidida".

## Consecuencias

- El sistema queda preparado para mostrar la señal de posible exención sin haber tomado ninguna decisión fiscal por el hotel — coherente con la prioridad del encargo original de nunca sacrificar cumplimiento por automatización.
- Cuando la reforma tributaria se resuelva (se apruebe, se archive, o cambie de forma), solo hay que actualizar el `reason` y la condición dentro de esta función — no hay lógica de facturación real construida sobre el supuesto de que la exención sigue vigente.
- La integración real de envío de facturas a un Proveedor Tecnológico queda en el roadmap de Fase 4, junto con el resto de la capa de servicios que hoy es mock.
