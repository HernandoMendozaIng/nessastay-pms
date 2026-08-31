# Estándar de código y nomenclatura

**Fecha:** 31 de agosto de 2026
**Método:** no inventé un estándar desde cero — recorrí el código real (`src/services/`, `src/lib/`, `src/hooks/`, `src/contexts/`, `src/lib/types/`, `src/components/ui/`) para ver qué convención ya predomina, y documenté esa. Donde encontré inconsistencias reales, las señalo como tales — no las escondo detrás de una regla que en realidad nadie sigue todavía.

No es una lista de reglas que alguien decidió en abstracto. Es "así es como ya escribimos la mayoría del código, y así seguimos escribiéndolo a partir de ahora."

---

## 1. Nombres de archivo

| Qué es | Convención | Ejemplos reales |
|---|---|---|
| Página / componente React | `PascalCase.tsx`, un componente por archivo, el nombre del archivo es el nombre del componente | `Cashier.tsx`, `AdminDashboard.tsx`, `AchievementPopup.tsx` |
| Context de React | `PascalCase` + sufijo `Context` | `AuthContext.tsx`, `HotelContext.tsx` |
| Servicio de datos (`src/services/`) | `dominio.service.ts`, minúsculas | `auth.service.ts`, `pos.service.ts`, `reservations.service.ts` |
| Utilidad/cálculo puro (`src/lib/services/`) | `kebab-case.ts` | `pricing-engine.ts`, `cashier-calculations.ts`, `billing-tax.ts` |
| Tipos (`src/lib/types/`) | una palabra, minúsculas | `auth.ts`, `pos.ts`, `reports.ts` |
| Componente de shadcn/ui (`src/components/ui/`) | `kebab-case.tsx` | `alert-dialog.tsx`, `aspect-ratio.tsx` — es la convención propia de shadcn, no la tocamos porque son componentes vendorizados, no nuestros |
| Test | mismo nombre del archivo que prueba + `.test.ts(x)`, en una carpeta `__tests__/` junto al código | `src/services/__tests__/auth.service.test.ts` |

### Inconsistencia real encontrada — hooks
`src/hooks/` mezcla dos convenciones: `use-mobile.tsx`/`use-toast.ts` (kebab-case, vienen de shadcn) contra `usePermissions.ts`/`useSettings.ts` (camelCase, son nuestros). **No la voy a corregir de golpe** — renombrar `use-mobile.tsx`/`use-toast.ts` tocaría imports de shadcn que preferimos no editar a mano. Regla desde ahora: **todo hook nuevo que escribamos se llama `useAlgo.ts` en camelCase.** Los dos archivos de shadcn se quedan como están, son de la librería, no nuestros.

### Inconsistencia real encontrada — `src/lib/services/` sin sufijo fijo
`crypto-service.ts` termina en `-service`, pero `pricing-engine.ts`, `cashier-calculations.ts`, `billing-tax.ts` y `whatsapp-webhook.ts` no. No hay un patrón único todavía. Regla desde ahora: si el archivo expone un cálculo/validación puro reutilizable (no necesariamente ligado a un dominio de negocio con su propio CRUD), va en `src/lib/services/` con un nombre `kebab-case` descriptivo de lo que hace (`cashier-calculations.ts`, no `cashier-service.ts`) — no hace falta forzar el sufijo `-service` en todo.

## 2. Nombres dentro del código

| Qué es | Convención | Ejemplo real |
|---|---|---|
| Variable, función, parámetro | `camelCase` | `getUserContext`, `hasOverlap`, `totalIngresos` |
| Componente de React, tipo, interfaz, enum | `PascalCase` | `interface Reservation`, `type UserRole`, `function ProtectedRoute()` |
| Constante de módulo (dato o configuración fija, no una función) | `UPPER_SNAKE_CASE` | `MOCK_USERS`, `ROLE_LABELS`, `DEFAULT_SETTINGS`, `BASE_ROOMS` |
| Booleano | prefijo `is`/`has`/`should`/`can` | `isLoading`, `hasAccess`, `mustChangePassword`, `showConfirmClose` |
| Handler de evento en componentes | prefijo `handle` | `handleLogin`, `handleCloseSession`, `handleQuickLogin` |
| Campo de base de datos (ver `architecture/database-schema.md`) | `snake_case` | `tenant_id`, `check_in`, `theoretical_balance` — es la convención de Postgres, no la de TypeScript; la capa de servicios es quien traduce entre una y otra |

## 3. Estructura de un archivo de servicio (`src/services/*.service.ts`)

Es el patrón más importante del proyecto — todo lo demás depende de que se respete:

```typescript
// 1. Comentario de cabecera: qué hace, y el patrón HOY/MAÑANA
// HOY: retorna datos mock en memoria.
// MAÑANA: reemplazar el cuerpo con la llamada real (Supabase/API).

// 2. Datos mock, exportados con MOCK_ prefijo
export const MOCK_ALGO: Algo[] = [...];

// 3. Helpers síncronos de solo lectura (find, filter) — no son "el servicio",
//    son funciones puras sobre el array mock
export function getAlgoById(id: string): Algo | undefined { ... }

// 4. Funciones del servicio — SIEMPRE async, aunque hoy no haya ningún
//    await real, porque MAÑANA sí lo va a haber y no queremos cambiar la
//    firma que ya usan los componentes
export async function getAlgo(): Promise<Algo[]> { ... }
export async function createAlgo(data: ...): Promise<Algo> { ... }
```

Una función que puede fallar por una razón de negocio (no un error técnico) devuelve `{ success: boolean, data?, error? }` — no lanza una excepción ni devuelve `null` en silencio. Es el patrón que ya usa `loginUser()` en `auth.service.ts`, y el que se adoptó también en `createReservation()` (ver `audit/2026-08-29-fase0-descubrimiento.md`, AUD-012) para no terminar con dos convenciones distintas en el mismo codebase.

## 4. Comentarios

Regla del proyecto (ya se venía siguiendo, la hago explícita): un comentario explica el **por qué**, no el qué. El código ya dice qué hace si los nombres son buenos. Ejemplos reales de comentarios que sí valen la pena, porque explican una decisión no obvia:

```typescript
// AUD-013: Date.now() solo puede colisionar entre dos creaciones en el
// mismo milisegundo; randomUUID() es resistente a colisiones sin
// dependencias nuevas.
id: `res${crypto.randomUUID()}`,
```

No comentarios como `// obtiene el usuario` encima de una función que se llama `getUser()` — no aportan nada que el nombre no diga ya.

## 5. Lo que este documento NO resuelve todavía

- **AUD-003** (reglas de ESLint desactivadas en `eslint.config.js`) sigue sin decidirse — es de Juanj020, ver `PARA-JUANJ020.md`.
- No hay un linter de nomenclatura automatizado (`eslint-plugin-boundaries` o similar) que haga cumplir esto — por ahora es un documento de referencia para revisiones de código, no una regla que rompa el build. Se puede automatizar más adelante si el equipo crece y hace falta.
