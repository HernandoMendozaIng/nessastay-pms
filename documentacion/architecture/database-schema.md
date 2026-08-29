# Diseño de base de datos — Fase 3

**Estado:** Diseño convertido en SQL real — ver `supabase/migrations/20260829163512_init_schema.sql`. Sintaxis validada con `pgsql-parser`/`libpg_query` (86 sentencias, sin errores); **no** ejecutado contra una base de datos real todavía porque no hay proyecto Supabase creado. Primera pasada.
**Fecha:** 2026-08-29
**Depende de:** `decisions/ADR-001-backend-y-base-de-datos.md` (Supabase/Postgres, pendiente de confirmación de Hernando y Juanj020), `architecture/overview.md`, `sire/investigacion-sire.md`, `accounting/investigacion-dian.md`.

Este esquema no se inventó desde cero: cada tabla viene de un tipo TypeScript que ya existe en el código (`src/lib/types/*`, `src/components/reservations/types.ts`), o de un hallazgo concreto de la auditoría (AUD-005, AUD-012) o de la investigación de SIRE/DIAN. Donde agrego algo que no está en el código de hoy, lo digo explícitamente y por qué.

---

## 1. Principios de diseño

1. **`tenant_id` en toda tabla que necesite aislamiento entre hoteles**, con Row Level Security desde el día uno — no como algo que se agrega después de tener datos reales (AUD-005: hoy el aislamiento es solo una convención del cliente, sin ningún control real detrás).
2. **`snake_case`** para tablas y columnas (convención estándar de Postgres), **camelCase** se queda en TypeScript — la capa de servicios ya hace esta traducción hoy entre los `MOCK_*` (camelCase) y lo que sería el API, así que no es un cambio de patrón.
3. **UUID como clave primaria** en toda tabla (`gen_random_uuid()`), no seriales incrementales — evita que alguien adivine cuántos registros existen o el id de "el siguiente" recurso (relacionado con AUD-013, que ya solucionamos del lado del mock con `crypto.randomUUID()`).
4. **Timestamps `created_at`/`updated_at`** en toda tabla transaccional. **Soft delete** (`deleted_at nullable`) solo donde de verdad hace falta conservar historial por regulación o auditoría (reservas, pagos, facturas, reportes SIRE) — no en todo, porque no toda tabla necesita esa complejidad (ej. `room_cleaning_states` no necesita soft delete, es un estado actual, no un documento).
5. **No normalizar de más.** Ej. `guest_name` en una reserva puede quedar denormalizado además de tener `guest_id`, porque los reportes históricos no deben cambiar si el huésped edita su perfil después.

## 2. Identidad, tenancy y roles

```
tenants
  id                uuid pk
  name              text not null
  slug              text unique not null
  plan              text not null              -- "dynamic" | "legacy" (ver Subscription)
  active            boolean not null default true
  created_at        timestamptz not null default now()

properties
  id                uuid pk
  tenant_id         uuid not null references tenants(id)
  name              text not null
  address           text
  city              text
  country           text not null default 'Colombia'
  phone             text
  room_count        integer not null default 0
  active            boolean not null default true
  created_at        timestamptz not null default now()

-- Los usuarios de aplicación viven separados de auth.users (que administra
-- Supabase Auth: email, password hash, MFA). Esta tabla es el "profile".
app_users
  id                uuid pk references auth.users(id)
  tenant_id         uuid references tenants(id)      -- null para super_admin
  property_id       uuid references properties(id)   -- null para super_admin
  role              text not null                     -- ver enum de roles abajo
  first_name        text not null
  last_name         text not null
  doc_number        text not null
  username          text unique not null
  must_change_password boolean not null default true
  login_count       integer not null default 0
  active            boolean not null default true
  created_at        timestamptz not null default now()

-- role: 'super_admin' | 'tenant_admin' | 'sub_admin' | 'receptionist'
--       | 'housekeeper' | 'waiter' | 'chef'
-- Mismos 7 roles que ya existen en src/lib/types/auth.ts — no se agregó
-- ninguno nuevo; la auditoría (architecture/overview.md) ya concluyó que
-- cubren razonablemente lo que necesita un hotel pequeño/mediano.
```

**Nota sobre contraseñas:** con Supabase Auth, `password_hash` deja de existir en nuestras tablas — lo maneja Supabase con bcrypt del lado del servidor. Esto resuelve AUD-004 de raíz (hoy el hash SHA-256 vive en el bundle del cliente porque no hay backend).

## 3. Habitaciones y tarifas

