# Auditoría — Fase 0: Descubrimiento

**Fecha:** 29 de agosto de 2026
**Contexto:** Continuación de `AUDITORIA.md` (Juanj020, 27 de junio de 2026). Esa auditoría ya identificó los problemas grandes de esa fecha; varios ya se corrigieron. Este documento parte de ahí — no la repite, la actualiza.

---

## 1. Corrección de una asunción de partida

Se me pidió auditar esto asumiendo un stack con Firebase, reglas de Firestore, Cloud Functions, etc. Revisé `package.json`, todo `src/`, y el historial de git: **no hay ninguna dependencia de Firebase, Supabase, ni ningún SDK de base de datos en este repositorio.** No hay backend. No hay API. Todo el "backend" de hoy es una carpeta `src/services/` que expone funciones async que devuelven arrays en memoria (`MOCK_*`), con comentarios `// MAÑANA: return apiClient.get(...)` marcando dónde irá la llamada HTTP real.

Esto no es un defecto de la auditoría — es información real que cambia todo el resto del análisis. La pregunta "¿Firebase o alternativa?" (sección 8 del prompt original) no es una migración, es una decisión de arranque. La trato como tal en `decisions/ADR-001-backend-y-base-de-datos.md`.

## 2. Qué ya se corrigió desde la auditoría de junio

Antes de listar hallazgos nuevos, dejo constancia de lo que Juanj020 ya resolvió (verificado leyendo el código, no el commit message):

| Hallazgo de `AUDITORIA.md` | Estado verificado hoy |
|---|---|
| BUG-001: contraseñas en texto plano en el código | **Corregido parcialmente.** Ahora se guardan como SHA-256 (`src/services/auth.service.ts`). Sigue sin salt y sigue corriendo 100% en el navegador — ver AUD-004 más abajo, porque el problema de fondo no desaparece hasta que haya backend. |
| BUG-002: "AES-256" que en realidad era XOR | **Corregido.** `crypto-service.ts` ya no tiene esa función. Solo queda `generateUsername` y `validatePasswordStrength`. |
| BUG-003: sesión sin expiración | **Corregido.** `AuthContext.tsx` v3 expira sesiones a las 8 horas y bloquea el login 15 minutos tras 5 intentos fallidos. |
| BUG-004: `@tanstack/react-query` instalado sin usar | **Corregido.** Se desinstaló (comentario explícito en `App.tsx`). |
| BUG-006: rutas `/admin/*` redirigían a Settings | **Corregido.** Cada ruta admin apunta a su página real. |
| Code splitting / lazy loading | **Corregido.** `App.tsx` usa `React.lazy()` en todas las páginas. |
| Capa de servicios (`src/services/`) | **En progreso, avanzado.** Existen 8 servicios (`auth`, `housekeeping`, `pos`, `reports`, `reservations`, `rooms`, `tenants`, `users`) con la forma recomendada. |
| Tests unitarios | **Arrancó.** Hay tests para `Cashier`, `Housekeeping`, `Logbook`, `ReportCenter`, `ReportViewer` y `reports.service`. Sigue siendo una fracción pequeña de las ~30 páginas del sistema (ver AUD-009). |

Esto importa porque confirma que el plan que dejó Juanj020 en junio ("estructura de servicios → UI completa → backend") se está ejecutando de verdad, no solo en papel. No voy a proponer un plan distinto — voy a auditar el estado actual de ese mismo plan y seguir desde ahí.

## 3. Matriz de hallazgos nuevos

Formato: ID / Categoría / Severidad / Ubicación / Problema / Impacto / Recomendación.

### AUD-001 — Tres lockfiles distintos conviviendo en el repo
**Categoría:** DEVOPS · **Severidad:** MEDIO
**Ubicación:** `bun.lock`, `bun.lockb`, `package-lock.json` (raíz)
**Problema:** El proyecto tiene lockfiles de bun (dos formatos) y de npm al mismo tiempo, con fechas de modificación distintas (`package-lock.json` es más reciente, 16 jul; los de bun son del 3 jul).
**Impacto:** Cada quien instala con lo que tiene a mano; según el gestor que uses puedes terminar con árboles de dependencias distintos entre tu máquina, la de tu socio, y CI (cuando exista). Es la causa típica de "en mi máquina sí funciona".
**Recomendación:** Elegir un solo gestor de paquetes (recomiendo npm, ya que `package-lock.json` es el más reciente y los scripts en `package.json` no asumen bun) y eliminar los otros dos lockfiles. Documentarlo en el README.
**Prueba:** `npm ci` limpio reproduce exactamente el `node_modules` esperado; no quedan lockfiles de bun en `git status`.

### AUD-002 — No existe pipeline de CI
**Categoría:** DEVOPS / QA · **Severidad:** ALTO
**Ubicación:** No hay carpeta `.github/workflows` ni ningún otro CI configurado.
**Problema:** `lint`, `test` y `build` están definidos como scripts de npm pero nada los ejecuta automáticamente. Hoy dependen 100% de que alguien se acuerde de correrlos antes de hacer push.
**Impacto:** Es fácil que un cambio rompa el build o los tests existentes y llegue a `main` sin que nadie lo note hasta que se manifiesta en otro lado.
**Recomendación:** GitHub Actions con un workflow mínimo en cada PR: `npm ci && npm run lint && npm run build && npm test`. No hace falta nada más sofisticado por ahora (nada de matrices de OS, nada de despliegue automático todavía).
**Prueba:** Un PR con un error de tipos o un test roto debe fallar el check antes de poder mergear.

