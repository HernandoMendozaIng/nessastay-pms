# Roadmap

Ajustado a la realidad del proyecto en agosto 2026: frontend maduro, cero backend, capa de servicios en construcción avanzada. No repito las fases genéricas del encargo original tal cual — las adapto a lo que realmente falta, en el orden que tiene sentido para no rehacer trabajo.

## Fase 0 — Descubrimiento y auditoría ✅ (esta entrega)
Hecho: inventario real del stack, corrección de la asunción de Firebase, matriz de hallazgos (`audit/2026-08-29-fase0-descubrimiento.md`), arquitectura objetivo (`architecture/overview.md`), primera decisión técnica documentada (`decisions/ADR-001-backend-y-base-de-datos.md`).

## Fase 1 — Higiene y base para trabajar en equipo (corto plazo, no bloquea nada más)
- ✅ Resuelto: AUD-001 (un solo lockfile, `package-lock.json`) y AUD-007 (archivos sueltos de la raíz limpiados), `.gitignore` actualizado para que no vuelvan.
- ✅ CI mínimo (AUD-002): `.github/workflows/ci.yml` — lint + typecheck + test + build en cada PR y push a main. Validado en un checkout limpio real (worktree temporal), no solo "se ve bien" en el archivo.
- ✅ AUD-014 (dependencias): `npm audit fix` resolvió 17 de 21 vulnerabilidades sin cambios de versión mayor. Quedan 4 atadas a react-router v6→v7 (breaking, pendiente como tarea propia).
- ✅ AUD-003 resuelto (31 de agosto, tras identificar que el WIP relacionado no era de Juanj020 sino un WIP local huérfano en la máquina de Hernando): se comprobó que dejando `react-refresh/only-export-components` en `"warn"` (su valor original) el lint sigue pasando limpio — no hacía falta apagarla. `eslint.config.js` se dejó sin cambios. Los 5 errores de `@typescript-eslint/no-explicit-any` que sí eran reales (en `ReportCenter.test.tsx`/`ReportViewer.test.tsx`, parte de ese mismo WIP) se corrigieron tipando correctamente en vez de silenciar.
- ✅ AUD-016 (`npm run typecheck` no revisaba nada — ver Fase 2/3, hallazgo del 31 de agosto): corregido, pusheado. Reveló 18 errores de TypeScript preexistentes en código ajeno a esta sesión — quedan documentados, sin corregir, como decisión de prioridad de Hernando y Juanj020.

## Fase 2 — Terminar de estabilizar la UI sobre la capa de servicios ✅ (cerrada el 29 de agosto)
Esto era continuar el plan que ya estaba en marcha, no uno nuevo. Los 4 objetivos que se planteó esta fase están cumplidos:

- ✅ Verificado: ya no queda ningún módulo importando mocks fuera de `src/services/` — todo lo que se veía como `MOCK_*` en páginas viene de un servicio, no de un `mock-data/` disperso. Ese punto del plan original de Juanj020 ya está cerrado.
- ✅ AUD-009 (cobertura de lo que maneja dinero y permisos) resuelto en la capa de servicios: `auth.service.ts`, la matriz `ROLE_PERMISSIONS` completa, `pricing-engine.ts`, `reservations.service.ts`, `housekeeping.service.ts`, `tickets.service.ts`, `pos.service.ts` y `cashier-calculations.ts` — 106 tests nuevos (13 preexistentes + 106 = 119 tests en toda la suite, estable en corridas repetidas, ver `audit/2026-08-29-fase0-descubrimiento.md`).
- ✅ AUD-011 corregido: `calculateOrderTotal` extraído a `pos.service.ts`, `calculateCashierBalance` extraído a `lib/services/cashier-calculations.ts`, ambos ya conectados en `RestaurantPOS.tsx` y `Cashier.tsx` reemplazando el cálculo inline.
- ✅ AUD-012 corregido: `hasOverlap()` (función pura, 10 tests) + `createReservation` ahora rechaza solapamientos.
- ✅ AUD-013 corregido en `reservations.service.ts` y `tickets.service.ts` (`crypto.randomUUID()` en vez de `Date.now()`), con test de regresión. Pendiente en `rooms.service.ts` y `users.service.ts` — están en WIP ajeno, se corrigen cuando ese WIP se cierre.
- ✅ Revisado (sin modificar, está en WIP) AUD-006: `useSettings.ts` ya implementa la persistencia puente de forma razonable. Falta solo un comentario marcándolo como temporal.