```
room_types    -- hoy es un enum en código (RoomType); se deja como enum de
              -- Postgres en vez de tabla aparte: no hay evidencia de que un
              -- hotel necesite crear tipos de habitación custom todavía, y
              -- agregar esa tabla sin necesidad real sería sobreingeniería.
  'single' | 'double' | 'twin' | 'suite' | 'deluxe' | 'family'

rooms
  id                uuid pk
  property_id       uuid not null references properties(id)
  number            text not null
  type              room_type not null
  floor             integer not null
  active            boolean not null default true
  unique(property_id, number)

room_rates
  id                uuid pk
  property_id       uuid not null references properties(id)
  name              text not null
  type              text not null       -- 'base' | 'high_season' | 'low_season' | 'promo'
  amount            numeric(12,2) not null
  start_date        date
  end_date          date
  discount_percent  numeric(5,2)
  room_types        room_type[] not null
  active            boolean not null default true
```

## 4. Huéspedes y reservas

```
guests    -- NUEVO: hoy no existe como entidad persistente, cada reserva
          -- guarda guest_name como string suelto. Para SIRE, reportes de
          -- huéspedes frecuentes/VIP (ya hay categoría "huespedes" en
          -- reports.ts) y para no volver a pedir los mismos datos en cada
          -- reserva, hace falta una entidad real.
  id                uuid pk
  tenant_id         uuid not null references tenants(id)
  first_name        text not null
  last_name         text not null
  doc_type          text not null        -- 'dni' | 'passport' | 'cedula'
  doc_number        text not null
  nationality       text                 -- hoy: texto libre (país). Código
                                          -- oficial SIRE pendiente, ver
                                          -- sire/investigacion-sire.md §6.
  birth_date        date
  phone             text
  email             text
  address            text
  created_at        timestamptz not null default now()
  unique(tenant_id, doc_type, doc_number)

reservations
  id                uuid pk
  property_id       uuid not null references properties(id)
  room_id           uuid not null references rooms(id)
  guest_id          uuid references guests(id)
  guest_name        text not null          -- denormalizado a propósito (ppio. 5)
  check_in          date not null
  check_out         date not null
  status            text not null           -- 'confirmed'|'pending'|'checked-in'|'checked-out'|'canceled'
  country           text
  adults            integer not null default 1
  children          integer not null default 0
  pets              integer not null default 0
  vehicles          integer not null default 0
  meals_breakfast   boolean not null default false
  meals_lunch       boolean not null default false
  meals_dinner      boolean not null default false
  notes             text
  total_cost        numeric(12,2)
  created_at        timestamptz not null default now()
  updated_at        timestamptz not null default now()

  -- AUD-012: esto es lo que hoy hace hasOverlap() en el mock. En Postgres
  -- se refuerza con un constraint real, no solo con lógica de aplicación:
  constraint no_overlap exclude using gist (
    room_id with =,
    daterange(check_in, check_out) with &&
  ) where (status != 'canceled')

reservation_companions   -- viene de AdditionalGuest en components/reservations/types.ts
  id                uuid pk
  reservation_id    uuid not null references reservations(id)
  first_name        text not null
  last_name         text not null
  doc_type          text not null
  doc_number        text not null
  country           text
  birth_date        date
  gender            text
  phone             text
  email             text
  address           text

reservation_vehicles     -- viene de VehicleInfo
  id                uuid pk
  reservation_id    uuid not null references reservations(id)
  plate             text not null
  brand             text
  color             text
  type              text not null    -- 'car'|'motorcycle'|'van'|'other'
```

El `exclude using gist` sobre `reservations` es el punto más importante de esta sección: es la garantía real de "no doble reserva" a nivel de base de datos, la misma que hoy solo existe como función pura en `hasOverlap()` (AUD-012). Cuando haya múltiples usuarios concurrentes, la validación de aplicación sola no basta — dos peticiones casi simultáneas podrían pasar la validación antes de que la otra escriba. El constraint de base de datos no tiene esa ventana de carrera.

## 5. Check-in, documentos y cumplimiento (SIRE)

```
check_ins
  id                uuid pk
  reservation_id    uuid not null references reservations(id)
  performed_by      uuid not null references app_users(id)
  performed_at      timestamptz not null default now()
  documents_signed  jsonb        -- snapshot de qué documentos se firmaron y cuándo

document_templates    -- ya existe como tipo DocumentTemplate
  id                uuid pk
  property_id       uuid not null references properties(id)
  title             text not null
  file_url          text not null
  type              text not null     -- 'policy'|'regulation'|'data_treatment'
  required_at_checkin boolean not null default false
  signature_mappings jsonb not null

-- SIRE — informado por src/services/sire.service.ts (hoy mock) y por
-- decisions/ADR-007-integracion-sire.md
sire_reports
  id                      uuid pk
  property_id             uuid not null references properties(id)
  reservation_id          uuid not null references reservations(id)
  guest_id                uuid not null references guests(id)
  movement_type           text not null    -- 'entrada' | 'salida'
  movement_date           date not null
  status                  text not null    -- 'prepared'|'sent'|'error'
  external_reference      text             -- id que devuelva SIRE, cuando exista integración real
  error_message           text
  submitted_at            timestamptz
  submitted_by            uuid references app_users(id)
  pending_official_catalog_codes boolean not null default true  -- ver investigación §6
  created_at              timestamptz not null default now()
```

