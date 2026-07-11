# Auditoría Técnica — NessaStay PMS
**Fecha:** 27 de junio de 2026  
**Módulo:** Sistema Completo  
**Tipo:** Auditoría Técnica / Análisis Funcional  
**Ejecutada por:** Juanj020

---

## Resumen Ejecutivo

NessaStay PMS es un **prototipo frontend funcional y excepcionalmente maduro** para ser un MVP sin backend. El sistema cuenta con 30+ páginas, 7 roles con RBAC granular, múltiples módulos operativos y una UI premium con glassmorphism + dark mode. Sin embargo, **ningún dato persiste** y la arquitectura actual presenta riesgos de seguridad importantes que deben resolverse antes de cualquier conexión a producción.

**Estado:** Prototipo listo para demos/inversores. No apto para producción.

---

## 1. Inventario del Sistema

### 1.1 Stack Tecnológico

| Capa | Tecnología | Versión | Estado |
|------|-----------|---------|--------|
| Framework | React + Vite (SWC) | 18.3.1 / 5.4.19 | ✅ Actualizado |
| Lenguaje | TypeScript | 5.8.3 | ✅ Actualizado |
| Estilos | Tailwind CSS | 3.4.17 | ✅ Actualizado |
| Componentes | Shadcn UI + Radix UI | Latest | ✅ Sólido |
| Animaciones | Framer Motion | Latest | ✅ OK |
| Routing | React Router DOM | 6.30.1 | ✅ OK |
| Formularios | React Hook Form + Zod | 7.61.1 / 3.25.76 | ✅ OK |
| Data Fetching | TanStack React Query | 5.83.0 | ⚠️ Instalado, NO usado |
| E2E Testing | Playwright | Configurado | ❌ Sin tests escritos |
| Unit Testing | Vitest | Configurado | ❌ Sin tests escritos |

### 1.2 Módulos Implementados

| Módulo | Ruta | Estado UI | Datos |
|--------|------|-----------|-------|
| Dashboard (KPIs + gráficas) | `/app/dashboard` | ✅ Completo | Mock |
| Reservaciones (calendario) | `/app/reservations` | ✅ Completo | Mock |
| Check-in (flujo completo) | `/app/checkin` | ✅ Completo | Mock |
| Caja (Cashier) | `/app/cashier` | ✅ Completo | Mock |
| Housekeeping | `/app/housekeeping` | ✅ Completo | Mock |
| Restaurant POS | `/app/restaurant` | ✅ Completo | Mock |
| Logbook (bitácora) | `/app/logbook` | ✅ Completo | Mock |
| Tickets de soporte | `/app/tickets` | ✅ Completo | Mock |
| Settings (8 tabs) | `/app/settings` | ✅ Completo | Mock |
| Admin Panel | `/admin/*` | ✅ Completo | Mock |
| Super Admin SaaS | `/superadmin/*` | ✅ Completo | Mock |
| Kitchen (cocina) | `/kitchen` | ⚠️ Parcial | Mock |
| Login + Auth | `/login` | ✅ Completo | Mock |
| Cambio de contraseña | `/change-password` | ✅ Completo | Mock |

### 1.3 Roles y Permisos (RBAC)

| Rol | Módulos | Observaciones |
|-----|---------|---------------|
| `super_admin` | 7 módulos SA | Impersonación, auditoría global |
| `tenant_admin` | 16 módulos | Control total del hotel |
| `sub_admin` | 13 módulos | Sin delete, sin propiedades/documentos |
| `receptionist` | 6 módulos | Reservas, check-in, caja |
| `housekeeper` | 4 módulos | Limpieza, tickets |
| `waiter` | 3 módulos | POS, tickets, logbook |
| `chef` | 3 módulos | POS (solo lectura), tickets, logbook |

---

## 2. Errores y Bugs Identificados

### 🔴 Críticos

