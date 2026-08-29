# Arquitectura — Estado actual y objetivo

## Estado actual (verificado en el código, 29 ago 2026)

```
Navegador
  └─ React 18 + Vite + TypeScript
       ├─ Páginas (src/pages/**)              — ~30 pantallas, todas lazy-loaded
       ├─ Contexts (src/contexts/**)          — Auth, Hotel, Ticket, SmartWorkspace
       ├─ ProtectedRoute (RBAC por módulo)    — decide en el cliente, sin backend que lo respalde
       ├─ Capa de servicios (src/services/**) — funciones async, hoy devuelven MOCK_* en memoria
       └─ localStorage / sessionStorage       — sesión, intentos de login, algo de Settings (WIP)
```

No hay servidor, no hay base de datos, no hay API. Todo el estado del sistema vive en la memoria del proceso de React y se pierde al refrescar la página, excepto la sesión (localStorage) y algunos borradores de Settings que se están empezando a persistir ahí como puente temporal.

Esto no es un hallazgo negativo — es simplemente dónde está el proyecto. La decisión deliberada que tomó Juanj020 en junio (documentada en `AUDITORIA.md`) fue terminar de estabilizar la UI antes de construir backend, para no tener que rehacer la API cada vez que una pantalla cambia de forma. Esa decisión sigue siendo razonable en agosto: los tipos en `src/lib/types/` ya son razonablemente estables y la capa de servicios ya existe con la forma correcta para el reemplazo mecánico que describe `auth.service.ts` en sus propios comentarios (`// MAÑANA: return apiClient...`).

## Lo que sí existe y vale la pena preservar

- **Separación de capas ya establecida**: página → servicio → mock. Cuando el servicio cambie de cuerpo (mock → HTTP), ningún componente debería tener que cambiar. Esto es exactamente lo que se necesita para no reescribir el frontend cuando llegue el backend.
- **RBAC declarativo**: `ROLE_PERMISSIONS` en `src/lib/types/auth.ts` + `ProtectedRoute` centralizan la decisión de "¿este rol puede ver este módulo?" en un solo lugar, no dispersa en cada página. Buen punto de partida — el problema no es el diseño, es que hoy solo vive en el cliente (ver AUD-005 en la auditoría).
- **Modelo de datos multi-tenant ya pensado**: `tenantId` en `Tenant`, `propertyId` en `Property`/`HotelRoom`/`RoomRate`. La forma es correcta; falta que un servidor la haga cumplir.

## Arquitectura objetivo

No estoy proponiendo microservicios, colas, ni infraestructura que dos personas no puedan operar. Para un PMS de hoteles pequeños/medianos con un equipo de 2 desarrolladores, la complejidad tiene que ser la mínima que resuelve el problema real: **relaciones fuertes entre entidades (reservas, habitaciones, huéspedes, pagos, facturas) + aislamiento estricto entre hoteles + control de acceso que no dependa de confiar en el cliente.**

```
Navegador (React, igual que hoy)
  └─ Capa de servicios (src/services/**)
       └─ Cliente HTTP → API
                          │
                    Backend (autenticación, autorización, reglas de negocio,
                    validación — nunca confía en lo que manda el cliente)
                          │
                    Base de datos relacional (Postgres)
                    con Row Level Security por tenant_id
```

La decisión de qué backend concreto usar (Firebase, Supabase, o Node + API propia) está desarrollada con las opciones evaluadas en `decisions/ADR-001-backend-y-base-de-datos.md` — no la resumo aquí para no duplicar el razonamiento.

## El punto que no puede quedar mal diseñado: multi-tenancy

Esto es lo más importante de todo este documento. Hoy, "el hotel A no ve datos del hotel B" es cierto porque el código del cliente filtra arrays. El día que haya un servidor, esa garantía **tiene que moverse al servidor por completo**. Dos formas válidas de hacerlo (desarrolladas en el ADR):

1. **Row Level Security de Postgres**, con una política que compara `tenant_id` de cada fila contra el `tenant_id` que viene del JWT de la sesión — nunca contra un campo que el cliente pueda mandar en el body de la petición.
2. **Middleware de la API** que resuelve el `tenant_id` desde la sesión autenticada al principio de cada request, y lo inyecta en cada query — el cliente nunca elige de qué tenant quiere leer.

Cualquiera de las dos es aceptable. Lo que no es aceptable es que un endpoint reciba `tenantId` como parámetro y confíe en él — eso es exactamente el patrón IDOR (`AUD-005`).

## Roles y permisos: mantener el diseño, mover la aplicación

El árbol de roles actual (`super_admin`, `tenant_admin`, `sub_admin`, `receptionist`, `housekeeper`, `waiter`, `chef`) ya cubre razonablemente lo que un hotel pequeño/mediano necesita. No veo evidencia en el código de que falte un rol obviamente necesario (contabilidad y mantenimiento como roles separados podrían justificarse más adelante si el producto crece, pero no son un bloqueante ahora — se puede empezar con `tenant_admin` cubriendo esas funciones).

Lo que sí tiene que cambiar: hoy `ROLE_PERMISSIONS` decide en el navegador. Cuando exista backend, la misma tabla de permisos debe evaluarse también ahí — el frontend puede seguir usándola para ocultar botones (mejor UX), pero cada endpoint tiene que volver a verificar el permiso del lado del servidor, porque ocultar un botón no impide que alguien llame al endpoint directamente.

## Sobre la automatización y la sensación de control (sección de UX del encargo original)

Esto ya está bien encaminado en el diseño actual, vale la pena señalarlo: `ProtectedRoute` redirige automáticamente a cambio de contraseña obligatorio, `AuthContext` expira sesiones solo, y el flujo de reset de contraseña genera el hash automáticamente sin pedirle al admin que lo calcule. Es el patrón correcto — el sistema hace el trabajo mecánico, pero cada acción queda como una decisión explícita del usuario (el admin sigue teniendo que pulsar "restablecer contraseña", no ocurre solo). Cuando se diseñe el audit log del backend (pendiente), cada una de estas automatizaciones debe quedar registrada con quién la disparó y cuándo — eso es lo que la vuelve trazable en vez de mágica.