`sire_reports` es la tabla que le da a `getSireSubmissionLog()` (hoy un array en memoria) un lugar real donde vivir — mismo propósito, mismos campos, ahora persistente y auditable de verdad.

## 6. POS / Restaurante

```
menu_items
  id                uuid pk
  property_id       uuid not null references properties(id)
  name              text not null
  category          text not null
  price             numeric(12,2) not null
  tax_rate          numeric(5,4) not null    -- 0.08 u 0.19, ver investigación §6
  available         boolean not null default true
  description       text

pos_orders
  id                uuid pk
  property_id       uuid not null references properties(id)
  waiter_id         uuid not null references app_users(id)
  type              text not null       -- 'guest' | 'walkin'
  room_id           uuid references rooms(id)
  reservation_id    uuid references reservations(id)   -- para cargo a habitación
  guest_name        text
  subtotal          numeric(12,2) not null
  tax               numeric(12,2) not null
  total             numeric(12,2) not null
  payment_method    text not null
  status            text not null       -- 'open'|'paid'|'cancelled'
  dian_invoice_number text             -- ver §8, facturación electrónica
  created_at        timestamptz not null default now()

pos_order_items
  id                uuid pk
  order_id          uuid not null references pos_orders(id)
  menu_item_id      uuid not null references menu_items(id)
  product_name      text not null      -- denormalizado (ppio. 5): si el menú cambia, la orden histórica no
  quantity          integer not null
  unit_price        numeric(12,2) not null
  tax_rate          numeric(5,4) not null
  total             numeric(12,2) not null
```

`subtotal`/`tax`/`total` en `pos_orders` se calculan con la misma fórmula que ya está probada en `calculateOrderTotal()` (AUD-011) — cuando exista backend, esa función (o su equivalente en SQL/edge function) es la que llena estas columnas, no un cálculo nuevo.

## 7. Caja

```
cash_sessions
  id                uuid pk
  property_id       uuid not null references properties(id)
  opened_by         uuid not null references app_users(id)
  base_amount       numeric(12,2) not null
  status            text not null    -- 'abierta'|'cerrada'|'arqueo'
  declared_cash     numeric(12,2)
  theoretical_balance numeric(12,2)
  discrepancy       numeric(12,2)
  opened_at         timestamptz not null default now()
  closed_at         timestamptz

cash_transactions
  id                uuid pk
  cash_session_id   uuid not null references cash_sessions(id)
  type              text not null     -- 'ingreso' | 'egreso'
  amount            numeric(12,2) not null
  concept           text not null
  method            text not null     -- 'efectivo'|'transferencia'|'tarjeta'
  created_by        uuid not null references app_users(id)
  created_at        timestamptz not null default now()
```

Igual que con el POS: `theoretical_balance` y `discrepancy` los llena la misma fórmula que ya está probada en `calculateCashierBalance()` (AUD-011).

## 8. Facturación electrónica (DIAN)

```
invoices
  id                    uuid pk
  property_id           uuid not null references properties(id)
  source_type           text not null      -- 'reservation' | 'pos_order'
  source_id             uuid not null      -- fk lógica a reservations o pos_orders
  amount                numeric(12,2) not null
  tax_amount            numeric(12,2) not null
  vat_signal_applied    boolean not null default false   -- si se aplicó la señal de posible exención (§DIAN)
  vat_signal_reason     text
  electronic_provider   text               -- qué Proveedor Tecnológico procesó esto (ver ADR-008, Variante A/B)
  dian_status           text not null default 'pending'  -- 'pending'|'accepted'|'rejected'
  dian_cufe             text               -- Código Único de Facturación Electrónica, cuando exista integración real
  created_at            timestamptz not null default now()
```

`vat_signal_applied`/`vat_signal_reason` existen porque `evaluateLodgingVatSignal()` (ADR-008) nunca decide sola — cuando alguien (recepción o el hotel) confirma manualmente que sí aplica la exención, esa decisión debe quedar registrada con su razón, no perderse.

## 9. Housekeeping, mantenimiento y tickets