#### BUG-001: Contraseñas en texto plano en el código fuente
**Archivo:** `src/lib/mock-data/tenants.ts` y `src/contexts/AuthContext.tsx`  
**Descripción:** Los 20+ usuarios mock tienen su contraseña almacenada en plaintext directamente en el código fuente. Aunque son datos demo, este patrón es peligroso porque:
- Se commitea al repositorio (Git history)
- El patrón se replicaría al hacer el backend si no se corrige antes
- Cualquier persona con acceso al repo conoce las credenciales

```typescript
// PROBLEMA ACTUAL — contraseñas visibles en código:
{ email: "dev@nessastay.com", password: "admin123" }
{ email: "recepcion@hotelcaribe.com", password: "recep123" }
```

**Solución pre-backend:** Hashear los mocks con bcrypt o usar variables de entorno.

#### BUG-002: Crypto falsa (XOR ≠ AES-256)
**Archivo:** `src/lib/services/crypto-service.ts`  
**Descripción:** La función `encryptAES256()` NO implementa AES-256 real. Es una operación XOR con la clave `NESSASTAY_KEY_2026`. Si se usa en producción para datos sensibles (documentos, SIRE, etc.) los datos NO estarán protegidos.

```typescript
// El comentario en el código dice "AES-256 demo (XOR-based)"
// pero si alguien confía en esto para datos reales, es un problema grave
```

**Solución:** En el frontend nunca debe haber criptografía real. Mover toda encriptación al backend.

#### BUG-003: localStorage sin expiración de sesión
**Archivo:** `src/contexts/AuthContext.tsx`  
**Descripción:** La sesión se guarda en `localStorage` indefinidamente. No hay token de expiración, refresh token, ni timeout de inactividad. Un dispositivo robado o compartido mantiene la sesión activa para siempre.

**Solución pre-backend:** Añadir timestamp de creación y verificar expiración al montar el contexto.

---

### 🟡 Importantes

#### BUG-004: `React Query` instalado y sin usar
**Archivo:** `package.json`  
**Descripción:** `@tanstack/react-query` v5.83.0 está instalado como dependencia pero no se usa en ningún lugar del código. Agrega ~50KB al bundle sin aportar nada.

**Solución:** Remover la dependencia (`npm uninstall @tanstack/react-query`) **o** comprometerse a usarlo cuando se conecte el backend.

#### BUG-005: No hay manejo de errores en los contextos
**Archivos:** `src/contexts/AuthContext.tsx`, `src/contexts/TicketContext.tsx`, `src/contexts/HotelContext.tsx`  
**Descripción:** Ninguna operación tiene `try/catch`. Cuando el backend falle (timeout, 500, red caída), el usuario verá una pantalla en blanco o un error JS no manejado.

**Solución:** Añadir estados `loading` y `error` a cada operación de contexto.

#### BUG-006: Rutas admin redirigen a Settings
**Archivo:** `src/App.tsx`  
**Descripción:** Las rutas `/admin/properties`, `/admin/users`, `/admin/documents`, `/admin/rooms`, `/admin/rates` simplemente redirigen a `/app/settings?tab=X`. Esto hace que el URL cambie inesperadamente y rompe el historial del navegador (el botón "Atrás" no funciona correctamente).

#### BUG-007: Pérdida total de datos al refrescar
**Todo el sistema**  
**Descripción:** Cualquier cambio realizado en el sistema (nueva reserva, estado de habitación, ticket creado) se pierde al hacer F5. Solo persiste la sesión del usuario (localStorage). Esto hace que el sistema sea imposible de usar en un entorno real.

---

### 🟢 Menores

#### BUG-008: Contraste de color en botones primarios
**Archivo:** `src/index.css`  
**Descripción:** El azul primario `hsl(215 90% 56%)` con texto blanco da un ratio de contraste aproximado de 3.1:1. El estándar WCAG AA requiere 4.5:1 para texto normal.

**Solución:** Oscurecer el primario a `hsl(215 90% 45%)` o usar texto negro en botones claros.

