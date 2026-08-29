-- ============================================================
-- NessaStay PMS — Esquema inicial (Fase 3 → Fase 4)
-- ============================================================
-- Traducción a SQL ejecutable de documentacion/architecture/database-schema.md.
--
-- IMPORTANTE — estado real de este archivo: la SINTAXIS se validó con
-- pgsql-parser (que usa libpg_query, el mismo parser que usa Postgres) — las
-- 86 sentencias de este archivo parsean sin errores. Lo que NO se validó es
-- la ejecución real contra una base de datos: no hay Docker en este entorno
-- para levantar Supabase local y correr `supabase db reset`, así que cosas
-- que solo se detectan en tiempo de ejecución (que `auth.jwt()` exista de
-- verdad, que las extensiones estén disponibles en el proyecto real, errores
-- de referencias circulares entre foreign keys) siguen sin confirmar. Antes
-- de aplicar esto a un proyecto real: `supabase start` + `supabase db reset`
-- localmente primero.
--
-- Este archivo no reemplaza nada de la app hoy: src/services/*.ts sigue
-- siendo 100% mock hasta que exista un proyecto Supabase real y se haga el
-- reemplazo descrito en la Fase 4 del roadmap.
-- ============================================================

-- ─── Extensiones ──────────────────────────────────────────────────────────
create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists btree_gist; -- necesaria para el exclude constraint de reservations (AUD-012)

-- ─── 1. Identidad, tenancy y roles ─────────────────────────────────────────

create table tenants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  plan        text not null default 'dynamic',
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table properties (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  name        text not null,
  address     text,
  city        text,
  country     text not null default 'Colombia',
  phone       text,
  room_count  integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create type app_role as enum (
  'super_admin', 'tenant_admin', 'sub_admin',
  'receptionist', 'housekeeper', 'waiter', 'chef'
);

-- Perfil de aplicación. auth.users (Supabase Auth) maneja email/password;
-- esta tabla es "lo demás" del usuario, igual que User en src/lib/types/auth.ts.
create table app_users (
  id                    uuid primary key references auth.users(id) on delete cascade,
  tenant_id             uuid references tenants(id),      -- null para super_admin
  property_id           uuid references properties(id),   -- null para super_admin
  role                  app_role not null,
  first_name            text not null,
  last_name             text not null,
  doc_number            text not null,
  username              text not null unique,
  must_change_password  boolean not null default true,
  login_count           integer not null default 0,
  active                boolean not null default true,
  created_at            timestamptz not null default now()
);

-- ─── 2. Habitaciones y tarifas ──────────────────────────────────────────────

create type room_type as enum ('single', 'double', 'twin', 'suite', 'deluxe', 'family');

create table rooms (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  number      text not null,
  type        room_type not null,
  floor       integer not null,
  active      boolean not null default true,
  unique (property_id, number)
);

create table room_rates (
  id                uuid primary key default gen_random_uuid(),
  property_id       uuid not null references properties(id) on delete cascade,
  name              text not null,
  type              text not null,   -- 'base' | 'high_season' | 'low_season' | 'promo'
  amount            numeric(12,2) not null,
  start_date        date,
  end_date          date,
  discount_percent  numeric(5,2),
  room_types        room_type[] not null,
  active            boolean not null default true
);

-- ─── 3. Huéspedes y reservas ────────────────────────────────────────────────

create table guests (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  first_name  text not null,
  last_name   text not null,
  doc_type    text not null,   -- 'dni' | 'passport' | 'cedula'
  doc_number  text not null,
  nationality text,            -- texto libre hoy; código oficial SIRE pendiente (ver investigación)
  birth_date  date,
  phone       text,
  email       text,
  address     text,
  created_at  timestamptz not null default now(),
  unique (tenant_id, doc_type, doc_number)
);

create table reservations (
  id                uuid primary key default gen_random_uuid(),
  property_id       uuid not null references properties(id) on delete cascade,
  room_id           uuid not null references rooms(id),
  guest_id          uuid references guests(id),
  guest_name        text not null,
  check_in          date not null,
  check_out         date not null,
  status            text not null default 'pending',
  country           text,
  adults            integer not null default 1,
  children          integer not null default 0,
  pets              integer not null default 0,
  vehicles          integer not null default 0,
  meals_breakfast   boolean not null default false,
  meals_lunch       boolean not null default false,
  meals_dinner      boolean not null default false,
  notes             text,
  total_cost        numeric(12,2),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (check_out > check_in),
  -- AUD-012 a nivel de base de datos: dos reservas de la misma habitación no
  -- pueden solaparse en fechas, salvo que una esté cancelada. Esta es la
  -- garantía real — hasOverlap() en el mock (src/services/reservations.service.ts)
  -- es la misma regla aplicada del lado del cliente mientras no hay backend.
  constraint reservations_no_overlap exclude using gist (
    room_id with =,
    daterange(check_in, check_out) with &&
  ) where (status <> 'canceled')
);

create table reservation_companions (
  id              uuid primary key default gen_random_uuid(),
  reservation_id  uuid not null references reservations(id) on delete cascade,
  first_name      text not null,
  last_name       text not null,
  doc_type        text not null,
  doc_number      text not null,
  country         text,
  birth_date      date,
  gender          text,
  phone           text,
  email           text,
  address         text
);

create table reservation_vehicles (
  id              uuid primary key default gen_random_uuid(),
  reservation_id  uuid not null references reservations(id) on delete cascade,
  plate           text not null,
  brand           text,
  color           text,
  type            text not null   -- 'car' | 'motorcycle' | 'van' | 'other'
);

-- ─── 4. Check-in, documentos y cumplimiento (SIRE) ─────────────────────────

create table check_ins (
  id              uuid primary key default gen_random_uuid(),
  reservation_id  uuid not null references reservations(id) on delete cascade,
  performed_by    uuid not null references app_users(id),
  performed_at    timestamptz not null default now(),
  documents_signed jsonb
);

create table document_templates (
  id                    uuid primary key default gen_random_uuid(),
  property_id           uuid not null references properties(id) on delete cascade,
  title                 text not null,
  file_url              text not null,
  type                  text not null,  -- 'policy' | 'regulation' | 'data_treatment'
  required_at_checkin   boolean not null default false,
  signature_mappings    jsonb not null default '[]',
  created_at            timestamptz not null default now()
);

-- Informada por src/services/sire.service.ts (hoy mock) y ADR-007.
create table sire_reports (
  id                              uuid primary key default gen_random_uuid(),
  property_id                     uuid not null references properties(id) on delete cascade,
  reservation_id                  uuid not null references reservations(id),
  guest_id                        uuid not null references guests(id),
  movement_type                   text not null,  -- 'entrada' | 'salida'
  movement_date                   date not null,
  status                          text not null default 'prepared', -- 'prepared' | 'sent' | 'error'
  external_reference              text,
  error_message                   text,
  submitted_at                    timestamptz,
  submitted_by                    uuid references app_users(id),
  pending_official_catalog_codes  boolean not null default true,
  created_at                      timestamptz not null default now()
);

-- ─── 5. POS / Restaurante ───────────────────────────────────────────────────

create table menu_items (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  name        text not null,
  category    text not null,
  price       numeric(12,2) not null,
  tax_rate    numeric(5,4) not null,  -- 0.08 / 0.19 — ver investigación DIAN §6
  available   boolean not null default true,
  description text
);

create table pos_orders (
  id                    uuid primary key default gen_random_uuid(),
  property_id           uuid not null references properties(id) on delete cascade,
  waiter_id             uuid not null references app_users(id),
  type                  text not null,  -- 'guest' | 'walkin'
  room_id               uuid references rooms(id),
  reservation_id        uuid references reservations(id),
  guest_name            text,
  subtotal              numeric(12,2) not null,
  tax                   numeric(12,2) not null,
  total                 numeric(12,2) not null,
  payment_method        text not null,
  status                text not null default 'open', -- 'open' | 'paid' | 'cancelled'
  dian_invoice_number   text,
  created_at            timestamptz not null default now()
);

create table pos_order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references pos_orders(id) on delete cascade,
  menu_item_id  uuid not null references menu_items(id),
  product_name  text not null,
  quantity      integer not null,
  unit_price    numeric(12,2) not null,
  tax_rate      numeric(5,4) not null,
  total         numeric(12,2) not null
);

-- ─── 6. Caja ────────────────────────────────────────────────────────────────

create table cash_sessions (
  id                    uuid primary key default gen_random_uuid(),
  property_id           uuid not null references properties(id) on delete cascade,
  opened_by             uuid not null references app_users(id),
  base_amount           numeric(12,2) not null,
  status                text not null default 'abierta', -- 'abierta' | 'cerrada' | 'arqueo'
  declared_cash         numeric(12,2),
  theoretical_balance   numeric(12,2),
  discrepancy           numeric(12,2),
  opened_at             timestamptz not null default now(),
  closed_at             timestamptz
);

create table cash_transactions (
  id                uuid primary key default gen_random_uuid(),
  cash_session_id   uuid not null references cash_sessions(id) on delete cascade,
  type              text not null,  -- 'ingreso' | 'egreso'
  amount            numeric(12,2) not null,
  concept           text not null,
  method            text not null,  -- 'efectivo' | 'transferencia' | 'tarjeta'
  created_by        uuid not null references app_users(id),
  created_at        timestamptz not null default now()
);

-- ─── 7. Facturación electrónica (DIAN) ─────────────────────────────────────
-- Ver ADR-008: nunca se aplica una exención de IVA de forma automática.

create table invoices (
  id                    uuid primary key default gen_random_uuid(),
  property_id           uuid not null references properties(id) on delete cascade,
  source_type           text not null,  -- 'reservation' | 'pos_order'
  source_id             uuid not null,
  amount                numeric(12,2) not null,
  tax_amount            numeric(12,2) not null,
  vat_signal_applied    boolean not null default false,
  vat_signal_reason     text,
  electronic_provider   text,
  dian_status           text not null default 'pending', -- 'pending' | 'accepted' | 'rejected'
  dian_cufe             text,
  created_at            timestamptz not null default now()
);

-- ─── 8. Housekeeping, mantenimiento y tickets ──────────────────────────────

create table room_cleaning_states (
  room_id       uuid primary key references rooms(id) on delete cascade,
  status        text not null default 'dirty', -- 'clean'|'dirty'|'in_progress'|'inspecting'|'blocked'
  assigned_to   uuid references app_users(id),
  notes         text,
  last_updated  timestamptz not null default now()
);

create table tickets (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  property_id   uuid not null references properties(id) on delete cascade,
  created_by    uuid not null references app_users(id),
  title         text not null,
  description   text not null,
  priority      text not null,  -- 'low' | 'medium' | 'high' | 'critical'
  status        text not null default 'open', -- 'open'|'in_progress'|'resolved'|'closed'
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── 9. SaaS / suscripciones ────────────────────────────────────────────────

create table subscriptions (
  id                        uuid primary key default gen_random_uuid(),
  tenant_id                 uuid not null references tenants(id) on delete cascade,
  plan                      text not null,
  price_monthly             numeric(12,2) not null,
  status                    text not null default 'active', -- 'active'|'past_due'|'canceled'
  payment_status            text not null,
  billing_cycle             text not null,
  current_period_start      date not null,
  current_period_end        date not null,
  max_rooms                 integer not null,
  max_branches              integer not null,
  custom_discount_name      text,
  custom_discount_percent   numeric(5,4)
);

-- ─── 10. Auditoría ───────────────────────────────────────────────────────────

create table audit_log (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid references tenants(id),
  property_id   uuid references properties(id),
  actor_id      uuid references app_users(id),
  action        text not null,
  entity_type   text not null,
  entity_id     uuid not null,
  before_value  jsonb,
  after_value   jsonb,
  created_at    timestamptz not null default now()
);

-- ─── 11. Índices (ver database-schema.md §13 para el razonamiento) ─────────

create index idx_reservations_room_dates on reservations (room_id, check_in, check_out);
create index idx_reservations_property_status on reservations (property_id, status);
create index idx_sire_reports_property_status on sire_reports (property_id, status);
create index idx_audit_log_entity on audit_log (entity_type, entity_id);
create index idx_app_users_tenant on app_users (tenant_id);
create index idx_app_users_property on app_users (property_id);

-- ─── 12. Row Level Security ─────────────────────────────────────────────────
-- AUD-005: hoy el aislamiento por tenant es solo una convención del cliente.
-- Esto lo mueve a la base de datos, donde no se puede evadir cambiando un id
-- en la petición.
--
-- REQUIERE, antes de que esto sea real: configurar un Custom Access Token
-- Hook en Supabase Auth que agregue `tenant_id` y `role` como claims del JWT
-- a partir de app_users — esto NO viene de fábrica, hay que configurarlo.
-- https://supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook

create or replace function current_tenant_id() returns uuid as $$
  select nullif(auth.jwt() ->> 'tenant_id', '')::uuid
$$ language sql stable;

create or replace function current_app_role() returns text as $$
  select auth.jwt() ->> 'role'
$$ language sql stable;

alter table tenants enable row level security;
alter table properties enable row level security;
alter table app_users enable row level security;
alter table rooms enable row level security;
alter table room_rates enable row level security;
alter table guests enable row level security;
alter table reservations enable row level security;
alter table reservation_companions enable row level security;
alter table reservation_vehicles enable row level security;
alter table check_ins enable row level security;
alter table document_templates enable row level security;
alter table sire_reports enable row level security;
alter table menu_items enable row level security;
alter table pos_orders enable row level security;
alter table pos_order_items enable row level security;
alter table cash_sessions enable row level security;
alter table cash_transactions enable row level security;
alter table invoices enable row level security;
alter table room_cleaning_states enable row level security;
alter table tickets enable row level security;
alter table subscriptions enable row level security;
alter table audit_log enable row level security;

-- super_admin ve todo. Todos los demás roles quedan atados a su propio tenant.
create policy super_admin_all_tenants on tenants
  for all using (current_app_role() = 'super_admin');
create policy tenant_isolation_tenants on tenants
  for all using (id = current_tenant_id());

create policy super_admin_all_properties on properties
  for all using (current_app_role() = 'super_admin');
create policy tenant_isolation_properties on properties
  for all using (tenant_id = current_tenant_id());

create policy super_admin_all_app_users on app_users
  for all using (current_app_role() = 'super_admin');
create policy tenant_isolation_app_users on app_users
  for all using (tenant_id = current_tenant_id());

-- Patrón repetido para toda tabla con property_id directo: se resuelve el
-- tenant a través de properties, nunca confiando en un tenant_id que mande
-- el cliente en la fila misma.
create policy tenant_isolation_rooms on rooms
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_room_rates on room_rates
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_reservations on reservations
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_check_ins on check_ins
  for all using (reservation_id in (
    select r.id from reservations r
    join properties p on p.id = r.property_id
    where p.tenant_id = current_tenant_id()
  ));
create policy tenant_isolation_document_templates on document_templates
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_sire_reports on sire_reports
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_menu_items on menu_items
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_pos_orders on pos_orders
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_cash_sessions on cash_sessions
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
create policy tenant_isolation_invoices on invoices
  for all using (property_id in (select id from properties where tenant_id = current_tenant_id()));
-- tickets, subscriptions y audit_log tienen además bypass de super_admin:
-- la matriz ROLE_PERMISSIONS (src/lib/types/auth.ts, probada en Fase 2) le da
-- a super_admin los módulos sa_tickets, sa_subscriptions y sa_audit, que
-- cruzan todos los tenants — a diferencia de reservations/pos_orders/etc,
-- donde super_admin no tiene ningún módulo operativo (ver architecture/overview.md).
create policy super_admin_all_tickets on tickets
  for all using (current_app_role() = 'super_admin');
create policy tenant_isolation_tickets on tickets
  for all using (tenant_id = current_tenant_id());

create policy super_admin_all_subscriptions on subscriptions
  for all using (current_app_role() = 'super_admin');
create policy tenant_isolation_subscriptions on subscriptions
  for all using (tenant_id = current_tenant_id());

create policy super_admin_all_audit_log on audit_log
  for all using (current_app_role() = 'super_admin');
create policy tenant_isolation_audit_log on audit_log
  for all using (tenant_id = current_tenant_id());

-- guests: aislado directamente por tenant_id (no depende de properties).
create policy tenant_isolation_guests on guests
  for all using (tenant_id = current_tenant_id());

-- Tablas hijas de reservations/pos_orders/cash_sessions: aisladas vía su padre.
create policy tenant_isolation_reservation_companions on reservation_companions
  for all using (reservation_id in (
    select r.id from reservations r join properties p on p.id = r.property_id
    where p.tenant_id = current_tenant_id()
  ));
create policy tenant_isolation_reservation_vehicles on reservation_vehicles
  for all using (reservation_id in (
    select r.id from reservations r join properties p on p.id = r.property_id
    where p.tenant_id = current_tenant_id()
  ));
create policy tenant_isolation_pos_order_items on pos_order_items
  for all using (order_id in (
    select o.id from pos_orders o join properties p on p.id = o.property_id
    where p.tenant_id = current_tenant_id()
  ));
create policy tenant_isolation_cash_transactions on cash_transactions
  for all using (cash_session_id in (
    select c.id from cash_sessions c join properties p on p.id = c.property_id
    where p.tenant_id = current_tenant_id()
  ));
create policy tenant_isolation_room_cleaning_states on room_cleaning_states
  for all using (room_id in (
    select rm.id from rooms rm join properties p on p.id = rm.property_id
    where p.tenant_id = current_tenant_id()
  ));

-- Grants a nivel de tabla: RLS restringe FILAS, pero sin estos grants el rol
-- `authenticated` no puede ni intentar la operación.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