```
room_cleaning_states    -- viene de housekeeping.service.ts
  room_id           uuid pk references rooms(id)
  status            text not null    -- 'clean'|'dirty'|'in_progress'|'inspecting'|'blocked'
  assigned_to       uuid references app_users(id)
  notes             text
  last_updated      timestamptz not null default now()

tickets    -- ya cubre soporte Y mantenimiento (no se separan porque el
           -- código actual ya los modela igual — ver src/lib/types/auth.ts)
  id                uuid pk
  tenant_id         uuid not null references tenants(id)
  property_id       uuid not null references properties(id)
  created_by        uuid not null references app_users(id)
  title             text not null
  description       text not null
  priority          text not null   -- 'low'|'medium'|'high'|'critical'
  status            text not null   -- 'open'|'in_progress'|'resolved'|'closed'
  created_at        timestamptz not null default now()
  updated_at        timestamptz not null default now()
```

## 10. SaaS / suscripciones (nivel Super Admin)

```
subscriptions
  id                    uuid pk
  tenant_id             uuid not null references tenants(id)
  plan                  text not null
  price_monthly         numeric(12,2) not null
  status                text not null     -- 'active'|'past_due'|'canceled'
  payment_status        text not null
  billing_cycle         text not null     -- ver BillingCycle en pricing-engine.ts
  current_period_start  date not null
  current_period_end    date not null
  max_rooms             integer not null
  max_branches          integer not null
  custom_discount_name    text
  custom_discount_percent numeric(5,4)
```

`price_monthly` y el desglose se calculan con `calculateSubscriptionCost()` (ya probado con 18 tests) — esta tabla guarda el resultado, no reimplementa la fórmula en SQL.

## 11. Auditoría

```
audit_log
  id                uuid pk
  tenant_id         uuid references tenants(id)
  property_id       uuid references properties(id)
  actor_id          uuid references app_users(id)
  action            text not null      -- ej. 'reservation.status_changed'
  entity_type       text not null      -- ej. 'reservation'
  entity_id         uuid not null
  before_value       jsonb
  after_value        jsonb
  created_at        timestamptz not null default now()
```

Genérica a propósito — una sola tabla para todo el sistema, no una tabla de auditoría por módulo. Es el patrón estándar para este tipo de registro y evita 15 tablas casi idénticas.

## 12. Row Level Security — patrón, no 15 políticas distintas

Todas las tablas con `tenant_id` (o `property_id` que a su vez tiene `tenant_id`) siguen el mismo patrón — una función y una política reutilizada, no una política distinta escrita a mano por tabla:

```sql
create or replace function current_tenant_id() returns uuid as $$
  select (auth.jwt() ->> 'tenant_id')::uuid
$$ language sql stable;

-- Ejemplo sobre reservations (vía properties, que sí tiene tenant_id directo)
create policy tenant_isolation on reservations
  using (
    property_id in (select id from properties where tenant_id = current_tenant_id())
  );
```

`current_tenant_id()` lee del JWT de la sesión autenticada — **nunca** de un parámetro que mande el cliente. Esto es exactamente lo que le faltaba al diseño actual (AUD-005): hoy el filtro por tenant vive en el navegador, aquí vive en la base de datos y no se puede evadir cambiando un id en la petición.

`super_admin` necesita ver todos los tenants — se maneja con una política adicional que compara el rol del JWT, no quitando RLS para ese rol.

## 13. Índices que sí importan desde el día uno

- `reservations(room_id, check_in, check_out)` — todas las consultas de disponibilidad pasan por aquí.
- `reservations(property_id, status)` — dashboard y reportes de ocupación.
- `guests(tenant_id, doc_number)` — ya cubierto por el `unique` de la sección 4, pero vale la pena que sea explícito: es la consulta más común al buscar un huésped repetido.
- `sire_reports(property_id, status)` — para el reporte "SIRE y Cumplimiento Legal" que ya está anticipado en `reports.ts`.
- `audit_log(entity_type, entity_id)` — para poder pedir "el historial de esta reserva" sin escanear toda la tabla.

## 14. Lo que se descarta a propósito

- **`room_types` como tabla aparte de un enum**: no hay evidencia de que un hotel necesite tipos de habitación personalizados. Se agrega el día que un cliente real lo pida, no antes.
- **Particionar `audit_log` o `pos_order_items` por fecha**: prematuro para el volumen de un hotel pequeño/mediano. Se revisita si el crecimiento lo justifica (sección de escalabilidad del encargo original), no de entrada.
- **Tabla de "notificaciones"**: no hay ningún flujo de notificaciones diseñado todavía en el producto (fuera de `toast` en el cliente) — no se modela una tabla para algo que no existe como funcionalidad real.

---

**Siguiente paso natural:** este documento ya se convirtió en `supabase/migrations/20260829163512_init_schema.sql` (Fase 4). Falta lo que ya no es ingeniería: crear el proyecto Supabase real (cuenta, plan, credenciales — eso lo tienen que hacer Hernando y Juanj020 directamente) y correr la migración contra él.
