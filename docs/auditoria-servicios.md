# Auditoría de contenido de servicios (producción, 2 dic 2026)

Fuente de lo "actual": las páginas públicas de leonicespa.com (solo lectura). Nada se ha modificado.
Ningún precio ni duración se toca en esta auditoría.

## 1. Hallazgos estructurales

1. **Tres servicios no tienen contenido.** Color + Terapia, Terapia disciplinate y Terapia Express muestran solo nombre, precio y duración. No tienen descripción, beneficios, pasos ni cuidados, y no existen en ningún seed del backend (se crearon desde el panel). Hoy el bot no tiene nada que contarle a un cliente sobre ellos.
2. **Nombre y descripción no coinciden.**
   - URL `terapia-de-rehabilitacion`: el nombre es "Terapia de revitalización", pero el texto dice "La rehabilitación combina…".
   - URL `terapia-kiss`: el nombre es "Terapia kids", pero el texto dice "La terapia kiss es…". "Kids" sugiere terapia infantil y el contenido es para adultas.
   - "Terapia disciplinate" parece mal escrito (¿"disciplinante" o "Disciplínate"?).
3. **El bot nunca lee los pasos.** `bot-treatment-view.ts` solo lee resumen, ideal para, beneficios, resultado, consideraciones, cuidados y frecuencia. Para que la información "se sincronice con lo que preguntan los usuarios", el trabajo importante está en esos campos, no en los pasos. Los pasos solo se ven en la web.
4. **No existe un registro local de preguntas reales de clientes.** Lo único que hay son las intenciones del bot (`conduit-intent-catalog.ts`: "qué incluye", "para qué sirve", "cuánto dura", "de qué se trata") y el vault de Obsidian, que no tiene FAQ ni conversaciones. Si Conduit guarda conversaciones, hay que exportarlas desde ahí y no puedo acceder a ellas.
5. **Producción y seed no coinciden.** Producción tiene 14 servicios en Spa Capilar; el seed tiene 11 y los scripts de Corte, Cepillado y Tinte no se han ejecutado en producción. Corregir el seed no cambia producción: hace falta un script de actualización por slug.
6. **Reparación y revitalización se pisan.** Ambas cuestan $300.000–$350.000 y duran 3 h. Revitalización hace reconstrucción + hidratación + nutrición, y el cliente no sabe cuál elegir.
7. **Termopurificación y Spa coreano se pisan.** Ambos hacen vapor, exfoliación y limpieza profunda. La diferencia real es el masaje largo de cabeza, cuello y hombros del Spa coreano y su duración (3 h).

## 2. Alisado

**Problema real:** el resumen dice "calor y producto profesional" pero nunca nombra el planchado. El planchado sí aparece en el paso 5, pero mezclado con el secado ("Secado y sellado con plancha"). Las guías profesionales lo describen como paso propio.

**Secuencia que coinciden en describir las fuentes** (lavado clarificante → secado → aplicación de raíz a puntas → tiempo de pose según fabricante → secado → plancha por secciones pequeñas a temperatura media → esperar antes del primer lavado):

| # | Hoy | Propuesta |
|---|---|---|
| 1 | Valoración del cabello | Igual. Añadir que se descartan cabellos muy debilitados o recién decolorados |
| 2 | Lavado profundo | Lavado clarificante (abre la cutícula y retira residuos) |
| 3 | (no existe) | **Secado previo**: se retira el exceso de agua y se seca antes de aplicar |
| 4 | Aplicación por mechones | Igual |
| 5 | Tiempo de acción | Igual |
| 6 | Secado y sellado con plancha | Separar en **Secado con el producto puesto** y **Sellado con plancha**, mechón a mechón y a la temperatura que pide la fibra |
| 7 | Indicaciones de cuidado | Igual, con el tiempo exacto antes del primer lavado |

Resumen propuesto: añadir "Aplicamos el producto, lo secamos y lo sellamos con plancha mechón a mechón para fijar el alisado".

**Duración del efecto:** las fuentes dan entre 2 y 6 meses, según producto. No la pondré sin que confirmes tu producto.

## 3. Hidratación, nutrición y reparación (revitalización)

Los textos actuales coinciden con la práctica general:

