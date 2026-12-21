# Fotos del hero: prompts

Se necesita **la misma mujer, en la misma pose y con la misma luz**, con cuatro estados del cabello. Por eso se genera una foto base y las demás se hacen **editando esa foto** (Nano Banana / Gemini Image, GPT Image o Flux Kontext), nunca desde cero.

## 1. Base: cabello alisado (generar primero)

```
Ultra-realistic editorial beauty photograph, hair salon campaign. A Colombian woman, late twenties, natural warm skin with visible pores and fine texture, minimal makeup. Profile to three-quarter view facing left, eyes gently closed, chin slightly raised. Very long dark brown hair, perfectly straight, healthy and glossy, falling over her shoulder and back, filling the right side of the frame; individual strands visible, natural shine bands. Bare shoulders. Seamless warm champagne-beige studio backdrop (#D9C4A0), soft directional window light from the upper left, gentle shadow. Subject placed in the right 55% of the frame; the left 45% is clean empty backdrop for headline text. Shot on a Hasselblad, 85mm lens, f/4, natural colour grading, subtle film grain. No text, no logo, no jewellery, no retouched plastic skin. Aspect ratio 16:9, highest resolution.
```

Cada edición se hace **sobre la foto base, en un chat nuevo**, subiendo el archivo original (no una captura). Pide la mayor resolución que permita el generador (2K o 4K).

Hacer en este orden: primero la versión con brillo (2) y, **a partir de ese resultado**, el reseco (3). Así las dos coinciden.

## 2. Cabello con brillo de salón (editar la base)

```
Edit this photo. Change ONLY the hair. Keep the face, skin, expression, pose, framing, background and lighting exactly identical and pixel aligned. Same hair colour and same length. Make it look right after a professional smoothing treatment: perfectly straight, aligned, dense and sleek, every strand falling in the same direction, with a mirror-like finish and two distinct curved bands of reflected light across the hair, like a high-end salon result photo. No frizz, no flyaways. Photorealistic, highest resolution (4K).
```

## 3. Cabello reseco (editar el resultado anterior)

```
Edit this photo. Change ONLY the hair. Keep the face, skin, expression, pose, framing, background and lighting exactly identical and pixel aligned. Keep EXACTLY the same hair colour, a rich dark brown: do not grey it, do not lighten it, do not age the woman. Make the same hair look untreated and dry: disorganised, puffy and uneven, strands crossing in different directions, visible frizz and short broken hairs all over the crown and outline, rough frayed uneven ends, and almost no shine, only a weak broken reflection. Like a real "before" photo at a hair salon. Photorealistic, highest resolution (4K).
```

Se puede adjuntar junto a la foto una imagen de referencia de un antes y después, aclarando: `Use the second image only as a reference for hair texture, not for the person or the pose.`

## Aumentar la calidad de una foto ya hecha

```
Recreate this exact image at 4K resolution (3840 x 2160). Do not change anything: same woman, face, pose, hair shape, colour, framing, background and light. Only add real photographic detail: individual hair strands, skin pores, eyelashes, sharp focus on the face and hair, fine natural grain. No smoothing, no beauty filter, no upscaling artefacts.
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
- Descargar el original (PNG o JPG) y copiarlo en `assets/hero/`: al adjuntarlo en un chat puede llegar reducido.
- Son imágenes de marca, no resultados de clientas: no presentarlas como "antes y después" reales.
