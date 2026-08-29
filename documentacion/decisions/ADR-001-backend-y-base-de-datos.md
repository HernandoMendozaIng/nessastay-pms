# ADR-001 — Backend y base de datos

**Estado:** Propuesta (pendiente de que Hernando y Juanj020 la confirmen — es una decisión de negocio además de técnica, y la tienen que tomar los dos)
**Fecha:** 2026-08-29

## Contexto

El repositorio no tiene backend ni base de datos hoy. No es una migración desde Firebase — es la primera vez que se elige. El sistema es un PMS multi-tenant: varios hoteles, cada uno con sus habitaciones, reservas, huéspedes, tarifas, pagos y usuarios, y ningún hotel puede ver los datos de otro bajo ninguna circunstancia.

El equipo son dos personas, ambas con más experiencia en frontend que en backend. El producto se va a vender a hoteles pequeños y medianos en Colombia, así que el costo operativo por hotel importa desde el primer cliente, no solo "a escala".

## Opciones consideradas

### Opción A — Firebase (Firestore + Auth + Functions)
- **A favor:** Auth gestionado, hosting fácil, SDK maduro, curva de entrada baja para un frontend en React.
- **En contra:** Firestore es una base de datos de documentos. Un PMS es fundamentalmente relacional — una reserva referencia una habitación, un huésped, una o más tarifas, y termina generando cargos y pagos que tienen que cuadrar entre sí. Consultas como "¿qué habitaciones están libres entre estas dos fechas, considerando reservas que se solapan?" o reportes financieros que agregan sobre varias entidades relacionadas son incómodas y caras en Firestore (se pagan por lectura de documento, y estos reportes leen muchos documentos). Las transacciones multi-documento existen pero son más limitadas que una transacción SQL. Firestore Security Rules pueden implementar aislamiento por tenant, pero es un lenguaje de reglas propio, más difícil de testear y de razonar que RLS de SQL con queries normales.

### Opción B — Supabase (Postgres administrado + Auth + Storage + Row Level Security)
- **A favor:** Es Postgres real — relaciones, transacciones, joins, integridad referencial con foreign keys, todo lo que un PMS necesita de forma nativa. Row Level Security permite implementar el aislamiento multi-tenant como una política declarada una sola vez en la base de datos, no repetida en cada endpoint (defensa en profundidad real). Incluye Auth y Storage gestionados, así que no hay que operar esas piezas por separado. Tiene un tier gratuito razonable para arrancar con los primeros hoteles piloto, y el costo escala de forma predecible. La curva de entrada es similar a Firebase para el equipo (SDK de cliente, dashboard, migraciones asistidas).
- **En contra:** Menos "todo incluido" que Firebase para cosas como notificaciones push o hosting estático (pero el frontend ya se puede desplegar en Vercel/Netlify sin depender de esto). Cierto vendor lock-in con las extensiones propias de Supabase, aunque al ser Postgres estándar por debajo, migrar a un Postgres autoadministrado más adelante es viable si hiciera falta.

### Opción C — API propia (Node/Express o Fastify + Prisma + Postgres autoadministrado)
- **A favor:** Cero vendor lock-in, control total sobre cada endpoint, mismo lenguaje (TypeScript) en todo el stack.
- **En contra:** Dos personas tendrían que operar y asegurar la base de datos, la autenticación, las migraciones, los backups y el hosting desde cero. Es exactamente el tipo de complejidad operativa que el encargo original pide evitar ("no conviertas esto en una arquitectura absurda para un equipo junior"). Es el camino correcto el día que el producto tenga tracción suficiente para justificar el esfuerzo de mantenerlo — no para el primer backend de la vida del producto.

## Decisión

**Supabase**, con Postgres + Row Level Security para el aislamiento multi-tenant.

Razón principal: el dominio (PMS) es relacional por naturaleza, y RLS resuelve el requisito más crítico de todo este proyecto — que un hotel jamás vea datos de otro — como una garantía de la base de datos, no como una promesa de que cada endpoint se acuerde de filtrar bien. Eso es exactamente el tipo de control que un equipo junior necesita: uno que no se puede olvidar de aplicar, porque vive en la capa de datos y no en cada línea de código de negocio. Firebase resolvería la parte de autenticación igual de bien, pero cambiaría constantemente de terreno para todo lo relacional (reportes, disponibilidad, contabilidad), que es la mayor parte de lo que hace un PMS.

## Consecuencias

- La capa de servicios ya existente (`src/services/**`) es el punto de reemplazo natural: cada `MOCK_*` se convierte en una llamada al cliente de Supabase o a una función RPC de Postgres, sin que las páginas cambien.
- Hay que diseñar el esquema de base de datos con `tenant_id` en cada tabla que lo necesite y escribir las políticas de RLS desde el primer día — no como algo que se añade después, porque añadir aislamiento por tenant a datos que ya existen sin RLS es mucho más riesgoso que diseñarlo desde el principio.
- La autenticación deja de vivir en `auth.service.ts` con SHA-256 en el cliente (ver AUD-004 en la auditoría) y pasa a Supabase Auth, que maneja el hashing de contraseñas del lado del servidor con un algoritmo apropiado.
- Documentos de huéspedes, archivos subidos (ver más adelante requisitos de uploads) van a Supabase Storage, con URLs firmadas y con las mismas políticas de acceso por tenant.
- Esta decisión no es irreversible: al ser Postgres estándar, si el producto crece lo suficiente como para justificar operar la infraestructura propia, la migración es de proveedor, no de modelo de datos ni de lenguaje de consultas.

## Alternativas descartadas y por qué

- Firebase/Firestore: modelo de datos no relacional, mal ajuste para reportes financieros y disponibilidad de habitaciones.
- API propia desde el día uno: complejidad operativa que el equipo no necesita todavía; se reevalúa si el producto alcanza una escala que lo justifique.

## Pendiente antes de ejecutar esta decisión

Esto es una recomendación técnica, no una implementación. Antes de empezar a construir sobre Supabase, Hernando y Juanj020 deben confirmar que están de acuerdo — en particular porque implica una dependencia de un proveedor externo con costos recurrentes, y esa es una decisión de negocio, no solo técnica.