#### BUG-009: Sin fallback para `backdrop-filter`
**Archivo:** `src/index.css` y múltiples componentes  
**Descripción:** Los efectos glassmorphism usan `backdrop-filter: blur()` que no está soportado en todos los navegadores (Firefox requiere flag). No hay `@supports` como fallback.

#### BUG-010: Dashboard sin máximo de ancho consistente
**Archivo:** `src/pages/Dashboard.tsx`  
**Descripción:** El dashboard tiene `max-w-[1600px]` pero los gráficos de Recharts no tienen restricción propia, causando que se estiren demasiado en monitores ultra-wide.

---

## 3. Deuda Técnica

### 3.1 Testing (Alta Prioridad)

| Tipo | Estado | Impacto |
|------|--------|---------|
| Tests unitarios (Vitest) | Configurado, **0 tests** | No se puede verificar lógica de negocio |
| Tests E2E (Playwright) | Configurado, **0 tests** | No se puede verificar flujos críticos |
| Tests de integración | No existe | No aplica hasta tener backend |

Los flujos críticos sin ninguna cobertura de tests:
- Login y control de sesión
- Matriz RBAC (que el rol correcto vea lo correcto)
- Cálculo de precios del POS (IVA 8% vs 19%)
- Motor de precios SaaS
- Generación de username y validación de contraseña

### 3.2 Componentes Sobredimensionados

Páginas con más de 400 líneas que deberían dividirse:

| Archivo | Líneas estimadas | Problema |
|---------|-----------------|---------|
| `src/pages/CheckIn.tsx` | ~500+ | Flujo de 7 pasos mezclado en un solo componente |
| `src/pages/Cashier.tsx` | ~400+ | Vista admin y vista operador en mismo archivo |
| `src/pages/RestaurantPOS.tsx` | ~400+ | Gestión de sesiones, menú y pago todo junto |
| `src/pages/SettingsPage.tsx` | ~500+ | 8 tabs sin separación en componentes |

### 3.3 Patrones Inconsistentes

- Algunos módulos usan datos del contexto (`TicketContext`) y otros importan mocks directamente (`Reservations.tsx` → `mockData.ts`). No hay un patrón uniforme de acceso a datos.
- `HotelContext` solo expone ~5 variables de configuración pero podría ser mucho más rico (nombre del hotel, logo, colores de marca).
- Los cambios en Settings no persisten fuera del contexto local.

---

## 4. Riesgos de Seguridad

| Riesgo | Severidad | Archivo | Descripción |
|--------|-----------|---------|-------------|
| Contraseñas en código fuente | 🔴 Alta | `tenants.ts` | Credenciales en Git history |
| Crypto falsa | 🔴 Alta | `crypto-service.ts` | XOR ≠ AES-256 |
| Sin expiración de sesión | 🟡 Media | `AuthContext.tsx` | localStorage sin timeout |
| Sin rate limiting | 🟡 Media | `AuthContext.tsx` | Login sin límite de intentos |
| Sin CSRF protection | 🟡 Media | Todo | Aplica cuando haya backend |
| Datos sensibles en localStorage | 🟡 Media | `AuthContext.tsx` | Datos del tenant completos en localStorage |
| Sin sanitización de inputs | 🟢 Baja | Formularios | Zod valida tipos pero no sanitiza HTML |

---

## 5. Rendimiento

| Área | Estado | Problema |
|------|--------|---------|
| Code splitting | ❌ No implementado | Todas las páginas cargan en el bundle inicial |
| Lazy loading de rutas | ❌ No implementado | `React.lazy()` no se usa |
| Virtualización de listas | ❌ No implementado | Listas largas de reservas renderizan todos los items |
| Imágenes optimizadas | N/A | No hay imágenes de contenido aún |
| Bundle size | ⚠️ Sin auditar | `npm run build` no se ha perfilado |
| Glassmorphism en mobile | ⚠️ Sin fallback | `backdrop-filter` es costoso en CPU |

