# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

### Sitio público

- Mujeres de Granada (Meta) y alrededores que buscan recuperar la salud de su cabello. Llegan desde redes o Google, casi siempre en móvil.

### Panel de administración

- Dueña / administradora de Leonice Spa: configura catálogo, precios, capacidad y promociones con cuidado, principalmente desde computador.
- Recepción: consulta y gestiona reservas, clientes y servicios durante la atención, desde móvil o tablet.
- Ambos usos tienen el mismo peso (confirmado por el usuario el 2026-10-09).

## Product Purpose

- Sitio público: que la visitante agende una cita y conozca y compre productos. Las dos acciones pesan igual (confirmado por el usuario el 2026-11-29). Hoy el canal de agendamiento que la ficha de la página pública da por bueno es WhatsApp, con el asistente que reserva.
- Panel de administración: reservas con depósito, calendario operativo, CRM de clientes y catálogo de servicios. Las clientas reservan por WhatsApp (bot Conduit) y por web; el panel es donde el equipo confirma, reagenda, cancela y mantiene el catálogo que alimenta la disponibilidad y los precios que ve el bot.

## Positioning

Spa capilar y de bienestar en Granada, Meta, con diagnóstico y perfil capilar por clienta, precios variables según largo y color de cabello, combos de varias categorías el mismo día y depósitos con vencimiento en horas operativas.

## Operating Context

- Dirección: Carrera 9 # 13A - 17, Granada, Meta (`src/features/landing/lib/site-config.ts`).
- Zona horaria America/Bogota; montos en miles de COP en la API (35 = $35.000).
- Categorías actuales: Spa Capilar y Spa Coreano.
- La capacidad se controla por pools por categoría (citas simultáneas).
- Un servicio desactivado deja de ofrecerse para nuevas reservas; no existe borrado.

## Capabilities and Constraints

- Backend NestJS + Prisma; frontend Next 16 + React Query + base-ui. Despliegue en Cloudflare Workers.
- Todas las mutaciones viajan con Idempotency-Key.
- Arquitectura del frontend: container → view → componentes hoja, hooks de acciones con toasts (`runAdminAction`).
- Sin decidir: cómo se compra un producto desde el sitio público.

## Brand Commitments

- Nombre: Leonice Arenas Spa Capilar (Leonice Spa). Logo en `public/leonice-logo-w.png` y `public/leonice-logo-b.png`.
- Mundo visual incumbente documentado en `DESIGN.md`; tokens en `src/globals.css`.
- Copy en español de Colombia.

## Evidence on Hand

- Catálogo real en base de datos (categorías, servicios, pools).
- Fotos del spa y videos propios (confirmado por el usuario el 2026-11-29). Sin inventariar: no se sabe cuáles ya están subidos ni sus rutas.
- No hay fotos de antes y después ni opiniones reales disponibles (2026-11-29); no se deben inventar.
- Los testimonios y las cifras de `src/features/landing/content/landing-content.ts` están marcados como muestra (`sample: true`) y no están verificados. No son evidencia.

## Product Principles

1. El catálogo es la fuente de verdad del bot y del calendario: cada cambio debe ser explícito y confirmado.
2. Nada se borra: se activa o desactiva para conservar el historial de reservas.
3. Mismo lenguaje en todas las pantallas del panel: lo aprendido en Dashboard, Calendario y CRM sirve aquí.
4. El sitio público solo afirma lo que se puede demostrar: sin cifras, testimonios ni resultados inventados.
