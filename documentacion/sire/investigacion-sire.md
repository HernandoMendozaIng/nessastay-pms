# Investigación — SIRE (Migración Colombia)

**Fecha:** 29 de agosto de 2026
**Método:** búsqueda web + lectura de fuentes oficiales (Migración Colombia, Cancillería/Normograma) y de la documentación pública de tres PMS que ya operan en Colombia (LobbyPMS, Kunas, Pxsol), para triangular cómo funciona la integración en la práctica y no depender de una sola fuente.

Este documento es investigación, no una promesa de que todo esté verificado al 100%. Donde no pude confirmar algo con una fuente oficial legible, lo digo explícitamente en vez de rellenar el hueco.

---

## 1. Qué es SIRE

SIRE (Sistema de Información y Registro de Extranjeros) es la plataforma de Migración Colombia donde toda persona natural o jurídica que tenga alguna relación con un extranjero en Colombia debe reportarla — vinculación laboral, alojamiento, atención médica de urgencia, entre otras. Para nuestro caso, lo relevante es el alojamiento: **todo establecimiento que hospede huéspedes extranjeros está obligado a reportarlos en SIRE**, sin importar si la reserva llegó por Booking, Airbnb, canal directo o cualquier otro medio.

## 2. Base legal

- **Decreto 834 de 2013** y **Decreto 1067 de 2015** — base normativa que crea y regula el SIRE.
- El reporte por SIRE es obligatorio desde el **1 de mayo de 2015**; desde esa fecha, comunicaciones escritas dirigidas a la autoridad migratoria dejaron de ser un medio válido de reporte.
- **Resolución 1238 de 2018** — régimen sancionatorio por incumplimiento.

No revisé el texto completo de estos decretos/resolución, solo su existencia y propósito citados por fuentes secundarias coincidentes. Si en algún momento esto se vuelve una decisión legal de peso (por ejemplo, definir el texto exacto de un aviso de privacidad o el procedimiento sancionatorio), se debe leer el texto oficial completo, no solo esta síntesis.

## 3. Quién está obligado y cuándo

- Hoteles, hostales, posadas, fincas y alojamientos turísticos en general — cualquier persona natural o jurídica que hospede extranjeros.
- El reporte debe hacerse **el mismo día en que el extranjero ingresa** (algunas fuentes lo describen como plazo de 24 horas). Trato ambas cifras como equivalentes en la práctica: reportar el mismo día del check-in es el estándar seguro.
- Debe reportarse tanto la entrada como la salida.

## 4. Consecuencias de no reportar

Multas de Migración Colombia, visitas de inspección, suspensión temporal o permanente del establecimiento, y problemas para obtener o renovar el **Registro Nacional de Turismo (RNT)**. El RNT importa además por otra razón: aparece también en el contexto de la exención de IVA a turistas extranjeros (ver `documentacion/accounting/investigacion-dian.md`) — un mismo registro (RNT) conecta ambas obligaciones.

## 5. Cómo se reporta — dos mecanismos reales, confirmados en 3 PMS distintos

Encontré un documento oficial en el propio dominio de Migración Colombia (`apps.migracioncolombia.gov.co/sgdorfeo/formularioWebM/informacion_API.pdf`) titulado "información API", lo que confirma que **existe algún tipo de mecanismo de reporte vía API** documentado oficialmente. No pude extraer su contenido técnico (es un PDF basado en imágenes, no en texto seleccionable) — así que no puedo describir aquí el endpoint, el formato exacto del payload, ni el mecanismo de autenticación con certeza. Esto queda como **pendiente de verificación directa** (revisar el PDF manualmente, o contactar a Migración Colombia).

Lo que sí pude confirmar, triangulando la documentación de soporte de tres PMS que operan en Colombia hoy (LobbyPMS, Kunas, Pxsol):

### Mecanismo 1 — Archivo plano (siempre disponible, es el mínimo viable)
1. El hotel genera un archivo de texto plano (`.txt`, no Excel) con los datos de los huéspedes extranjeros.
2. Lo sube manualmente en el portal de SIRE (`sire.migracioncolombia.gov.co`), opción "Cargar archivo".
3. Formato de 12 campos confirmado por la documentación de Pxsol: código SIRE del hotel, código de ciudad, tipo de documento, número de identificación, código de nacionalidad, apellidos, nombres, tipo de movimiento (entrada/salida), fecha de movimiento, código de lugar de origen, código de lugar de destino, fecha de nacimiento.

### Mecanismo 2 — Envío semi-automático desde el PMS (lo que ofrecen LobbyPMS y Kunas)
1. El hotel obtiene **sus propias credenciales SIRE** — Migración Colombia le asigna a cada establecimiento un **usuario SIRE** (login personal) y/o un **código SIRE** (identificador del establecimiento). Esto es información que pertenece al hotel, no al proveedor del PMS.
2. El hotel introduce esas credenciales en la configuración del PMS.
3. Cuando el recepcionista marca el estado de una reserva como "check-in" o "check-out" (una acción humana real, no algo automático de fondo), el PMS dispara el envío del reporte usando las credenciales del hotel.
4. Kunas es explícito en que **el envío no es automático en tiempo real** — depende de que alguien actualice el estado de la reserva en el sistema. Es decir: la automatización está atada a una acción humana que de todos modos ya ocurre (el check-in), no a un proceso invisible corriendo solo.
5. Solo los huéspedes con **tipo de documento "pasaporte"** activan el reporte — tiene sentido, porque SIRE es para extranjeros, no para nacionales con cédula.

