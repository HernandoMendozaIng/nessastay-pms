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

---

## 2026-08-31 (segunda actualización, misma fecha) — el WIP misterioso apareció

Sí existe — está en la máquina de Hernando (el MacBook Air), no en la de Juanj020. Nunca se había commiteado, nunca se stasheó, no está en ninguna rama ni en el reflog de esa máquina — vivía solo como cambios sin guardar en el disco.

Investigamos ahí mismo: `git branch -a`, `git reflog` (18 entradas, ninguna relacionada), `git log --all` (sin commits colgantes). Nada. Se guardó de forma segura con `git stash` antes de traer los commits de Juanj020, y se restauró después sin conflictos reales (`rooms.service.ts`/`users.service.ts` hicieron auto-merge limpio porque el WIP tocaba funciones de lectura, no las de creación que corrigió Juanj020).

**Hipótesis sin confirmar:** el proyecto tiene rastros de Lovable.dev (`lovable-tagger`, la config vieja de Playwright que importaba un paquete de Lovable). Es posible que sea contenido sincronizado desde ahí sin pasar por un commit real — encaja con el estilo (EmptyState, ConfirmDialog, limpieza de logs), pero no hay forma de confirmarlo desde el repo solo.

Queda en manos de Hernando decidir qué hacer con eso — commitearlo, descartarlo, o revisarlo más a fondo primero. No es algo que se pueda o deba resolver desde el lado de Juanj020.

---

## 2026-08-31 (tercera actualización, misma fecha) — AUD-016, para Juanj020 en particular

Revisando el WIP a fondo (Hernando pidió el resumen completo) salió algo que Juan necesita saber directamente: **`npm run typecheck` nunca revisó nada, en ninguna sesión, tuya ni la de Hernando.** El detalle completo está en `audit/2026-08-29-fase0-descubrimiento.md` sección 8 — resumen corto: `tsconfig.json` raíz es un "solution config" y `tsc --noEmit` sin `-p` explícito no construye las referencias, revisa 0 archivos. Ya está corregido en `package.json` (commit `b9cb065`, pusheado).

**Para Juanj020 específicamente:** al correr el typecheck ya corregido, tu test nuevo `src/services/__tests__/users.service.test.ts` (commit `2aad397`) tiene 2 errores reales — el objeto que le pasas a `createUser()` en los tests le falta la propiedad `mustChangePassword`, que el tipo `Omit<User, ...>` exige. No es nada grave, pero tu propio `tsc`/`npm run test` tampoco te lo habría mostrado con este mismo bug, así que probablemente no lo sabías.

**Contexto más amplio, no solo tuyo:** el árbol commiteado completo (sin el WIP de Hernando) tiene 24 errores de TypeScript reales repartidos en código que no es de esta sesión — `FintechReceipt.tsx`, `RestaurantPOS.tsx` (usa `Room.number`, que no existe, es `Room.name`), `ReportViewer.tsx` (usa `session.user.name`, que no existe, es `firstName`/`lastName`), y otros. Es deuda que viene de antes, recién visible ahora que el typecheck funciona de verdad. La próxima corrida del CI en GitHub Actions va a fallar el paso de typecheck por esto — es esperado, no una regresión nueva. Cómo priorizar arreglarlos es una decisión de Hernando y tuya, no algo que se resuelva solo.

---

## 2026-08-31 (cuarta actualización) — el WIP huérfano se revisó, se corrigió y se commiteó

Hernando pidió el resumen completo del WIP y luego "solucionalo". Se hizo — commit `380f5c3`, pusheado. Resumen para los dos:

- Tenía valor real: arreglaba 5 páginas admin sin `DashboardLayout` en su ruta directa, y el bug de `session.user.name` en `ReportViewer.tsx` (mismo tipo de bug que salió en AUD-016).
- Pero también tenía sus propios bugs (imports rotos, un mismatch de tipos en `reports.service.ts` entre `ReportFilters.dateFrom/dateTo` real y `startDate/endDate` que nunca existieron) y un bug arquitectónico: esas 5 páginas admin también son pestañas dentro de `SettingsPage.tsx`, que ya tiene su propio `DashboardLayout` — agregarles uno propio habría anidado un sidebar dentro de otro. Se movió el `DashboardLayout` a las rutas directas en `App.tsx` en vez de dentro de cada componente, así funciona en los dos contextos.
- AUD-003 quedó resuelto de una vez: se comprobó que la regla de lint que el WIP apagaba puede quedarse en `"warn"` sin romper nada — no hacía falta apagarla.
- Todo verificado antes de commitear: 138/138 tests, typecheck limpio en todo lo tocado (los 18 errores preexistentes de AUD-016 siguen ahí, documentados, sin tocar), lint 100% limpio, build limpio.

El origen del WIP sigue sin confirmarse (la hipótesis de Lovable.dev sigue siendo solo eso, una hipótesis) — pero ya no importa tanto: está revisado, corregido, y es parte del historial de `main` con su propio commit, no un misterio suelto en un disco.
