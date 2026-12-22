# Portada de Leonice: análisis y planteamiento de diseño

2026-12-21 · Alcance: `/` (`src/features/home`). Es un refinamiento: se conservan el concepto, las secciones y la marca. Todavía no se ha tocado código.

> ⚠️ DEGRADED: single-context. El análisis lo hizo un solo revisor (sin las dos evaluaciones aisladas que pide impeccable critique). Visto en `localhost:3000` a 1440×900 y 375×812, más el detector de impeccable (solo dio avisos menores de color, radio y tamaño fuera de DESIGN.md).

## 1. Qué representa hoy la página

La promesa es **"criterio clínico y alma de spa"**: primero te diagnosticamos y luego te cuidamos. Las dos acciones pesan igual: agendar por WhatsApp y comprar productos. Quien llega es, casi siempre, una mujer desde el celular.

## 2. Cómo está construida

| # | Sección | Archivo | Mundo visual | Movimiento | Alto en escritorio |
|---|---|---|---|---|---|
| 1 | Portada | `hero.tsx`, `room.css` | Mármol dorado con marco café; cilindros de luz | Carrusel 3D, lámpara del puntero | 900 px |
| 2 | Ritual | `ritual.tsx` | Crema plana; línea dorada | Recorrido fijo, velos | 4410 px |
| 3 | Productos | `products.tsx` | Tarjetas lino | Estante horizontal, envase que vuela | 3984 px |
| 4 | Procedimientos | `treatments.tsx` | Verde laca; hebra de cuentas | Giro de la hebra | 1349 px |
| 5 | Historias | `transformations.tsx` | Pared beige con luz | Abanico de tarjetas | 1138 px |
| 6 | Promesa | `promise.tsx` | Verde liso | Palabras que se encienden | 860 px |
| 7 | Visita | `visit.tsx` | Tapiz dorado de rosetones | Destellos, tarjeta que se funde | 1188 px |

Entre secciones hay degradados (`section-fade.tsx`) de hasta unos 414 px. Las entradas y salidas viven en `section-scenes.tsx`. La página mide 16 340 px en escritorio y 13 273 px en celular.

## 3. Por qué se siente plana (aunque tiene mucha animación)

No falta movimiento: falta **un hilo común**.

1. **Siete materiales distintos** (mármol, crema, lino, laca, beige, verde, rosetones) que no se hablan.
2. **Ritmo sin pulso.** Portada, ritual y productos son unos 9 000 px seguidos en claro; el clímax (procedimientos) llega tarde.
3. **Vacíos.** Las franjas de unión y el arranque del ritual dejan pantallas casi en blanco.
4. **Movimiento sin un solo acento.** Hay ocho curvas distintas en CSS, además de las de GSAP.
5. **Se afinó sección por sección** (unas 30 correcciones registradas en dos días), sin una regla de página.

### Lo que hoy resta lujo

| Prioridad | Problema |
|---|---|
| Alta | Historias muestra "Aquí va la foto del antes" y "Nombre del tratamiento" a las clientas. No hay fotos de antes y después. |
| Alta | En celular, la barra inferior fija se monta sobre botones y textos (por ejemplo "Agendar este") y compite con ellos. |
| Alta | Los cilindros sin video se ven como tubos café con un precio. |
| Media | Fotos de producto dispares (el cepillo tiene fondo recargado) y tarjetas con demasiado texto. |
| Media | La frase de la promesa arranca al 28 % de opacidad y casi no se lee. |
| Media | El mapa se ve lavado y el tapiz de la visita compite con la tarjeta. |

## 4. Planteamiento: «una sola luz, un solo hilo»

### 4.0 La columna vertebral (se hace primero)

- **Dos materiales y un acento.** *Piedra clara* (el mármol de la portada, rebajado a textura muy leve en crema y lino) y *laca verde* (la de procedimientos). El dorado solo es luz.
- **El hilo.** Un filo de luz de 1–2 px que ya existe en el marco de la portada, la línea del ritual, la curva de la hebra y la línea de historias. Se vuelve el elemento que cose la página. Es geométrico, no un cabello dibujado.
- **Uniones con gesto propio y la misma gramática:** la sección que llega trae su borde encendido.