**Acción recomendada:** Antes de conectar el backend, implementar `React.lazy()` para las rutas. Ganancia estimada: 40-60% en tiempo de carga inicial.

---

## 6. Oportunidades de Mejora UX

1. **Login — cuentas demo**: Las 20+ cuentas de acceso rápido deben ocultarse detrás de un modo "Desarrollador" activado por un shortcut (ej. `Ctrl+Shift+D`). El usuario final no debe ver eso.

2. **Feedback visual de cambios**: Al editar el estado de una habitación en Housekeeping, no hay confirmación visual clara de que el cambio "se guardó". Con datos mock no importa, pero al conectar backend esto es esencial.

3. **Estado vacío (empty states)**: Los módulos con listas (tickets, reservas) no tienen ilustraciones de estado vacío cuando no hay datos que mostrar.

4. **Acciones no reversibles sin confirmación**: Algunas acciones críticas (cancelar reserva, cerrar ticket) no tienen diálogo de confirmación (`AlertDialog`).

5. **Modo Kitchen**: La página de cocina (`/kitchen`) parece incompleta. Es un módulo crítico para el flujo restaurante → cocina.

---

## 7. Recomendación Principal: ¿Backend Ahora o Más Mocks?

### La pregunta real

Hay dos estrategias válidas:

**Opción A — Construir backend ahora**  
Parar el desarrollo de UI y construir la API + base de datos antes de continuar.

**Opción B — Continuar con mocks estructurados**  
Terminar todos los flujos de UI usando mocks, pero organizarlos de forma que el reemplazo por API calls sea mecánico y rápido.

---

### ✅ Recomendación: Opción B (Mocks Estructurados) — con una condición

**No continúen con mocks como están ahora.** La condición es: **antes de agregar una sola pantalla nueva, refactorizar los mocks para que vivan en una capa de servicios, no dispersos en los componentes.**

**Por qué no backend todavía:**
- El frontend aún tiene módulos incompletos (Kitchen, estados vacíos, Settings sin persistencia)
- Cambiar la UI es trivial con mocks; con backend cada cambio requiere migración de DB + cambio de API + cambio de UI
- No saben aún exactamente qué datos necesita cada pantalla (la UI lo revelará)
- El coste de construir un backend para una UI que todavía va a cambiar es muy alto

**Por qué los mocks actuales son problemáticos:**
- Están dispersos: algunos en `/lib/mock-data/`, otros en `/components/reservations/mockData.ts`, otros directamente en contextos
- No hay un punto único donde "conectar" el backend; habría que buscar en todo el código
- Si se agrega persistencia fake (guardar en localStorage), se vuelve aún más complejo de rastrear

---

### Plan recomendado: Service Layer con Mocks

Crear una carpeta `src/services/` donde cada módulo tenga su propio servicio:

```
src/
  services/
    auth.service.ts        ← login(), logout(), changePassword()
    reservations.service.ts ← getReservations(), createReservation(), updateStatus()
    rooms.service.ts       ← getRooms(), updateRoomState()
    pos.service.ts         ← getMenu(), createOrder(), closeOrder()
    tickets.service.ts     ← getTickets(), createTicket(), updateTicket()
    housekeeping.service.ts ← getRoomStates(), updateCleaningState()
    users.service.ts       ← getUsers(), createUser(), updateUser()
    tenants.service.ts     ← getTenants(), getSubscriptions()
```

Cada servicio tiene esta forma:

```typescript
// src/services/reservations.service.ts

// HOY: retorna mocks
export async function getReservations(propertyId: string) {
  return MOCK_RESERVATIONS.filter(r => r.propertyId === propertyId);
}

// MAÑANA: cambiar solo esta línea
export async function getReservations(propertyId: string) {
  return apiClient.get(`/properties/${propertyId}/reservations`);
}
```

