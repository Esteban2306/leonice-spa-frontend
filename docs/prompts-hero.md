# Fotos del hero: prompts

Se necesita **la misma mujer, en la misma pose y con la misma luz**, con cuatro estados del cabello. Por eso se genera una foto base y las demás se hacen **editando esa foto** (Nano Banana / Gemini Image, GPT Image o Flux Kontext), nunca desde cero.

## 1. Base: cabello alisado (generar primero)

```
Ultra-realistic editorial beauty photograph, hair salon campaign. A Colombian woman, late twenties, natural warm skin with visible pores and fine texture, minimal makeup. Profile to three-quarter view facing left, eyes gently closed, chin slightly raised. Very long dark brown hair, perfectly straight, healthy and glossy, falling over her shoulder and back, filling the right side of the frame; individual strands visible, natural shine bands. Bare shoulders. Seamless warm champagne-beige studio backdrop (#D9C4A0), soft directional window light from the upper left, gentle shadow. Subject placed in the right 55% of the frame; the left 45% is clean empty backdrop for headline text. Shot on a Hasselblad, 85mm lens, f/4, natural colour grading, subtle film grain. No text, no logo, no jewellery, no retouched plastic skin. Aspect ratio 16:9, highest resolution.
```

Cada edición se hace **sobre la foto base, en un chat nuevo**. Pide la mayor resolución que permita el generador (idealmente 2400 px de ancho o más).

## 2. Cabello reseco (editar la base)

```
Edit this photo. Change ONLY the hair; same face, expression, pose, framing, background and light. Make the hair visibly dry and damaged: heavy frizz and many flyaway strands around the crown and outline, dull matte surface with no shine bands, rough, thin, uneven split ends. The change must be obvious even as a small thumbnail. Photorealistic.
```

## 3. Hidratación: ondas definidas (editar la base)

```
Edit this photo. Change ONLY the hair; same face, expression, pose, framing, background and light. Restyle it into clearly defined, voluminous S-shaped waves starting at cheekbone height and continuing to the ends, deeply hydrated and glossy, no frizz. The change must be obvious even as a small thumbnail. Photorealistic.
```

## 4. Corte (editar la base)

```
Edit this photo. Change ONLY the hair; same face, expression, pose, framing, background and light. Cut it noticeably shorter: clean blunt ends right at the shoulder blades, soft face-framing layers starting at the chin, healthy shine. The change must be obvious even as a small thumbnail. Photorealistic.
```

## 5. Versión de celular (editar cada una de las cuatro)

```
Recompose this exact photo to a 4:5 vertical frame. Same woman, hair, light and backdrop. Head and hair centred, with clean empty backdrop in the top 30% for headline text.
```

## 6. Opcional: movimiento (Runway, Veo o Kling, a partir de la base)

```
Subtle cinemagraph. A soft breeze moves a few strands of hair; the woman breathes gently with eyes closed. Camera locked, no zoom, lighting unchanged, face stays identical. 6 seconds, seamless loop.
```

## Antes de entregarlas

- Cara y hombros deben coincidir al superponer las cuatro. Si no, repetir la edición.
- Revisar de cerca: orejas, pestañas, hombros y nacimiento del cabello.
- Exportar en JPG o PNG al mayor tamaño posible. Nombres: `alisado`, `antes`, `hidratacion`, `corte` (más `-movil`).
- Son imágenes de marca, no resultados de clientas: no presentarlas como "antes y después" reales.