Este segundo mecanismo es exactamente el patrón que tiene sentido para NessaStay: cada hotel (tenant) tiene sus propias credenciales SIRE, nunca las de NessaStay como empresa, y el envío se dispara desde una acción real de check-in/check-out que el recepcionista ya está haciendo — coincide con el principio de UX del encargo original (automatizar sin quitarle al usuario la sensación de que él hizo la acción).

## 6. Datos que hoy sí tenemos vs. los que faltan

Revisé `src/pages/CheckIn.tsx` (ya existente, sin tocar en esta sesión) antes de diseñar nada: el formulario de check-in **ya captura** nombre, apellido, tipo de documento (incluye "passport"), número de documento, país, fecha de nacimiento — y ya tiene un paso específico llamado `sireData` (tipo de visa, número de pasaporte, fecha de entrada) sin ningún servicio detrás todavía. Es una buena señal: alguien en el equipo ya anticipó esta necesidad en la UI.

Lo que falta y no existe hoy en ningún lugar del código:
- **Código de nacionalidad** — SIRE usa un catálogo propio de códigos, no el nombre del país en español. No encontré ese catálogo en una fuente verificable durante esta investigación; queda pendiente conseguirlo del propio portal SIRE o de Migración Colombia directamente.
- **Códigos de ciudad de origen/destino** — mismo caso, catálogo pendiente de verificar.
- **Código SIRE del establecimiento** — es una credencial que cada hotel obtiene directamente de Migración Colombia al registrarse; NessaStay no la genera ni la posee.

## 7. Lo que NO voy a hacer y por qué

No voy a construir una integración que llame de verdad a un endpoint de Migración Colombia. Razones concretas, no genéricas:
1. No hay backend — cualquier credencial SIRE que se capturara hoy tendría que vivir en el navegador, y el encargo original prohíbe explícitamente guardar esas credenciales así.
2. No pude verificar el contrato técnico real de la API oficial (el PDF no fue legible). Simular una llamada a un endpoint que no he confirmado sería inventar, no implementar.
3. Aun si el mecanismo fuera solo el archivo plano (que sí está bien confirmado), automatizar su *envío* al portal de SIRE implicaría automatización de interfaz sobre un sitio de gobierno — el encargo original pide explícitamente no hacer eso sin documentar antes riesgos, legalidad y estabilidad.

Lo que sí implementé, ver `decisions/ADR-007-integracion-sire.md` y el código en `src/services/sire.service.ts`: la capa de validación y preparación del reporte (qué datos hacen falta, quién los tiene, cuándo se dispara), siguiendo el mismo patrón `HOY: mock / MAÑANA: llamada real` que ya usa todo el resto del proyecto — para que cuando exista backend y se verifique el contrato real de la API, el reemplazo sea mecánico, no un rediseño.

---

## Fuentes

- [SIRE Registry - Migración Colombia (portal oficial)](https://portal.migracioncolombia.gov.co/en/attention-to-citizens/procedures-and-services/services-and-applications/sire-registry)
- [Información API — Migración Colombia (PDF oficial, contenido técnico no legible en esta pasada)](https://apps.migracioncolombia.gov.co/sgdorfeo/formularioWebM/informacion_API.pdf)
- [RESOLUCION 2357 de 2020 — Migración Colombia (Normograma Cancillería)](https://www.cancilleria.gov.co/sites/default/files/Normograma/docs/resolucion_uaemc_2357_2020.htm)
- [RESOLUCION 1238 de 2018 (SUIN-Juriscol)](https://www.suin-juriscol.gov.co/viewDocument.asp?id=30051747)
- [Guía para reportar información al sistema de migración - SIRE — LobbyPMS (Centro de Ayuda)](https://soporte.lobbypms.com/hc/es/articles/4406746860307-Gu%C3%ADa-para-reportar-informaci%C3%B3n-al-sistema-de-migraci%C3%B3n-SIRE-Colombia)
- [¿Cómo integrar y configurar el registro SIRE? — Kunas](https://faq.kunas.io/es/articles/11061823-como-integrar-y-configurar-el-registro-sire)
- [Informe SIRE - Migración Colombia — Pxsol](https://ayuda.pxsol.com/informes/informe_sire__migracion_colombia)
- [SIRE migración Colombia: cómo registrar huéspedes (guía 2026) — Stays](https://stays.net/blog/es/sire-migracion-colombia/)
- [Obligaciones migratorias: SIRE y RUTEC — Tannus & Asociados](https://tannus.co/en/obligaciones-migratorias-sire-y-rutec/)