### AUD-003 — Reglas de ESLint desactivadas en el working tree actual
**Categoría:** CODE QUALITY · **Severidad:** MEDIO
**Ubicación:** `eslint.config.js` (diff sin commitear al momento de esta auditoría)
**Problema:** El diff pendiente cambia `"react-refresh/only-export-components": ["warn", ...]` a `"off"`, y ya existía `"@typescript-eslint/no-unused-vars": "off"` desactivado por completo.
**Impacto:** Apagar una regla de lint en vez de corregir las violaciones que reporta esconde el problema en vez de resolverlo — las variables sin usar y las exportaciones mezcladas (componente + no-componente) suelen ser código muerto o un aviso real de refactor pendiente, y con la regla apagada dejan de ser visibles para siempre, no solo por ahora.
**Recomendación:** Antes de commitear este cambio, revisar qué violaciones estaba señalando esa regla y decidir componente por componente si se corrigen o si el apagado se justifica puntualmente (con un comentario `// eslint-disable-next-line` ahí donde aplique, no global). No lo toqué porque es un archivo en medio de tu WIP — te lo dejo señalado para que lo decidas tú o Juanj020 antes de commitear.
**Prueba:** `npm run lint` sin warnings nuevos silenciados sin justificación.

### AUD-004 — Toda la autenticación corre en el cliente, incluidos los hashes
**Categoría:** SECURITY · **Severidad:** ALTO (bloqueante para producción, no urgente para el prototipo actual)
**Ubicación:** `src/services/auth.service.ts`, `src/services/users.service.ts`
**Problema:** El propio código lo documenta honestamente ("SHA-256 NO es suficiente para producción... El hashing real SIEMPRE debe ocurrir en el backend"). Pero vale la pena ser explícito sobre el porqué: como no hay backend, los hashes de las contraseñas viajan en el bundle de JavaScript que se sirve al navegador. Cualquiera con las herramientas de desarrollador abiertas puede leer `MOCK_PASSWORD_HASHES` directamente. Y como es SHA-256 sin salt, con un diccionario de contraseñas comunes se revierte en segundos.
**Impacto:** Ninguno hoy, porque son credenciales demo documentadas en `.env.example` a propósito. El riesgo real es que este patrón se use como plantilla cuando lleguen usuarios de verdad, o que alguien despliegue esta build a un dominio público pensando que "ya tiene hash, ya es seguro".
**Recomendación:** No cambiar nada ahora (cambiar la estrategia de hashing en el cliente sería esfuerzo perdido). Dejar constancia clara — que quede en `ADR-002` cuando lo escriba — de que ningún hash de contraseña real puede vivir en el frontend bajo ninguna circunstancia, y que el `loginUser()` de hoy se reemplaza por completo por una llamada a un endpoint de autenticación en el backend (bcrypt o argon2id, ahí sí).
**Prueba:** Cuando exista backend, ejecutar un test que confirme que ningún hash o contraseña aparece en el bundle de producción (`npm run build && grep -r "passwordHash" dist/` no debe tener coincidencias).

### AUD-005 — El aislamiento multi-tenant es una convención de datos, no un control real
**Categoría:** ARCHITECTURE / SECURITY · **Severidad:** CRÍTICO para cuando haya backend, INFORMATIVO hoy
**Ubicación:** `src/services/tenants.service.ts`, `src/components/auth/ProtectedRoute.tsx`
**Problema:** Hoy, "un hotel no ve los datos de otro" funciona porque el código del cliente filtra arrays por `tenantId`/`propertyId` (`getPropertiesByTenant`, etc.). No hay ningún punto de control fuera del propio navegador — quien controla el navegador controla el filtro.
**Impacto:** Ninguno hoy (no hay datos reales ni servidor que proteger). Pero es el hallazgo más importante de toda esta auditoría de cara al futuro: si el backend se construye copiando este patrón (endpoints que confían en el `tenantId` que manda el cliente), un hotel podría leer o modificar datos de otro con solo cambiar un ID en la petición (IDOR clásico).
**Recomendación:** El aislamiento por tenant tiene que decidirse en el diseño del backend, no derivarse del frontend actual. Dos caminos razonables: (a) si se usa Postgres/Supabase, Row Level Security con el `tenant_id` derivado del JWT de sesión, nunca del payload que manda el cliente; (b) si se usa una API propia, todo query se scope por el `tenant_id` de la sesión autenticada en el middleware, antes de tocar la capa de servicio. Esto lo desarrollo en `architecture/overview.md`.
**Prueba:** Test de integración: usuario autenticado del tenant A pide (por URL o body manipulado) un recurso del tenant B → 403/404, nunca 200.

### AUD-006 — Cero persistencia real
**Categoría:** ARCHITECTURE / BUSINESS · **Severidad:** CRÍTICO para viabilidad comercial, esperado en esta etapa
**Ubicación:** Todo el sistema (`MOCK_*` en memoria)
**Problema:** Cualquier cambio (nueva reserva, ticket, estado de habitación) vive en memoria del proceso de React y desaparece al refrescar. `AUDITORIA.md` ya lo señalaba (BUG-007) y sigue así, porque depende de que exista un backend.
**Impacto:** El producto no es usable por un hotel real todavía. Esto es esperado en esta fase — lo marco aquí solo para que quede en la matriz, no como una sorpresa.
**Recomendación:** Ver roadmap — esto se resuelve en la fase de backend, no antes. No recomiendo simular persistencia con `localStorage` de forma amplia (Settings ya empezó a hacerlo según el diff pendiente) porque duplica el trabajo: hay que migrar ese código dos veces (mock → localStorage → backend) en vez de una vez (mock → backend). Si ya se decidió avanzar así para poder demostrar el producto a inversionistas antes de tener backend, está bien como puente temporal, pero debe quedar explícitamente marcado como temporal en el código.

