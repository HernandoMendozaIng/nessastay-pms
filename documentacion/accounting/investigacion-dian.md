# Investigación — DIAN, facturación electrónica e IVA hotelero

**Fecha:** 29 de agosto de 2026
**Método:** búsqueda web + fuentes oficiales de la DIAN (micrositios.dian.gov.co) y firmas de consultoría tributaria colombiana citando conceptos DIAN numerados. Igual que en la investigación de SIRE: donde no pude verificar algo con una fuente sólida, lo digo en vez de inventarlo.

**Aclaración obligatoria antes de leer esto:** no soy contador ni abogado tributario, y ni Hernando ni su socio lo son tampoco. Este documento es investigación técnica para decidir *arquitectura de software*, no una opinión tributaria. Cualquier decisión real de facturación de un hotel cliente debe confirmarla su propio contador.

---

## 1. La obligación: facturación electrónica

La facturación electrónica es obligatoria en Colombia para todo responsable de IVA y para responsables del Impuesto Nacional al Consumo (INC) — esto último importa directamente para NessaStay porque el módulo de restaurante/POS ya modela ventas de comida y bebida. Un hotel, al prestar un servicio de alojamiento gravado, cae dentro de esta obligación. La sanción por no facturar es del 1% del valor de las operaciones no facturadas, sin superar 950 UVT.

## 2. Cómo se cumple — tres caminos, y la distinción que más importa para NessaStay

La normativa permite cumplir de tres formas: software propio/adquirido, el servicio gratuito de la DIAN, o un **Proveedor Tecnológico** acreditado.

La distinción clave que encontré, y que es la más relevante para decidir cómo construir esto:

- **Facturador Electrónico**: la persona natural o jurídica que tiene la obligación legal de facturar — en nuestro caso, **cada hotel cliente de NessaStay**, no NessaStay.
- **Proveedor Tecnológico**: una persona jurídica **acreditada formalmente por la DIAN** para ofrecerle a terceros la infraestructura de facturación electrónica.

Convertirse en Proveedor Tecnológico no es un simple "activar una función" — implica, según la Resolución 0042 de 2020 y la Resolución 00165 de 2023: estar constituido como sociedad en Colombia (o sucursal de una extranjera), tener registrada en el objeto social la actividad específica de facturación electrónica, pasar por un proceso formal de habilitación que incluye una **visita de verificación de la DIAN**, y superar un ambiente de pruebas técnico. Es un trámite corporativo serio, no una integración de fin de semana.

## 3. Recomendación de arquitectura

**NessaStay no debería intentar convertirse en Proveedor Tecnológico.** La ruta que usan en la práctica la mayoría de software ERP/PMS/POS colombianos (confirmado por los resultados de búsqueda sobre integración de APIs de facturación electrónica en sistemas de gestión) es integrarse **vía API con un Proveedor Tecnológico ya acreditado** — ya existen decenas listados en el catálogo público de la DIAN. NessaStay se conectaría a uno (o dejaría que cada hotel use el que ya tenga) en vez de asumir la carga regulatoria de ser uno.

Esto es una recomendación de arquitectura con dos variantes de negocio que Hernando y su socio deben decidir, no algo que yo pueda decidir por ustedes:
- **Variante A** — cada hotel cliente ya tiene (o contrata) su propio Proveedor Tecnológico, y NessaStay solo le envía los datos de la venta a la API de ese proveedor usando las credenciales del hotel (mismo patrón que SIRE: credenciales del hotel, no de NessaStay).
- **Variante B** — NessaStay negocia un acuerdo comercial con un solo Proveedor Tecnológico y lo ofrece integrado a todos sus clientes bajo un plan (esto es un acuerdo comercial y de precios, no una decisión técnica que se tome en este documento).

No investigué a fondo qué Proveedor Tecnológico específico convendría (Siigo, Alegra, Factus, Gosocket y otros aparecieron en la búsqueda como jugadores conocidos) — comparar precios por factura, calidad de API y soporte es un ejercicio aparte, útil cuando se llegue a Fase 4 del roadmap.

## 4. El servicio gratuito de la DIAN

Existe un kit 100% gratuito de la DIAN para facturar electrónicamente sin pagarle a nadie. Requiere que el propio hotel (como facturador electrónico) se registre en el portal de habilitación de la DIAN, pase un set de pruebas (2 facturas, 1 nota crédito, 1 nota débito) y solicite su rango de numeración autorizado en el sistema MUISCA. Es una opción real para un hotel muy pequeño que no quiera pagar un Proveedor Tecnológico, pero es un trámite que hace el hotel directamente con la DIAN — no algo que NessaStay pueda automatizar por él.

## 5. IVA y alojamiento — esto es más delicado de lo que parece, y está cambiando ahora mismo

Este es el hallazgo más importante de esta investigación, y el que más cuidado necesita:

**Hoy (agosto de 2026) existe una exención de IVA para servicios turísticos prestados a no residentes** (incluyendo alojamiento), cuando el prestador está registrado en el **Registro Nacional de Turismo (RNT)** y el servicio se vende como parte de los paquetes/condiciones que cubre esa exención — con derecho a devolución bimestral del IVA para el prestador. Esto significa que, en teoría, un huésped extranjero no residente podría no pagar el 19% de IVA estándar sobre su alojamiento, mientras que un huésped colombiano residente sí lo paga.

