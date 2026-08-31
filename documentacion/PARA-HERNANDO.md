# Para Hernando — seguimiento de lo que se va implementando

Este documento lo mantenemos Juanj020 y Claude, sesión a sesión, para que cuando retomes tengas en un solo lugar qué cambió después de tu auditoría del 29-31 de agosto y de tu `PARA-JUANJ020.md`. No repite el detalle técnico que ya está en `audit/2026-08-29-fase0-descubrimiento.md` — solo el delta.

---

## 2026-08-31

### El WIP que describiste en `PARA-JUANJ020.md` no está en esta máquina

Revisamos `git status` (limpio) y `eslint.config.js` (sigue en `"react-refresh/only-export-components": ["warn", { allowConstantExport: true }]`, no en `"off"`). El WIP que mencionas — Settings, EmptyState, ConfirmDialog, páginas admin/reports, cambios en `rooms.service.ts`/`tenants.service.ts`/`users.service.ts`/`eslint.config.js` — no existe en este checkout de Juanj020.

**Consecuencia práctica:** los tres pendientes que dejaste condicionados a ese WIP quedan resueltos o sin materia:
- **AUD-003** (regla de lint desactivada): no aplica, la regla nunca se apagó aquí.
- **5 errores de `@typescript-eslint/no-explicit-any`** en `ReportCenter.test.tsx`/`ReportViewer.test.tsx`: esos archivos no existen en este checkout. `npm run lint` da 0 errores, 19 warnings (todos preexistentes, tipo `react-refresh`/`react-hooks/exhaustive-deps` en contexts y componentes ui — nada nuevo).
- **AUD-013 pendiente en `rooms.service.ts`/`users.service.ts`**: dejó de estar bloqueado por WIP ajeno — ver abajo, ya se corrigió.

No sabemos todavía si ese WIP se commiteó en otra rama, se descartó, o vive en otra máquina tuya o de Juanj020 — quedamos atentos si aparece.

### AUD-013 cerrado por completo

Las 2 ubicaciones que dejaste pendientes (`rooms.service.ts`: `createRoom` y `createRate`; `users.service.ts`: `createUser`) ya generan el id con `crypto.randomUUID()` en vez de `Date.now()` solo, mismo patrón que ya usaste en `reservations.service.ts` y `tickets.service.ts`.

Se agregaron tests de regresión nuevos (mismo patrón que el tuyo: `Promise.all` creando dos registros en el mismo tick, confirmando ids distintos):
- `src/services/__tests__/rooms.service.test.ts` — 2 tests (`createRoom`, `createRate`).
- `src/services/__tests__/users.service.test.ts` — 1 test (`createUser`).

Verificado: `npm run test` (126/126, antes 119/119), `npx tsc --noEmit` limpio, `npx eslint` limpio sobre los 4 archivos tocados/creados.

**AUD-013 queda cerrado en las 5 ubicaciones originales** (`reservations.service.ts`, `tickets.service.ts` por ti; `rooms.service.ts` ×2, `users.service.ts` por esta sesión).

---

## Pendiente real, sin cambios desde tu última entrega

Para no duplicar: lo que sigue abierto es exactamente lo que dejaste en `PARA-JUANJ020.md` sección 3-6 (ADRs por confirmar, Supabase real por crear, Playwright sin verificar contra navegador, `.ollama/Modelfile.nessastay` sin recuperar). Se actualiza esta sección cuando alguno de esos avance.