### AUD-007 — Archivos de trabajo y salidas de herramientas commiteados en la raíz
**Categoría:** DEVOPS / HYGIENE · **Severidad:** BAJO
**Ubicación:** `eslint_output.json`, `eslint_output.txt`, `eslint_output2.txt`, `eslint_errors.json`, `eslint_clean.txt`, `lint_output.txt`, `tsc_output.txt`, `fix_newlines.py`, `refactor_app.py`, `refactor_mocks.py`
**Problema:** Son salidas de comandos y scripts puntuales de refactor que alguien corrió en algún momento y quedaron commiteados en la raíz del repo.
**Impacto:** Ruido para cualquiera que abra el repo por primera vez (inversionista, nuevo colaborador, un servicio de escaneo de dependencias/secretos). No es un riesgo de seguridad en sí — revisé el contenido y no tienen credenciales — pero no aportan nada estando en el historial.
**Recomendación:** Eliminarlos del repo y añadir los patrones (`*_output.txt`, `*_output.json`, `tsc_output.txt`) al `.gitignore` para que no vuelvan a colarse.
**Prueba:** `git status` limpio tras `npm run lint`/`tsc` sin archivos nuevos sin ignorar.

### AUD-008 — `VITE_DEFAULT_PASSWORD` es una variable pública, no un secreto
**Categoría:** SECURITY · **Severidad:** BAJO hoy, ALTO si se despliega tal cual a producción
**Ubicación:** `.env.example`, uso en `src/services/auth.service.ts`
**Problema:** Vite embebe en el bundle público cualquier variable de entorno con prefijo `VITE_`. Eso es válido para configuración no sensible (`VITE_API_URL`), pero `VITE_DEFAULT_PASSWORD` — la contraseña que se le asigna a un usuario tras un reset de contraseña — no debería tener ese prefijo, porque cualquiera puede leerla abriendo el bundle, sin necesidad de inspeccionar nada más.
**Impacto:** Ninguno mientras sea un valor de demo documentado a propósito. El riesgo es que quede así cuando exista backend real: un atacante que sepa la contraseña por defecto y encuentre un usuario con `mustChangePassword: true` (por ejemplo, uno recién creado por un admin) podría iniciar sesión antes que el usuario legítimo.
**Recomendación:** Cuando este flujo se mueva al backend (que es donde debe vivir la generación de la contraseña temporal, ver AUD-004), that value deja de ser una env var de Vite — pasa a ser un secreto de servidor, generado aleatoriamente por reset en vez de ser una constante fija conocida por todos.
**Prueba:** `npm run build && grep -r "NessaStay2026" dist/` no debe tener coincidencias en la versión final conectada a backend.

### AUD-009 — Cobertura de tests concentrada en pocos módulos
**Categoría:** QA · **Severidad:** MEDIO
**Ubicación:** `src/pages/__tests__/` (3 archivos), `src/pages/reports/__tests__/` (2 archivos), `src/services/__tests__/` (1 archivo)
**Problema:** De ~30 páginas y 8 servicios, hay tests para 3 páginas, el módulo de reportes, y 1 servicio. Los flujos más sensibles a errores de negocio — matriz de permisos por rol, `loginUser`/`changeUserPassword` en `auth.service.ts`, cálculo de totales en `pos.service.ts`, motor de tarifas — no tienen ningún test todavía.
**Impacto:** Un cambio en la matriz de roles o en el cálculo de un total de caja puede romperse silenciosamente; nada lo va a detectar antes de que un usuario lo note en producción.
**Recomendación:** Priorizar tests unitarios (no E2E todavía, es más caro y hay más UI por estabilizar primero) para: `ROLE_PERMISSIONS` (que cada rol vea exactamente los módulos que debería), `auth.service.ts` completo, cualquier función de cálculo de dinero (POS, caja, tarifas). Esto es Fase QA del roadmap.
**Prueba:** Cobertura mínima acordada (por ejemplo 70%) sobre `src/services/` en el pipeline de CI (AUD-002) una vez exista.

### AUD-010 — Logs de consola con datos personales y de decisiones de acceso
**Categoría:** SECURITY / QA · **Severidad:** BAJO
**Ubicación:** `src/lib/services/crypto-service.ts` (nombre, apellido y número de documento en `console.log`), `src/components/auth/ProtectedRoute.tsx` (cada decisión de RBAC con usuario, rol y ruta)
**Problema:** Son útiles para depurar ahora, pero es un hábito que hay que cortar antes de que este código se acerque a producción — no porque hoy filtre algo (todo corre en el navegador del propio usuario), sino porque el mismo patrón de "logueo todo con datos personales" tiende a copiarse al backend, donde si importa.
**Recomendación:** No es urgente tocarlo ahora. Cuando se diseñe el logging del backend (`architecture/overview.md` lo menciona), establecer la regla desde el día uno: nunca se loguean documentos de identidad, contraseñas, ni tokens — ni siquiera en `DEBUG`.
**Prueba:** Revisión de código en cada PR del backend que toque autenticación.