- Hidratación = agua. Nutrición = lípidos. Reconstrucción = proteína.
- Guía de elección que usan los profesionales: opaco con frizz leve → hidratación; seco y rebelde → nutrición; quebradizo o dañado → reconstrucción.

**Cambio propuesto:** añadir esa guía de elección en cada resumen. Es la pregunta típica ("¿cuál me conviene?") y hoy no está en el texto que lee el bot. En revitalización, aclarar que es la combinación de las tres para daño acumulado y en reparación, que es solo proteína equilibrada con hidratación.

## 4. Antiácida

Concepto correcto: el cabello sano es ácido (pH ~5,5), los químicos lo alcalinizan y abren la cutícula. Se aplica tras el proceso químico, se deja actuar unos minutos y se enjuaga. Las fuentes no dan un protocolo con tiempos.

**Cambio propuesto:** añadir en el resumen "tratamiento ácido o sellado ácido" porque así lo buscan los clientes, y "antiácida" puede confundirse con el estómago.

## 5. Termopurificación y Control

- Termopurificación: el término no aparece en las fuentes. Lo más cercano es el detox capilar o head spa: evaluación, vapor (unos 15 min), exfoliación, lavado purificante y mascarilla. Los pasos actuales coinciden.
- Control: coherente. Fuentes médicas recomiendan consultar con un dermatólogo si la caspa o la grasa no mejoran en varias semanas; el texto ya lo dice.
- **Cambio propuesto en ambos:** añadir "es un servicio cosmético, no un tratamiento médico" y precauciones del vapor (cuero cabelludo irritado o con heridas).

## 6. Baño de color

El texto actual coincide con las fuentes: tono sobre tono, sin el compromiso de un tinte, efecto gradual. Datos que faltan y que los clientes preguntan:

- Cubre pocas canas: las fuentes hablan de menos de un 40–50 % de canas.
- Duración: de unas 4 a 6 semanas o de 6 a 8 lavados, según marca.

## 7. Spa coreano

Los pasos coinciden con el formato "head spa": consulta, análisis, exfoliación, limpieza, masaje, ampolla o mascarilla, secado. Cambio propuesto: nombrar la "ampolla de cuero cabelludo" si la usan, y diferenciarlo de Termopurificación en el resumen.

## 8. Servicios sin contenido y con nombre dudoso

No voy a inventarlos. Hay que decidir contigo:

- **Color + Terapia** (1 h 30 – 2 h 40, $250.000–$400.000, con valoración): ¿es un tinte seguido de una terapia el mismo día? Las fuentes aconsejan separar proteína y tinte; necesito saber qué terapia usan.
- **Terapia disciplinate** ($250.000–$280.000, 1 h 30 – 2 h, con valoración): en el sector "disciplinante" se usa para productos que controlan el frizz. ¿Es un alisado suave o un anti-frizz?
- **Terapia Express** ($100.000, 1 h 30, sin valoración): ¿qué incluye?
- **Terapia kiss / kids** y **rehabilitación / revitalización**: ¿cuál es el nombre correcto?

## 9. Preguntas que solo el spa puede responder

1. Alisado: ¿qué producto usan (keratina, orgánico, bioplastia, otro) y contiene formol? ¿Cuántas horas o días se espera antes del primer lavado? ¿Enjuagan o aplican mascarilla antes de planchar? ¿Cuánto dura el efecto?
2. Los 4 nombres de la sección 8.
3. ¿Los servicios de Corte, Cepillado y Tinte (en el seed, no en producción) deben publicarse?
4. ¿Tienen algún registro de preguntas reales de clientes (WhatsApp, Conduit) que pueda usar?

## 10. Fuentes consultadas

Guías de alisado con keratina (varias de marketplaces y prensa), comparativas de hidratación/nutrición/reconstrucción (L'Oréal Brasil, Belezanaweb, La FM, Hola), acidificación capilar (Druni, Interempresas, Wella), detox y head spa (Primor, Sanitas, Treatwell, Xunta de Galicia), baño de color (Druni, Primor, Marie Claire), head spa coreano (Creatrip, Trazy), cuero cabelludo graso (Mayo Clinic, MSD Manuals). Muchas son fuentes comerciales: las frecuencias y tiempos son orientativos y por eso no los copio como dato.