**Se descarta, a propósito, de "Fase 2 completa":** cobertura de test de página completa para el resto de los ~30 módulos (quedan ~25 sin ningún test). No es un objetivo de esta fase — es un trabajo de fondo, abierto, más caro por página que por función pura, y las páginas siguen cambiando activamente (WIP). Queda como backlog continuo, no como bloqueante de ninguna fase futura.

**Queda pendiente, sin fase asignada:** cuando alguna pantalla empiece a llamar a `createReservation` (probablemente el formulario de nueva reserva en `Reservations.tsx` o `CheckIn.tsx`), tiene que manejar `result.success === false` mostrándole el conflicto al recepcionista — no ignorarlo. Lo mismo aplica si algún día se llama a `calculateOrderTotal`/`calculateCashierBalance` desde un lugar nuevo: ya están probadas, solo falta que quien las use maneje sus resultados correctamente.

## Fase 3 — Diseño de base de datos y backend (Supabase, según ADR-001, pendiente de confirmación)
- ✅ Esquema relacional completo diseñado en `architecture/database-schema.md`: identidad/tenancy, habitaciones/tarifas, huéspedes/reservas (con `exclude using gist` para AUD-012 a nivel de base de datos, no solo de aplicación), check-in y documentos, SIRE (`sire_reports`), POS/restaurante, caja, facturación electrónica (`invoices`, informada por ADR-008), housekeeping/tickets, SaaS/suscripciones, y auditoría genérica — derivado de los tipos TypeScript que ya existen, no inventado desde cero.
- ✅ Patrón de Row Level Security por `tenant_id` diseñado (función `current_tenant_id()` que lee del JWT, nunca de un parámetro del cliente) — resuelve AUD-005 en el diseño. Falta implementarlo cuando exista el proyecto Supabase real.
- Pendiente: crear el proyecto Supabase real y convertir este diseño en migraciones SQL ejecutables — no antes de confirmar ADR-001 con Hernando y Juanj020.
- Pendiente: reemplazo de `auth.service.ts` por Supabase Auth.
- Pendiente: tests de integración que confirmen que un tenant no puede leer ni escribir datos de otro — solo tienen sentido contra una base de datos real, no contra el diseño en papel.

## Fase 4 — Reemplazo mecánico de la capa de servicios

- ✅ El diseño de la Fase 3 ya se convirtió en SQL ejecutable: `supabase/migrations/20260829163512_init_schema.sql` (scaffolded con el CLI oficial de Supabase, `npx supabase init` + `npx supabase migration new`, no una carpeta armada a mano). 25 tablas, el constraint `EXCLUDE USING gist` de AUD-012, 28 políticas de Row Level Security con el patrón de `current_tenant_id()` leído del JWT, e índices. La sintaxis se validó con `pgsql-parser` (usa `libpg_query`, el mismo parser de Postgres): 86 sentencias, cero errores.
- **Bloqueado, de verdad, en algo que solo Hernando/Juanj020 pueden hacer:** no hay Docker en este entorno, así que no se pudo correr `supabase start` + `supabase db reset` para validar la *ejecución* real (que `auth.jwt()` funcione, que las extensiones estén disponibles, etc.) — solo la sintaxis. Y para ir más allá de esto — reemplazar los `MOCK_*` por llamadas reales — hace falta un proyecto Supabase real, que implica crear una cuenta, decidir el plan/costo, y generar credenciales. Ninguna de esas cosas se puede hacer sin que ustedes las hagan directamente; no es una tarea de ingeniería que se pueda resolver sola.
- Próximo paso concreto cuando decidan seguir: `npx supabase login`, crear el proyecto, `npx supabase link`, correr esta migración contra él (`npx supabase db push`), y solo entonces reemplazar el cuerpo de cada `src/services/*.ts` — siguiendo el patrón que ya dejaron los comentarios `// MAÑANA:` en el código. Las páginas no deberían necesitar cambios si la Fase 2 se hizo bien.