### AUD-011 — El cálculo de totales (POS, caja) vive dentro de los componentes de página, no en la capa de servicios
**Categoría:** ARCHITECTURE · **Severidad:** MEDIO
**Ubicación:** `src/pages/RestaurantPOS.tsx`, `src/pages/Cashier.tsx`, `src/components/FintechReceipt.tsx`
**Problema:** `pos.service.ts` expone el menú con su `taxRate` (8% para comida, 19% para bar — la diferencia de IVA que ya señalaba `AUDITORIA.md`), pero la suma del carrito, el cálculo de impuestos y el total final se calculan directamente dentro de los componentes de página, no en una función pura reutilizable.
**Impacto:** Es lógica de negocio que maneja dinero real (facturación) y hoy no se puede probar de forma aislada — solo montando el componente completo. Además, si `Cashier.tsx` y `RestaurantPOS.tsx` calculan el total cada uno por su cuenta, es fácil que con el tiempo diverjan en cómo redondean o aplican el impuesto.
**Recomendación:** Cuando se retome este código (no ahora — ambos archivos están en medio de un WIP activo), extraer una función pura tipo `calculateOrderTotal(items, taxRate)` a `pos.service.ts` o a un nuevo `pricing/order-totals.ts`, y que los componentes solo la llamen. Eso la vuelve testeable con los mismos casos que ya se usaron para `pricing-engine.ts` en esta auditoría.
**Estado:** **Corregido.** Antes de tocar los archivos revisé el diff pendiente de Juanj020 en `RestaurantPOS.tsx` y `Cashier.tsx` línea por línea — ninguno de sus cambios toca las líneas de cálculo (los suyos son EmptyState, ConfirmDialog y labels de formulario), así que fue seguro extraer sin arriesgar un conflicto con su trabajo:
- `calculateOrderTotal(items)` en `pos.service.ts` — usada ahora por `RestaurantPOS.tsx` en vez del cálculo inline.
- `calculateCashierBalance(baseAmount, transactions, declaredCash)` en el nuevo `src/lib/services/cashier-calculations.ts` — usada ahora por `Cashier.tsx`.

Ambas reemplazan el cálculo original línea por línea (mismo resultado, ahora aislado y testeable). Verifiqué `npm run build` limpio y que el test de componente existente de `Cashier.test.tsx` (que abre caja con base $100.000 y comprueba que "100.000" aparece en pantalla) sigue en verde — eso confirma que el valor calculado llega bien al DOM. No pude hacer una verificación interactiva en navegador real porque la extensión de Chrome no estaba conectada en esta sesión.
**Prueba:** `src/services/__tests__/pos.service.test.ts` (incluye el caso mixto 8%/19% en la misma orden) y `src/lib/services/__tests__/cashier-calculations.test.ts` (fondo base, ingresos/egresos, sobrante y faltante).

### AUD-012 — No existe ninguna validación de disponibilidad de habitaciones
**Categoría:** BUSINESS / PMS · **Severidad:** CRÍTICO (es justo el tipo de error que el producto promete eliminar)
**Ubicación:** `src/services/reservations.service.ts` (`createReservation`)
**Problema:** `createReservation` agrega la reservación al arreglo sin comprobar en ningún momento si la habitación ya tiene otra reservación activa que se solape con las fechas nuevas. Confirmé que no existe esa lógica en ningún otro lugar del código (páginas, componentes, hooks) — no es que esté en otro archivo, simplemente no existe. Lo verifiqué con un test que crea dos reservaciones para la misma habitación con las mismas fechas exactas y ambas se crean sin error (`src/services/__tests__/reservations.service.test.ts`, describe `brecha conocida`).
**Impacto:** Un recepcionista puede reservar (o el sistema puede aceptar) la misma habitación dos veces para las mismas fechas sin ninguna advertencia. La lista de problemas que el encargo original pide reducir explícitamente incluye "errores de disponibilidad" — este es exactamente ese error, y hoy el sistema no solo no lo previene, no tiene ningún mecanismo para prevenirlo.
**Causa:** La función nunca creció para incluir esa validación; probablemente porque con datos mock y un solo usuario a la vez nunca se manifestó como bug visible.
**Recomendación:** Antes de que `reservations.service.ts` se conecte a un backend real, agregar una función pura `hasOverlap(roomId, checkIn, checkOut, existingReservations, excludeReservationId?)` y que `createReservation` la use para rechazar (o al menos advertir) creaciones que se solapen. Esto debe implementarse tanto en el mock de hoy (para que el equipo lo pruebe con datos reales de la demo) como, más adelante, como una restricción real en la base de datos (constraint de exclusión por rango de fechas en Postgres, `EXCLUDE USING gist`).
**Estado:** **Corregido.** Se agregó `hasOverlap()` (función pura, exportada y testeada con 10 casos: solapamiento exacto, parcial en cada dirección, envolvente, habitación distinta, fechas que no se tocan, check-out/check-in el mismo día — que NO debe contar como conflicto, reserva cancelada, y exclusión de la propia reservación para futuras ediciones). `createReservation` ahora la usa y rechaza la creación si hay conflicto.

**Cambio de contrato, hecho a propósito:** `createReservation` dejó de devolver `Promise<Reservation>` y ahora devuelve `Promise<CreateReservationResult>` (`{ success, reservation?, error? }`), siguiendo el mismo patrón `{success, error}` que ya usa `loginUser` en `auth.service.ts` — así el codebase no termina con dos convenciones distintas para "una operación que puede fallar por una razón de negocio". Confirmé antes de tocarlo que **ninguna página llama hoy a `createReservation`** (solo leen `MOCK_RESERVATIONS` directamente para mostrar datos), así que este cambio de firma no rompe nada existente. Cuando alguna pantalla empiece a llamarlo (Fase 2, pendiente), debe manejar `result.success === false` mostrando `result.error` al recepcionista — probablemente un toast o un diálogo, no una excepción silenciosa.
**Prueba:** `src/services/__tests__/reservations.service.test.ts` — 21 tests en total para este archivo, incluyendo el caso de la brecha original reescrito para esperar rechazo (no éxito), y un caso adicional confirmando que sí se puede reservar la misma habitación y fechas si la reservación anterior fue cancelada.

