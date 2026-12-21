"""Fotos del hero: a partir de dos tomas alineadas que entrega el spa, deja las copias
web en public/hero y la capa de brillo del cabello. La piel y el fondo no se aclaran,
salvo un recuadro de luz de ventana en el rostro.

La silueta de hair_mask es la de esta pose: con otra toma hay que volver a trazarla.

Uso: python3 scripts/hero-photo.py   (requiere numpy, pillow y opencv-python-headless)
"""
from pathlib import Path
import sys

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "assets/hero", ROOT / "public/hero"
SIZES = ROOT / "src/features/home/hero-sizes.json"


def load(name):
    return np.asarray(Image.open(SRC / name).convert("RGB"))


def scaled(points, shape):
    h, w = shape
    return (np.array(points) * [w / 1344, h / 756]).astype(np.int32)


def skin_guard(shape):
    """1 donde hay cara, oreja, cuello o pecho: ahí nunca hay cabello ni brillo."""
    guard = np.zeros(shape, np.float32)
    face = [[676, 172], [760, 132], [818, 205], [862, 330], [852, 420], [882, 470], [928, 540], [1000, 565], [1070, 605], [1100, 756], [735, 756], [735, 600], [775, 520], [755, 425], [690, 415], [668, 330], [662, 250]]
    ear = [[893, 292], [922, 296], [928, 335], [905, 350], [890, 330]]
    neck = [[815, 320], [868, 345], [892, 400], [912, 460], [940, 530], [860, 548], [820, 430]]
    shoulder = [[552, 756], [560, 660], [585, 600], [636, 562], [646, 600], [624, 690], [604, 756]]
    for points in (face, ear, neck, shoulder):
        cv2.fillPoly(guard, [scaled(points, shape)], 1.0)
    return cv2.GaussianBlur(guard, (0, 0), shape[1] / 450)


def hair_mask(rgb):
    """Máscara suave del cabello (0 a 1), con GrabCut sembrado por color."""
    h, w, _ = rgb.shape
    light = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)[..., 0].astype(np.float32) * 100 / 255
    zone = np.zeros((h, w), np.uint8)
    cv2.fillPoly(zone, [scaled([[590, 20], [1010, 20], [1210, 756], [530, 756]], (h, w))], 1)
    guard = skin_guard((h, w))
    seed = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    seed[(zone == 1) & (light < 42)] = cv2.GC_PR_FGD
    seed[(zone == 1) & (light < 24)] = cv2.GC_FGD
    seed[(zone == 0) | (light > 62) | (guard > 0.6)] = cv2.GC_BGD
    bgd, fgd = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), seed, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    mask = np.isin(seed, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32)
    mask = cv2.GaussianBlur(mask, (0, 0), 1.4) * np.clip((56 - light) / 14, 0, 1) * (1 - guard)
    return mask.astype(np.float32)


def lab_of(rgb):
    return cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2Lab)


def rgb_of(lab):
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_Lab2RGB) * 255, 0, 255)


def local_mean(channel, weight, sigma):
    """Promedio de los vecinos que son cabello: el fondo claro no contamina los bordes."""
    total = cv2.GaussianBlur(channel * weight, (0, 0), sigma)
    return total / np.maximum(cv2.GaussianBlur(weight, (0, 0), sigma), 1e-3)


def matte(rgb, hair):
    """Apaga los reflejos del cabello sin cambiarle el color: queda sin brillo."""
    lab = lab_of(rgb)
    l = lab[..., 0]
    base = local_mean(l, hair, 24)
    lab[..., 0] = l - np.clip(l - base, 0, None) * 0.6 * hair * np.clip((48 - base) / 16, 0, 1)
    return rgb_of(lab)