| Unión | Gesto |
|---|---|
| Portada → Ritual | El marco del nicho se abre y su filo baja convertido en la línea del ritual. |
| Ritual → Productos | El envase que ya vuela; la línea queda como repisa de luz bajo él. |
| Productos → Procedimientos | **Momento principal:** el verde sube con borde en arco, el mismo arco de la hebra, que se enciende desde el centro. |
| Procedimientos → Historias / Promesa | El arco se invierte y se abre a la piedra clara. |
| Promesa → Visita | El filo se cierra en el marco de la tarjeta. |
| Visita → Pie | Fundido simple: el final es calma. |

- **Ritmo:** inmersivo, sereno, comercial, **clímax verde**, prueba, respiro, invitación.
- **Movimiento:** dos curvas (entrada `cubic-bezier(.16,1,.3,1)`, traslado `cubic-bezier(.65,0,.25,1)`) y tres tiempos (200, 600 y 1100 ms). Solo `transform`, `opacity` y `clip-path`, con `prefers-reduced-motion`.
- **Aire:** una sola escala vertical (96 px en celular, 144 px en escritorio).

### 4.1 Sección por sección

| Sección | Se conserva | Se mejora | Listo cuando |
|---|---|---|---|
| Portada | Mármol, titular, dos botones, cilindros | Marco café hacia verde o arena; solo rotan procedimientos con foto o video; nombre y precio legibles; entrada coreografiada | Ningún cilindro vacío; se entiende en 3 segundos |
| Ritual | Cuatro pasos, línea, videos | Acortar a unas 3 pantallas; imagen visible desde el primer paso; medio más grande | No hay pantallas vacías |
| Productos | Estante y envase que vuela | Tarjeta con marca, nombre, necesidad y precio; fotos en una misma base y sombra; más aire | Se comparan tres productos de un vistazo |
| Procedimientos | Hebra, filtro y ficha (ya aprobados) | Entrada en arco; precio y botón visibles en celular | La barra no tapa nada |
| Historias | Abanico | Ocultarla mientras no haya fotos reales | Cero textos de relleno |
| Promesa | La frase | Contraste inicial de al menos 45 %; si se oculta Historias, pasa a piedra clara para no juntar dos verdes | Se lee siempre |
| Visita | Tarjeta, horario, mapa | Tapiz mucho más tenue; mapa con mejor contraste | La tarjeta manda |
| Pie | Contenido | Heredar el hilo de luz | Cierra sin salto |

## 5. Ya descartado (no se vuelve a proponer)

Plantas, faroles de papel, espejos arqueados, cabello dibujado, marcos metálicos o dorados, café como color de marca (en historias), paneles acanalados o tipo cortina, mostrador beige, pared dibujada e imágenes de IA en la visita, modos de fusión o filtros en la portada. No se inventan fotos, cifras ni testimonios.

**Cambio frente a una decisión anterior:** el 2026-11-30 pediste que todas las uniones fueran degradados largos y naturales. La tabla de 4.0 las reemplaza por gestos propios, porque ahora pides incorporaciones únicas. Necesita tu visto bueno.

## 6. Herramientas y orden de trabajo

| Herramienta | Uso |
|---|---|
| impeccable | Dirección, revisión y pulido de cada sección |
| taste-skill (`redesign-existing-projects`, `high-end-visual-design`) | Control de calidad de lujo |
| Emil (`choreograph`, `animate`, `review-animations`, `animation-performance`) | Coreografía y ajuste del movimiento |
| scroll-craft | Guion de scroll y verificación; **sin** su generación de imágenes (servicio de pago externo) |
| Playwright | Capturas a 375 y 1440 antes y después de cada sección |

Orden: columna vertebral → Portada → Ritual → Productos → Procedimientos → Historias → Promesa → Visita y pie. Cada paso se revisa junto a sus vecinas y cierra con lint, typecheck, pruebas y commit local.

## 7. Lo que necesito de ti

- Fotos o videos reales de procedimientos y del local, con permiso de las personas que salgan.
- Visto bueno a: uniones nuevas, ocultar Historias y cambiar el marco café.

## Nota de mantenimiento

`DESIGN.md` describe la portada **anterior** ("Luz de ventana", sol en la barra de scroll), y `.impeccable/surfaces/app-marketing-inicio-nuevo.md` todavía apunta a rutas que ya no existen. Conviene actualizarlos al cerrar la columna vertebral.