### AUD-013 — Generación de IDs con `Date.now()` puede producir colisiones
**Categoría:** BUG · **Severidad:** MEDIO
**Ubicación:** `src/services/reservations.service.ts:134`, `src/services/tickets.service.ts:128`, `src/services/users.service.ts:173`, `src/services/rooms.service.ts:59` y `:101`
**Problema:** Cinco funciones de creación generan el id como `` `res${Date.now()}` ``, `` `tk${Date.now()}` ``, etc. — solo con el timestamp en milisegundos, sin ningún componente aleatorio ni contador. Lo descubrí de la forma correcta: escribiendo un test que crea dos reservaciones seguidas y comparando sus ids — en la primera corrida, ambas llamadas cayeron en el mismo milisegundo y generaron **el mismo id** (`res1788019183360` para las dos). No es un caso hipotético; se reprodujo en el primer intento real.
**Impacto:** Dos registros distintos con el mismo id rompen cualquier operación que busque "el" registro por id (`find`, `findIndex` solo encuentra el primero), y rompen la prop `key` de React si ambos se listan en una tabla. Es más probable de lo que parece: doble clic en un botón de "Crear", o dos pestañas del mismo usuario, o (más adelante) dos peticiones casi simultáneas al backend.
**Recomendación:** Reemplazar `Date.now()` solo, en las 5 ubicaciones, por algo colisión-resistente — `crypto.randomUUID()` está disponible de forma nativa en el navegador (Web Crypto API) sin agregar ninguna dependencia. Cuando exista backend, el id lo debe generar la base de datos (UUID o serial), no el cliente, así que este problema desaparece por diseño en Fase 3-4 del roadmap — pero mientras el prototipo siga siendo mock, vale la pena corregirlo porque es barato y evita bugs fantasma difíciles de reproducir ("a veces se edita la reserva equivocada").
**Estado:** **Corregido en 2 de las 5 ubicaciones** — `reservations.service.ts` y `tickets.service.ts`, que no estaban en ningún WIP en curso. `rooms.service.ts` y `users.service.ts` quedan pendientes a propósito: ambos están en medio del diff sin commitear de Juanj020, y tocarlos ahora arriesga un conflicto de merge con trabajo ajeno. Se corrigen en cuanto ese WIP se cierre.
**Prueba:** `Promise.all` creando dos registros en el mismo tick y confirmando ids distintos — ya está escrito y en verde para `reservations.service.ts` y `tickets.service.ts` (`regresión AUD-013` en sus respectivos archivos de test).

### AUD-014 — Dependencias con vulnerabilidades conocidas (punto 20 del checklist original)
**Categoría:** SECURITY / DEPENDENCIES · **Severidad:** ALTO (por el conteo), pero mayormente en dependencias de build, no de runtime en producción
**Ubicación:** `package-lock.json`
**Problema:** `npm audit` reportó 21 vulnerabilidades (1 crítica en `vitest`, 16 altas — incluyendo `vite`, `rollup`, `react-router`, `postcss`, `ws`, `lodash`, `nanoid`, `glob`, entre otras — 3 moderadas, 1 baja). La mayoría son herramientas de build/test (vite, vitest, rollup), no código que corra en el navegador del usuario final — pero eso no las vuelve irrelevantes, especialmente cuando alguna toca el dev server.
**Recomendación:** No hacer `npm audit fix --force` ni actualizar todo a ciegas — el propio encargo original lo pide explícitamente. Primero lo que se pueda arreglar sin saltos de versión mayor, verificado contra la suite completa.
**Estado:** **17 de 21 corregidas.** `npm audit fix` (sin `--force`) las resolvió todas dentro de los rangos semver que ya estaban en `package.json` — no cambió ni una línea de `package.json`, solo `package-lock.json`. Lo validé en un worktree temporal aislado (`git worktree add`, no toqué el árbol principal hasta confirmar) corriendo lint + typecheck + test + build ahí, los 4 en verde, antes de aplicar el mismo lockfile al árbol de trabajo real y volver a verificar ahí también.

Quedan **4 (3 moderadas, 1 alta)**, todas atadas a `react-router` — la única forma de resolverlas es saltar de v6 a v7, un cambio de versión mayor que implica migración real de código (APIs que cambian entre versiones), no algo para meter dentro de un commit de "fix de dependencias". Queda como tarea propia, pendiente.

**Hallazgo colateral:** al correr `npm run lint` completo contra el árbol de trabajo real (con el WIP de Juanj020 encima, algo que no había hecho antes — solo había lintado archivos puntuales), aparecieron 5 errores reales de `@typescript-eslint/no-explicit-any` en `src/pages/reports/__tests__/ReportCenter.test.tsx` y `ReportViewer.test.tsx` — archivos de Juanj020, sin commitear. No los toqué. Pero confirma que el pipeline de CI (AUD-002, ya commiteado) va a hacer su trabajo el día que él suba ese WIP en un PR: lo va a bloquear hasta que se corrijan esos `any`.
**Prueba:** `npm audit` (0 vulnerabilidades altas/críticas después del fix, salvo las 4 de react-router documentadas como pendientes) y las 4 verificaciones (lint/typecheck/test/build) repetidas en worktree limpio y en árbol principal.

