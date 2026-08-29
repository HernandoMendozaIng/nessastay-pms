# ADR-007 — Integración con SIRE (Migración Colombia)

**Estado:** Implementado parcialmente (capa de preparación/validación, mock). Integración real pendiente de backend + verificación técnica del API oficial.
**Fecha:** 2026-08-29
**Investigación relacionada:** `documentacion/sire/investigacion-sire.md`

## Contexto

Todo hotel que hospede extranjeros debe reportarlos en SIRE el mismo día del check-in. La investigación confirmó (triangulando 3 PMS que ya operan en Colombia) que el patrón real de integración es: cada hotel tiene sus propias credenciales SIRE (usuario y/o código de establecimiento, emitidas por Migración Colombia, no por el proveedor del software), y el PMS dispara el reporte cuando el recepcionista marca el check-in/check-out de un huésped con pasaporte.

## Decisión

Construir la capa de **preparación y validación** del reporte SIRE ahora mismo, siguiendo el mismo patrón `HOY: mock / MAÑANA: llamada real` que ya usa toda la capa de servicios del proyecto. **No** construir la llamada de red real todavía.

Razones para no ir más allá hoy:
1. No hay backend. Cualquier credencial SIRE capturada hoy tendría que guardarse en el navegador — el encargo original prohíbe explícitamente eso, sin excepciones.
2. No pude verificar el contrato técnico exacto de la API oficial de Migración Colombia (el PDF que la documenta es una imagen, no texto seleccionable). Simular una llamada a un endpoint no verificado sería inventar un contrato, no implementarlo.
3. El mecanismo de archivo plano sí está bien confirmado, pero automatizar su envío implicaría automatizar la interfaz de un portal de gobierno — el encargo pide explícitamente documentar riesgos antes de intentar eso, no intentarlo primero.

## Diseño implementado

`src/services/sire.service.ts`:

- `isPassportGuest(docType)` — solo huéspedes con pasaporte requieren reporte SIRE (confirmado por Kunas: nacionales con cédula no se reportan).
- `validateSireReportData(input)` — función pura que revisa qué campos obligatorios faltan (nombre, apellido, número de pasaporte, nacionalidad, fecha de nacimiento, fecha de movimiento) antes de intentar cualquier envío. Esto es útil ya mismo, incluso sin backend: se puede conectar a la UI de check-in para decirle al recepcionista "falta el número de pasaporte" antes de que llegue a un paso de envío real.
- `prepareSireReport(input)` — arma el registro con los datos disponibles, marcando explícitamente qué campos dependen de catálogos que todavía no están verificados (código de nacionalidad, código de ciudad de origen/destino — ver investigación).
- `submitSireReport(report)` — **mock**. Simula el envío y devuelve un estado (`sent` | `error`) con timestamp, igual que haría una llamada real, para que la UI y las pruebas ya puedan construirse contra esta forma. El comentario en el código dice explícitamente `MAÑANA: llamada real al endpoint verificado, con las credenciales del hotel`.
- Cada envío (real o mock) queda en un registro en memoria con timestamp, para que el patrón de auditoría (quién, cuándo, resultado) ya esté presente desde el diseño, tal como pide el encargo original en su sección de automatizaciones — no como algo que se agrega después.

## Lo que falta para una integración real (Fase 4+, no antes)

1. Leer manualmente (o conseguir en formato texto) el PDF oficial de "información API" de Migración Colombia, o contactarlos directamente, para confirmar endpoint, autenticación y payload exacto.
2. Conseguir el catálogo oficial de códigos de nacionalidad y de ciudad que usa SIRE.
3. Backend con almacenamiento cifrado de credenciales por hotel (nunca en el cliente) — depende de Fase 3.
4. Diseño de reintentos seguros e idempotentes (para no duplicar un reporte si la petición falla a medias) — el encargo original lo pide explícitamente.
5. Ligar el disparo real al evento de check-in/check-out ya existente en `CheckIn.tsx`, reemplazando el `sireData` que hoy no está conectado a nada.

## Consecuencias

- La UI de check-in puede empezar a usar `validateSireReportData` ya mismo para avisarle al recepcionista de datos faltantes, sin esperar al backend.
- Cuando llegue el momento de conectar la API real, el cambio es reemplazar el cuerpo de `submitSireReport`, no rediseñar el flujo — mismo principio que el resto del proyecto.
- Ningún dato de este servicio se envía a ningún lado hoy. Es seguro tenerlo activo en el prototipo.