Cuando el backend esté listo, el cambio en el frontend es **reemplazar el cuerpo de cada función**, no buscar mocks en 30 archivos. Los componentes no cambian nada.

---

### Cuándo construir el backend

Construyan el backend cuando:
1. ✅ **Kitchen esté completo** (el flujo restaurante→cocina→caja esté cerrado)
2. ✅ **Settings tenga persistencia fake** (aunque sea localStorage) para todos sus tabs
3. ✅ **La capa de servicios esté creada** y los componentes la usen
4. ✅ **Los tipos TypeScript estén estables** (no cambien de forma cada semana)

Estimado: 2-3 semanas más de UI para alcanzar ese punto.

---

### Stack recomendado para el backend cuando llegue el momento

| Capa | Recomendación | Razón |
|------|--------------|-------|
| API | **Node.js + Express o Fastify** | Mismo lenguaje que el frontend (TypeScript), ecosistema familiar |
| ORM | **Prisma** | TypeScript nativo, migraciones automáticas, excelente DX |
| Base de datos | **PostgreSQL** | Multi-tenant, JSONB para datos flexibles, confiable |
| Auth | **JWT + Refresh Tokens** | Estándar, compatible con el modelo de roles actual |
| Hosting | **Railway o Render** (para empezar) | Fácil, sin DevOps hasta que escale |
| Pagos | **Wompi** (Colombia) | Integración nativa con PSE, tarjetas locales |

---

## 8. Plan de Acción Priorizado

### Fase 1 — Seguridad y Estructura (Esta semana)
- [ ] Crear `src/services/` con la capa de servicios
- [ ] Mover todos los mocks a los servicios correspondientes
- [ ] Eliminar contraseñas plaintext del código (usar hash o variables de entorno)
- [ ] Añadir expiración de sesión en `AuthContext`
- [ ] Remover `@tanstack/react-query` si no se usará todavía

### Fase 2 — UI Pendiente (Próximas 2 semanas)
- [ ] Completar módulo Kitchen (flujo pedido → cocina → entregado)
- [ ] Añadir persistencia en Settings (localStorage como puente)
- [ ] Diálogos de confirmación para acciones destructivas
- [ ] Empty states en todos los módulos con listas
- [ ] Ocultar cuentas demo detrás de un shortcut de desarrollador
- [ ] Code splitting con `React.lazy()` en todas las rutas

### Fase 3 — Calidad (Semana 3)
- [ ] Escribir tests unitarios para: pricing engine, crypto utils, RBAC matrix, username generator
- [ ] Escribir 3-5 tests E2E para flujos críticos: login, check-in, POS payment
- [ ] Arreglar contraste de colores (WCAG AA)
- [ ] Añadir `@supports` fallback para glassmorphism

### Fase 4 — Backend (Cuando Fase 1-3 estén completas)
- [ ] Definir contrato OpenAPI/Swagger basado en los servicios de Fase 1
- [ ] Crear proyecto Node.js + Prisma + PostgreSQL
- [ ] Implementar auth con JWT
- [ ] Reemplazar cada `service.ts` con la llamada HTTP real
- [ ] Configurar variables de entorno (`VITE_API_URL`)

---

## 9. Conclusión

NessaStay PMS tiene una **base de frontend excepcionalmente sólida**. La arquitectura de componentes es limpia, los tipos TypeScript están bien definidos, y la experiencia de usuario es premium. No es un proyecto que necesite ser rehecho — necesita ser **completado y conectado**.

Los dos riesgos más grandes en este momento no son técnicos sino de proceso:
1. **Agregar más UI sin estructurar los mocks** → generará deuda que hará el backend 3x más difícil de conectar
2. **Construir el backend antes de estabilizar la UI** → el backend tendrá que cambiar cada vez que la UI evolucione

La secuencia correcta es: **Estructura de servicios → UI completa → Backend**. No saltarse la capa de servicios.

---

*Reporte generado el 27/06/2026 — Auditoría basada en análisis estático del código fuente*