## Fase 5 — Seguridad aplicada sobre el sistema ya con backend
Los 20 controles del checklist del encargo original solo tienen sentido auditarlos uno por uno cuando exista superficie real que auditar (API, base de datos, sesiones de servidor). Hacerlo hoy sobre un frontend sin backend produciría una lista de "N/A — no aplica todavía" para la mitad de los puntos. Se retoma completo en esta fase, con matriz punto por punto contra el backend real.

## Fase 6 — QA de flujos críticos end-to-end
- ✅ AUD-015: Playwright estaba roto (no solo sin tests — el paquete que importaba la config no existe). Corregido, y primer test E2E real: `e2e/login.spec.ts` (6 casos, login no depende de backend ni toca WIP ajeno). **Verificado el 31/08/2026: 6/6 pasan contra Chromium real.** La primera corrida falló por completo (`node_modules` de esta máquina no tenía `canvas-confetti` instalado pese a estar en el lockfile, lo que tumbaba toda la app vía `App.tsx`/`AchievementPopup`) — se resolvió con `npm ci`, sin tocar `package.json` ni el lockfile. El test en sí estaba bien escrito desde el principio.
- Pendiente: el resto de flujos críticos (reserva → check-in → check-out → pago) se posponen hasta que hablen con backend real, para que los E2E prueben el sistema completo y no solo la UI contra mocks — como estaba planteado originalmente.

## Fase 7 — Investigación regulatoria (SIRE y contabilidad/tributación Colombia) ✅ (investigación + capa de preparación, 29 de agosto)
- ✅ SIRE investigado con fuentes oficiales de Migración Colombia + triangulación con 3 PMS que operan en Colombia hoy (`documentacion/sire/investigacion-sire.md`). Decisión y diseño en `decisions/ADR-007-integracion-sire.md`. Implementado `src/services/sire.service.ts` — validación y preparación del reporte (mock, con log de auditoría en memoria), sin llamar a ningún endpoint real todavía (no se pudo verificar su contrato técnico exacto — el PDF oficial es una imagen, no texto). 14 tests.
- ✅ DIAN/facturación electrónica investigado (`documentacion/accounting/investigacion-dian.md`). Decisión en `decisions/ADR-008-facturacion-electronica-dian.md`: NessaStay no se acredita como Proveedor Tecnológico, se integra vía API con uno ya acreditado (decisión comercial pendiente entre Hernando y su socio). Implementado `src/lib/services/billing-tax.ts` — señal de posible exención de IVA turístico para revisión humana, **nunca** un descuento automático (la exención depende de RNT + está bajo una reforma tributaria en discusión, sin desenlace confirmado a la fecha). 6 tests.
- Pendiente, explícito: leer el PDF oficial de la API de SIRE en detalle (o contactar a Migración Colombia) para el contrato técnico real; conseguir el catálogo oficial de códigos de nacionalidad/ciudad de SIRE; decidir Variante A/B de facturación electrónica con Migración Colombia — esto es negocio, no ingeniería; confirmar con un contador real el tratamiento IVA 8%/19% del POS y el estado de la reforma de IVA turístico antes de que un hotel real facture con este sistema.

## Fase 8 — Documentación empresarial completa
El resto de la estructura documental pedida (SRS completo, threat model, guías de despliegue, manual de usuario, ADRs restantes) se construye progresivamente a medida que cada pieza de arquitectura se decide de verdad — no antes, porque documentar una decisión que aún no se tomó es la definición de documentación aspiracional, justo lo que se pidió evitar.

---

**Nota sobre alcance:** este roadmap se ajusta con cada fase completada. Si Fase 3 (Supabase) revela algo que cambie la Fase 4 o 5, ese documento se actualiza — no se arrastra un plan que ya no aplica.