### AUD-015 — Playwright estaba roto, no solo "sin tests"
**Categoría:** QA · **Severidad:** MEDIO
**Ubicación:** `playwright.config.ts`, `playwright-fixture.ts`
**Problema:** `AUDITORIA.md` (junio 2026) decía "Playwright configurado, 0 tests" — pero al intentar correr `npx playwright test --list` para escribir el primer test E2E, falló de inmediato: `Cannot find package 'lovable-agent-playwright-config'`. Ese paquete no está en `package.json` ni instalado — es un resto de cuando el proyecto se generó en Lovable.dev, nunca adaptado para correr fuera de esa plataforma. No es que faltaran tests: la herramienta no arrancaba.
**Impacto:** Nadie podía haber escrito un test E2E hasta ahora aunque lo hubiera intentado — el comando fallaba antes de llegar a ejecutar nada.
**Recomendación:** Reemplazar por `defineConfig`/`devices` de `@playwright/test` directo (sí es una dependencia real del proyecto), con `webServer` apuntando a `npm run dev` para que Playwright levante el servidor solo.
**Estado:** **Config corregida y verificada. La ejecución de los tests, NO verificada — hay que decirlo con esa honestidad exacta.** `playwright.config.ts` y `playwright-fixture.ts` reescritos sobre `@playwright/test`. Primer test E2E real del proyecto: `e2e/login.spec.ts` — 6 casos (login exitoso con redirect por rol, super_admin a su propio dashboard, contraseña incorrecta, usuario inexistente, acceso rápido demo, ruta protegida sin sesión redirige a `/login`). Se eligió login porque no depende de datos mock que cambien entre módulos y ninguno de sus archivos (`Login.tsx`, `AuthContext.tsx`, `ProtectedRoute.tsx`) está en el WIP de Juanj020.

Lo que sí se verificó de verdad:
- `npx playwright test --list` — carga la config sin errores y descubre los 6 tests (antes ni siquiera llegaba a esto).
- `e2e/**`, `playwright.config.ts` y `playwright-fixture.ts` no estaban incluidos en ningún `tsconfig` — el primer `tsc --noEmit` que corrí después de escribir el test dio "sin errores" pero era un falso negativo, no estaba revisando esos archivos para nada. Se corrigió agregándolos a `tsconfig.node.json`, y confirmé con `tsc --listFiles` que ahora sí forman parte de la compilación real. Con eso, typecheck limpio de verdad.
- `npx eslint` sobre los 3 archivos: limpio.
- La suite de Vitest (135 tests) sigue en verde después de estos cambios.

Lo que **NO** se pudo verificar: que los 6 tests realmente pasen contra un navegador. Después de 6 intentos distintos (con y sin `--with-deps`, en foreground y background, limpiando cache y lockfiles atascados de intentos previos), la descarga de Chromium nunca terminó en este entorno — se corta siempre después de unos cientos de KB, sea cual sea la estrategia. Es el mismo tipo de límite que Docker/psql más temprano en esta sesión: una restricción real del sandbox, no algo que se arregle reintentando distinto. Probé además usar un binario de Chromium que sí se había descargado completo en un intento anterior, pero resultó estar corrupto (el `Framework` interno faltaba) — típico de una descarga interrumpida a medias.

**Esto significa:** el archivo de test está escrito con cuidado (revisé `Login.tsx` línea por línea para los selectores e IDs reales, no adivinando), pero nadie —ni yo, ni el CI todavía— ha confirmado que efectivamente pase. La próxima persona (Hernando, Juanj020, o el pipeline de CI en GitHub Actions, que sí tiene una máquina con acceso de red normal) tiene que correr `npx playwright test` una vez y confirmar el resultado antes de asumir que este test funciona.
**Prueba:** `npx playwright test --list` (6/6 descubiertos), `tsc --listFiles` (confirmado que se compila), `npm run lint`, `npm run test` — todo limpio. `npx playwright test` (ejecución real contra navegador) — pendiente, bloqueado por el entorno.

---

## 4. Lo que queda fuera de esta primera pasada, a propósito

El encargo original pide, entre otras cosas: investigación de SIRE (Migración Colombia), requisitos contables/tributarios colombianos (DIAN, facturación electrónica), y un set completo de ADRs. No los estoy improvisando en esta pasada por una razón concreta: el propio encargo dice explícitamente "no inventes requisitos legales" y "si la información no puede verificarse, documenta la incertidumbre". Escribir eso bien requiere investigar fuentes oficiales (Migración Colombia, DIAN) con el mismo cuidado que le puse a leer el código real de este repo — no tiene sentido hacerlo de memoria en la misma pasada que la auditoría técnica.

Quedan como los próximos pasos concretos en `roadmap.md`, no como una promesa vaga.

---

## 5. Actualización — avance de Fase 2 (misma fecha)

Por pedido explícito, la investigación de SIRE/DIAN queda pendiente (sección 4) y se avanzó directamente en Fase 2 del roadmap: cobertura de tests para lo que maneja dinero y permisos, que era el hueco más grande señalado en AUD-009.

Se agregaron, sin tocar ningún archivo que estuviera en el WIP en curso:

- `src/services/__tests__/auth.service.test.ts` — `loginUser`, `changeUserPassword`, `resetUserPassword`, `getUserContext`, hashing. 17 tests.
- `src/lib/types/__tests__/auth.rbac.test.ts` — regresión de la matriz `ROLE_PERMISSIONS` completa: cada rol tiene los módulos correctos, nadie tiene más privilegio del que debería (sub_admin sin delete, housekeeper sin cashier, chef solo lectura en restaurant, etc.). 12 tests.
- `src/lib/services/__tests__/pricing-engine.test.ts` — el motor de precios de suscripción SaaS (`calculateSubscriptionCost`, `calculateSupportCost`), que maneja la facturación real a los hoteles y no tenía ningún test. 18 tests, incluyendo los ejemplos numéricos que ya estaban documentados en el propio código como oráculo.
- `src/lib/services/__tests__/crypto-service.test.ts` — `generateUsername` y `validatePasswordStrength`. 11 tests.

