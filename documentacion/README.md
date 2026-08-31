# Documentación de NessaStay PMS

Soy Hernando, uno de los dos desarrolladores del proyecto (el otro es mi socio, Juanj020). Llevo alrededor de año y medio programando profesionalmente. Esta carpeta es donde vamos a llevar la documentación seria del producto — no porque seamos una empresa grande, sino porque si queremos vender esto a hoteles de verdad, necesitamos procesos de verdad: saber qué decidimos, por qué, qué falta, y qué tan seguro es lo que estamos construyendo.

No es documentación aspiracional. Cada documento aquí está basado en el código tal como está hoy, no en cómo nos gustaría que estuviera.

## Cómo está organizada

- **`/documentacion/audit`** — Auditorías del estado del proyecto, con fecha. La primera (`AUDITORIA.md`, ahora en esta carpeta) la hizo Juanj020 en junio 2026 — la dejo con su autoría original, es su trabajo, no lo reescribo como si fuera mío. La segunda (`audit/2026-08-29-fase0-descubrimiento.md`) es la continuación, hecha en agosto, después de que ya se corrigieron varias cosas de la primera.
- **`/documentacion/architecture`** — Cómo está armado el sistema hoy y hacia dónde lo estamos llevando.
- **`/documentacion/decisions`** — ADRs (Architecture Decision Records). Decisiones técnicas importantes, con el contexto, las opciones que consideramos, y por qué elegimos lo que elegimos.
- **`/documentacion/sire`** — Investigación sobre SIRE (Migración Colombia) y cómo se diseñó la integración.
- **`/documentacion/accounting`** — Investigación sobre DIAN, facturación electrónica e IVA aplicable a hoteles.
- **`/documentacion/roadmap.md`** — El plan de trabajo dividido en fases, ajustado a la realidad del proyecto (que hoy es 100% frontend, sin backend).
- **`/documentacion/architecture/coding-standards.md`** — Estándar de nomenclatura y estructura de código, basado en las convenciones que ya predominan en el proyecto, no inventado desde cero.
- **`/documentacion/PARA-JUANJ020.md`** — Lo que quedó pendiente de esta sesión y le toca decidir o revisar a él específicamente (no algo que yo debía resolver por él).

## Punto de partida importante

Antes de leer cualquier otra cosa: **este proyecto no usa Firebase, ni Supabase, ni ninguna base de datos todavía.** Es un prototipo frontend (React + Vite + TypeScript) con una capa de servicios que hoy devuelve datos mock, pensada para que el día que exista un backend real, el reemplazo sea mecánico. Cualquier documento que hable de "Firestore Rules" o similar sin que exista ese código en el repo está describiendo un plan, no el presente. Ver `architecture/overview.md`.

## Estado de esta documentación

Esto arrancó el 29 de agosto de 2026. La investigación de SIRE (Migración Colombia) y de DIAN/IVA hotelero ya se hizo con fuentes oficiales y se documentó en `/documentacion/sire` y `/documentacion/accounting` — incluyendo, honestamente, lo que no se pudo verificar del todo (el contrato técnico exacto de la API de SIRE, y el desenlace de una reforma tributaria en curso sobre IVA a turistas). Sigue habiendo huecos grandes por completar: el esquema de base de datos completo, el resto de ADRs, y la documentación empresarial más formal (SRS, threat model, manual de usuario). Eso queda listado en el roadmap.