def shine(rgb, hair):
    """Capa transparente con los cabellos que atrapan la luz; en la página la recorre un foco.
    La forma de cada brillo sale de la textura de la foto."""
    l = lab_of(rgb)[..., 0]
    fine = np.clip(local_mean(l, hair, 1.2) - local_mean(l, hair, 4), 0, None) / 6
    broad = np.clip(local_mean(l, hair, 7) - local_mean(l, hair, 46) + 4, 0, None) / 13
    # Poca opacidad y un blanco casi neutro: con un crema fuerte el castaño se ve rubio.
    alpha = hair * np.clip(0.07 + fine * 0.3 + broad * 0.22, 0, 0.46) * np.clip((50 - l) / 12, 0, 1)
    colour = np.full((*l.shape, 3), (238, 228, 224), np.uint8)
    return np.dstack([colour, (alpha * 255).astype(np.uint8)])


def window_light(rgb, hair):
    """Un recuadro de sol en el rostro, inclinado como los haces del fondo. Nada más se aclara."""
    patch = np.zeros(hair.shape, np.float32)
    cv2.fillPoly(patch, [scaled([[712, 232], [796, 262], [772, 334], [688, 304]], hair.shape)], 1.0)
    patch = cv2.GaussianBlur(patch, (0, 0), hair.shape[1] / 480) * (1 - np.clip(hair * 2, 0, 1))
    add = (patch * 0.42)[..., None] * np.array([255, 206, 140], np.float32) / 255
    out = 255 - (255 - rgb.astype(np.float32)) * (1 - add)
    return np.clip(out, 0, 255).astype(np.uint8)


def enlarge(rgb):
    """El doble de tamaño con bordes definidos, mejor que lo que hace el navegador al ampliar."""
    big = cv2.resize(rgb, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    soft = cv2.GaussianBlur(big, (0, 0), 1.6)
    detail = big - soft
    detail *= np.clip((np.abs(detail).mean(axis=2, keepdims=True) - 0.7) / 2.5, 0, 1)  # no realza el ruido
    return np.clip(big + detail * 0.85, 0, 255).astype(np.uint8)


def mobile_crop(image):
    """Recorte 4:5 centrado en la modelo."""
    w, h = image.size
    crop_w = round(h * 0.8)
    left = min(w - crop_w, round(w * 0.63 - crop_w / 2))
    return image.crop((left, 0, left + crop_w, h))


def main():
    states, masks = {}, {}
    for name, source in (("antes", "modelo-reseco.webp"), ("despues", "modelo-sano.webp")):
        photo = load(source)
        mask = hair_mask(photo)
        big = enlarge(photo)
        hair = cv2.resize(mask, (big.shape[1], big.shape[0]), interpolation=cv2.INTER_LINEAR)
        if name == "antes":
            big = matte(big, hair)
        states[name], masks[name] = window_light(big, hair), hair
    OUT.mkdir(parents=True, exist_ok=True)
    for name, pixels in states.items():
        image = Image.fromarray(pixels)
        w, h = image.size
        # Nombres fijos: una toma más grande no cambia las rutas, solo el ancho declarado.
        large = min(w, 2400)
        for label, width in (("960", 960), ("grande", large)):
            image.resize((width, round(h * width / w)), Image.LANCZOS).save(OUT / f"modelo-{name}-{label}.webp", quality=86, method=6)
        SIZES.write_text(f'{{ "large": {large} }}\n')
        mobile_crop(image).save(OUT / f"modelo-{name}-movil.webp", quality=86, method=6)
    # El brillo va a la resolución de la toma original: es una luz, no necesita más.
    glint = Image.fromarray(shine(states["despues"], masks["despues"]))
    glint = glint.resize((glint.width // 2, glint.height // 2), Image.LANCZOS)
    glint.save(OUT / "modelo-brillo.webp", quality=78, alpha_quality=80, method=6)
    mobile_crop(glint).save(OUT / "modelo-brillo-movil.webp", quality=78, alpha_quality=80, method=6)
    if "--preview" in sys.argv:
        target = Path(sys.argv[sys.argv.index("--preview") + 1])
        Image.fromarray(np.hstack([states["antes"], states["despues"]])).save(target / "par.png")
        for name, mask in masks.items():
            Image.fromarray((mask * 255).astype(np.uint8)).resize((1344, 756)).save(target / f"mask-{name}.png")


if __name__ == "__main__":
    main()