`npm run test`, `npx tsc --noEmit` y `npx eslint` sobre los 4 archivos nuevos pasan limpio (71/71 tests en toda la suite, 58 de ellos nuevos). AUD-009 queda parcialmente resuelto — sigue faltando cobertura de página completa para el resto de módulos, pero el riesgo más caro (dinero y permisos) ya tiene una red de seguridad.

De paso, escribir el primer test de `calculateSupportCost` con `it.each` mostró un detalle práctico de vitest que vale la pena dejar anotado para el equipo: si el título de un test parametrizado usa interpolación por nombre (`$variable`), no se puede poner un `$` literal justo antes de otro `$variable` (`$$expected` no interpola, ambos se pierden) — hay que evitar esa combinación o usar texto en vez del símbolo.

De paso salió AUD-011 (arriba): la lógica de cálculo de totales de POS/caja vive en los componentes, no en un lugar testeable — documentado, no tocado, porque esos archivos están en medio del WIP.

## 6. Actualización — segunda tanda de tests (misma fecha, continuación)

Seguí con el resto de servicios que aún no tenían ningún test y que tampoco están en el WIP en curso: reservaciones, housekeeping y tickets.

- `src/services/__tests__/reservations.service.test.ts` — 8 tests, incluyendo uno que **descubrió AUD-012** (no hay validación de disponibilidad) mientras lo escribía.
- `src/services/__tests__/housekeeping.service.test.ts` — 7 tests, cubre el flujo completo asignar → listo para inspección → aprobar.
- `src/services/__tests__/tickets.service.test.ts` — 7 tests, incluye filtrado por tenant/propiedad y el ciclo de vida de un ticket.

Al escribir el primero de estos, un test que creaba dos reservaciones seguidas y comparaba sus ids falló en la primera corrida — no por un error del test, sino porque **encontró un bug real** (AUD-013: `Date.now()` sin componente aleatorio puede repetirse entre dos creaciones en el mismo milisegundo). Documenté el hallazgo, ajusté el test para que no dependiera de ese comportamiento, y confirmé con 3 corridas seguidas que la suite ya no es intermitente por esa causa.

También revisé (sin modificar, porque está en el WIP) `src/hooks/useSettings.ts` — la persistencia puente en `localStorage` de AUD-006 ya está implementada ahí: hace merge con los valores por defecto (soporta que el schema cambie sin romper sesiones viejas), maneja errores de lectura/escritura con `try/catch`, y sincroniza entre pestañas con el evento `storage`. Es una implementación razonable como puente temporal — no encontré nada que corregir en el diseño. Queda pendiente solo un comentario explícito en el código marcándolo como temporal (parte de AUD-006), a decidir cuando Juanj020 cierre ese WIP.

Después de escribir esos tests, corregí AUD-013 donde era seguro hacerlo: `reservations.service.ts` y `tickets.service.ts` ahora generan el id con `crypto.randomUUID()` en vez de `Date.now()` solo, con un test de regresión (`Promise.all` creando dos registros en el mismo tick) confirmando que ya no colisionan. `rooms.service.ts` y `users.service.ts` tienen el mismo problema pero están en tu WIP — no los toqué.

Total acumulado hasta este punto: **95/95 tests pasando** (13 preexistentes + 82 nuevos), typecheck y lint limpios, 3 hallazgos nuevos documentados (AUD-011, AUD-012, AUD-013), uno de ellos (AUD-013) ya corregido donde no había conflicto con WIP ajeno.

## 7. Cierre de Fase 2 (misma fecha) — AUD-012 y AUD-011 corregidos

Se pidió explícitamente terminar la Fase 2 completa, incluyendo los dos hallazgos que había dejado pendientes por prudencia. Antes de tocar código en cada caso, verifiqué que fuera seguro hacerlo — no por regla general, sino revisando la situación concreta:

**AUD-012 (validación de disponibilidad):** confirmé primero que ninguna página del sistema llama todavía a `createReservation` (solo leen `MOCK_RESERVATIONS` para mostrar datos), así que pude cambiar su contrato sin romper nada. Se agregó `hasOverlap()` como función pura (10 tests: solapamiento exacto, parcial en ambas direcciones, envolvente, habitación distinta, sin solapamiento, los dos casos de "mismo día de rotación", cancelada, exclusión propia) y `createReservation` ahora rechaza la creación devolviendo `{success: false, error}` en vez de aceptarla en silencio. El test que documentaba la brecha se reescribió para esperar el rechazo.

**AUD-011 (cálculo de totales en componentes):** revisé el diff pendiente de Juanj020 en `RestaurantPOS.tsx` y `Cashier.tsx` línea por línea antes de decidir — sus cambios son EmptyState, ConfirmDialog y labels de formulario; ninguno toca las líneas de cálculo de subtotal/impuesto/total ni de balance de caja. Extraje `calculateOrderTotal()` a `pos.service.ts` y `calculateCashierBalance()` a un nuevo `lib/services/cashier-calculations.ts`, y reemplacé el cálculo inline en ambos componentes por una llamada a la función extraída (mismo resultado, ahora testeable). Verifiqué `npm run build` limpio y que el test de componente existente de `Cashier.test.tsx` (que renderiza el componente real y comprueba que "100.000" aparece tras abrir caja) sigue en verde — no pude hacer clic-a-clic en un navegador real porque la extensión de Chrome no estaba conectada en esta sesión.

