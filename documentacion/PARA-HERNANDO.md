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

### AUD-015 cerrado de verdad — el test de login sí pasa

Corrimos `npx playwright test` contra un navegador real (esta máquina sí tiene red normal, Chromium se descargó completo: 111.5 MiB sin cortes). Primer resultado: **6/6 fallaron**, pero no por el test — `#login` nunca aparecía en pantalla.

Diagnóstico: `canvas-confetti` está bien declarado en `package.json` y en `package-lock.json`, pero no estaba físicamente instalado en `node_modules` de esta máquina (instalación local incompleta/parcial, no un problema del lockfile ni del código). Como `App.tsx` importa `AchievementPopup` de forma global (línea 80, fuera de cualquier ruta condicional), y `AchievementPopup` importa `canvas-confetti`, Vite tiraba un 500 al transformar ese módulo y **ninguna** página cargaba, ni siquiera `/login`.

Arreglo: `npm ci` (tras cerrar el proceso de `vite dev` que tenía bloqueado `esbuild.exe`). No hubo que tocar `package.json` ni `package-lock.json` — coincidían entre sí, solo faltaba sincronizar `node_modules`. Confirmado con `ls node_modules/canvas-confetti` antes/después.

Con eso: **6/6 tests de `e2e/login.spec.ts` pasan contra Chromium real.** El test que escribiste estaba bien escrito desde el principio — el bloqueo era 100% de entorno, como sospechabas.

**Lección para el equipo:** si alguna vez la app entera muestra pantalla en blanco o falla en cargar cualquier ruta (no solo una), antes de sospechar del código, correr `npm ci` — un `node_modules` desincronizado con el lockfile puede tumbar toda la app por una sola dependencia que un componente cualquiera importe de forma global.

---

## Pendiente real (actualizado 31/08/2026)

Lo que dejaste en `PARA-JUANJ020.md` sección 3-6, con el estado real tras esta sesión:
- ADR-001/007/008 por confirmar entre Juanj020 y tú — sin cambios, sigue siendo decisión de negocio.
- Proyecto Supabase real por crear — sin cambios, acción humana no delegable.
- ~~Playwright sin verificar contra navegador~~ — **cerrado, ver arriba.**
- `.ollama/Modelfile.nessastay` sin recuperar — sin cambios, seguimos atentos por si aparece en otra máquina/backup.

Se actualiza esta sección cuando alguno de estos avance.