**Pero hay una reforma tributaria en curso, en discusión en el Congreso en julio de 2026 según la prensa**, que propone **eliminar esta exención** para turistas extranjeros y llevarlos al IVA estándar del 19%, como parte de la estrategia fiscal del gobierno. No sé si esa reforma se aprobó, está en trámite, o se hundió — la fecha de esta investigación (29 de agosto de 2026) es muy cercana a esas noticias de julio, y no hay manera responsable de darle una respuesta definitiva sin confirmar el estado legislativo actual en el momento en que esto se lea.

**Consecuencia para el diseño del producto:** el sistema no debe tener un `19%` o un `0%` de IVA para alojamiento hardcodeado como si fuera un hecho fijo. Debe:
1. Capturar si el huésped es un extranjero no residente (dato que, convenientemente, ya hace falta para SIRE — ver `documentacion/sire/investigacion-sire.md`, misma fuente de verdad).
2. Señalar cuándo *podría* aplicar la exención, sin aplicarla automáticamente sobre el cobro real — se lo debe confirmar el hotel/su contador, porque también depende de que el hotel esté registrado en RNT y de cómo se estructura la venta (paquete turístico vs. tarifa simple por noche, algo que este documento no puede resolver por sí solo).
3. Quedar fácil de actualizar el día que se sepa el resultado de la reforma, sin tener que rediseñar nada — por eso la implementación (ver `decisions/ADR-008-facturacion-electronica-dian.md`) es una función que devuelve una señal para revisión humana, no un descuento silencioso.

## 6. IVA vs. INC en el módulo de restaurante — lo que ya existe en el código parece razonable

`src/services/pos.service.ts` ya tenía, antes de esta sesión, ítems de comida al 8% y de bar/alcohol al 19%. Investigué si eso tiene sentido: en Colombia, los restaurantes suelen estar sujetos al **Impuesto Nacional al Consumo (INC)** de forma simplificada en vez de IVA — y quedan **excluidos** de ese tratamiento (volviendo a IVA estándar) cuando el establecimiento funciona bajo franquicia o cuando la venta es de bebidas alcohólicas en establecimientos tipo bar. La distinción 8%/19% que ya existía en los datos mock **se aproxima razonablemente** a esa realidad (comida bajo un tratamiento reducido tipo INC, bar/licor bajo IVA estándar), aunque las reglas exactas (umbrales de ingresos, si aplica franquicia, tratamiento de bebidas no alcohólicas del bar) son más finas de lo que dos tasas fijas pueden capturar del todo. No cambié esos valores — están razonablemente bien encaminados — pero lo dejo anotado como algo que un contador debe confirmar antes de que un hotel real facture con este sistema.

---

## Fuentes

- [Facturación gratuita DIAN](https://micrositios.dian.gov.co/sistema-de-facturacion-electronica/facturacion-gratuita-dian/)
- [Proveedores Tecnológicos — DIAN](https://micrositios.dian.gov.co/sistema-de-facturacion-electronica/proveedores-tecnologicos/)
- [Preguntas y Respuestas de Proveedores Tecnológicos — DIAN](https://micrositios.dian.gov.co/sistema-de-facturacion-electronica/preguntas-y-respuestas-de-proveedores-tecnologicos/)
- [PASO A PASO — Proceso de habilitación como proveedor tecnológico — DIAN (PDF)](https://www.dian.gov.co/impuestos/factura-electronica/Documents/Proceso-de-habilitacion-como-proveedor-tecnologico.pdf)
- [Identifica la diferencia entre un Facturador Electrónico y Proveedor Tecnológico — moneyBox](https://www.moneybox.com.co/identifica-la-diferencia-entre-un-facturador-electronica-y-proveedor-tecnologica-ante-la-dian/)
- [¿Qué requisitos deben cumplir los softwares propios y adquiridos? — Concepto DIAN No. 13246 de 2025 (vía G&D Consulting)](https://www.gydconsulting.com/requisitos-software-facturacion-electronica-dian/)
- [Los turistas extranjeros en Colombia tendrían que pagar IVA — Infobae, 22 jul 2026](https://www.infobae.com/colombia/2026/07/22/los-turistas-extranjeros-en-colombia-tendrian-que-pagar-iva-en-caso-de-que-el-congreso-apruebe-propuesta-del-gobierno-petro/)
- [Reforma tributaria eliminaría exención de IVA a servicios turísticos para extranjeros — Yahoo Noticias](https://es-us.noticias.yahoo.com/reforma-tributaria-eliminar%C3%ADa-exenci%C3%B3n-iva-203000313.html)
- [Exención de IVA para turistas extranjeros — Concepto DIAN No. 3522 de 2025 (vía G&D Consulting)](https://www.gydconsulting.com/exencion-de-iva-para-turistas-extranjeros-concepto-dian-no-3522-de-2025/)
- [Exención transitoria de IVA en servicios de Hotelería y Turismo — Atrápalo (Centro de Ayuda)](https://soporte.atrapalo.com.co/support/solutions/articles/8000085854-exenci%C3%B3n-transitoria-de-iva-en-servicios-de-hoteler%C3%ADa-y-tur%C3%ADsmo)