**Total final de la Fase 2: 119/119 tests pasando** (13 preexistentes + 106 nuevos), estable en corridas repetidas, `npx tsc --noEmit` y `npx eslint` limpios sobre todo el proyecto. 4 hallazgos nuevos encontrados y documentados (AUD-011, AUD-012, AUD-013 y de paso el detalle de interpolación de `it.each` en vitest), 3 de ellos corregidos por completo (AUD-011, AUD-012, y AUD-013 en los 2 archivos donde no había conflicto de WIP). Ningún archivo del WIP en curso de Juanj020 fue tocado fuera de las líneas de cálculo puntuales que se verificaron como seguras antes de editarlas.

## 8. AUD-016 — `npm run typecheck` no revisaba nada, en ningún momento de esta sesión (31 de agosto)

**Categoría:** QA / CI · **Severidad:** CRÍTICO — invalida la confianza en "typecheck limpio" reportada en todas las secciones anteriores de este documento.

**Cómo se encontró:** revisando en detalle el WIP sin commitear en la máquina de Hernando (a pedido explícito, "muéstrame el resumen completo del WIP"), until un `import { GlassCard } from "@/components/ui/glass-card"` en `ReportViewer.tsx` que apunta a un archivo que no existe (`GlassCard` vive en `@/components/GlassCard`, sin `ui/`, sin kebab-case). `npm run typecheck` decía limpio. Corrí `tsc --noEmit -p tsconfig.app.json` directamente — sí lo detectó, más un segundo error (`ReportDefinition` usado en la interfaz pero quitado del import).

**Causa raíz:** `tsconfig.json` (raíz) es un "solution config" — `"files": []` + `"references"` a `tsconfig.app.json` y `tsconfig.node.json`, sin `"composite": true` en ninguno de los dos. `tsc --noEmit` contra ese archivo, sin `-p` explícito y sin `--build`, no construye las referencias — no revisa **ningún archivo**. Confirmado con `tsc --noEmit --listFiles`: 0 archivos procesados.

**Por qué nadie lo notó antes:** `npm run build` (Vite/esbuild) tampoco lo detecta — esbuild transpila TypeScript quitando los tipos sin verificarlos, y el import roto de `GlassCard` nunca se intenta resolver porque el valor importado no se usa en ningún otro lugar del archivo (queda eliminado antes de que Rollup intente resolver el path). Los dos únicos mecanismos que sí revisan tipos de verdad (`tsc -p` explícito, o el propio editor con soporte de TS) nunca se habían corrido contra el proyecto completo.

**Impacto real, medido:** corrí `tsc --noEmit -p tsconfig.app.json` contra el árbol **ya commiteado y pusheado a `origin/main`** (sin el WIP sin commitear, guardándolo con `stash` primero para probar el árbol limpio) — **24 errores reales de TypeScript**, en archivos completamente ajenos a esta sesión y al WIP: `FintechReceipt.tsx`, `ColorPicker.tsx`, `AdminUsers.tsx` (×3), `Cashier.tsx`, `ReportCatalog.tsx`, `ReportsDashboard.tsx`, `ReportViewer.tsx` (×5, `session.user.name` no existe en el tipo `User` — es `firstName`/`lastName`), `RestaurantPOS.tsx` (×7, incluyendo `Room.number` que no existe en el tipo `Room` — es `Room.name`, y un `CheckCircle2` sin importar), `SATenants.tsx`, y **2 en `src/services/__tests__/users.service.test.ts` — el test que Juanj020 acababa de escribir en su commit `2aad397`**, sin saberlo, porque su propio `npm run test`/`tsc` tampoco los habría revisado con este mismo problema.

Con el WIP restaurado encima: **32 errores en total** — los 24 anteriores más 8 nuevos que introduce el propio WIP (`AdminRooms.tsx`: `useEffect`/`cn` sin importar; los 2 archivos de test nuevos del WIP con `AuthContextType` mal tipado; `reports.service.ts`, el archivo nuevo del WIP, con 4 errores porque referencia `filters.startDate`/`filters.endDate` que no existen en el tipo `ReportFilters`).

**Recomendación / Estado:** **Corregido el problema de raíz** — `package.json` ahora corre `tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json`, los dos proyectos reales, explícitamente. Verificado contra el árbol commiteado (sin WIP): antes de este fix, 0 archivos revisados; con el fix, revisa de verdad y encuentra los 24 errores reales — confirmando que el fix funciona, no que "ahora todo pasa". **Los 32 errores en sí (24 preexistentes + 8 del WIP) NO se corrigieron** — es un volumen grande, en su mayoría código ajeno a esta sesión, y decidir qué se arregla ahora vs. se prioriza después es una decisión de alcance que le toca a Hernando y Juanj020, no algo para resolver a ciegas de una sentada.

**Consecuencia práctica inmediata:** el job de CI (`.github/workflows/ci.yml`, que llama a este mismo `npm run typecheck`) va a fallar la próxima vez que corra contra `main` — no porque algo se haya roto ahora, sino porque por primera vez el paso de typecheck va a revisar código de verdad y va a encontrar deuda que ya estaba ahí. Esto es lo esperado, no una regresión — pero el equipo debe saberlo antes de que la primera corrida real del CI parezca "todo se rompió".

**Prueba:** `tsc --noEmit --listFiles` sobre el `tsconfig.json` raíz sin `-p` (0 archivos, confirma el bug original); `npm run typecheck` sobre el árbol commiteado limpio (24 errores reales, confirma que el fix funciona); `npm run typecheck` con el WIP restaurado (32 errores, confirma cobertura completa).
