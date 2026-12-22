"""Fotos del hero: a partir de dos tomas alineadas que entrega el spa, deja las copias
web en public/hero y la capa de brillo del cabello. La piel y el fondo no se tocan.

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


def skin_edge(rgb):
    """1 sobre la piel visible y un margen alrededor. La silueta a mano no sigue el nacimiento
    del pelo ni la raya, y ahí el brillo caía sobre el cuero cabelludo: se busca por color."""
    lab = lab_of(rgb)
    w = rgb.shape[1]
    warm = ((lab[..., 0] > 36) & (lab[..., 1] > 8)).astype(np.uint8)
    warm = cv2.morphologyEx(warm, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    _, labels = cv2.connectedComponents(warm)
    x, y = scaled([[760, 300]], rgb.shape[:2])[0]  # la mejilla
    skin = (labels == labels[y, x]).astype(np.uint8)
    margin = max(3, round(w * 26 / 1344) | 1)
    skin = cv2.dilate(skin, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (margin, margin)))
    return cv2.GaussianBlur(skin.astype(np.float32), (0, 0), w / 260)


def ripple(shape):
    """Ondas suaves e irregulares a lo largo del pelo: el reflejo se quiebra, no es una franja lisa."""
    h, w = shape
    noise = np.random.default_rng(7).random((9, 16)).astype(np.float32)
    noise = cv2.resize(noise, (w, h), interpolation=cv2.INTER_CUBIC)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return 0.5 + 0.5 * np.sin(2 * np.pi * (y / (h * 0.062) + x / (w * 0.09) + noise * 2.2))


def spot():
    """Forma del foco que sigue al puntero: varios mechones ondulados con huecos entre ellos."""
    w, h = 420, 560
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    alpha = np.zeros((h, w), np.float32)
    # (centro x, centro y, grosor, largo, fase, fuerza)
    for cx, cy, thick, long, phase, power in ((96, 300, 15, 90, 0.4, 0.6), (150, 250, 22, 120, 2.1, 0.95), (212, 292, 17, 135, 3.6, 1.0),
                                             (268, 252, 24, 105, 5.0, 0.85), (326, 298, 14, 80, 1.2, 0.55)):
        path = cx + 15 * np.sin(y / 58 + phase) + (y - h / 2) * 0.09
        alpha += power * np.exp(-(((x - path) / thick) ** 2) - ((y - cy) / long) ** 2)
    fade = np.clip(1.15 - np.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)), 0, 1)
    alpha = np.clip(alpha * fade * 1.25, 0, 1)
    colour = np.full((h, w, 3), 255, np.uint8)
    return Image.fromarray(np.dstack([colour, (alpha * 255).astype(np.uint8)]))


def shine(rgb, hair):
    """Capa transparente con los cabellos que atrapan la luz; en la página la recorre un foco.
    La forma de cada brillo sale de la textura de la foto."""
    l = lab_of(rgb)[..., 0]
    fine = np.clip(local_mean(l, hair, 1.2) - local_mean(l, hair, 4), 0, None) / 6
    broad = np.clip(local_mean(l, hair, 7) - local_mean(l, hair, 46) + 4, 0, None) / 13
    # Poca opacidad y un blanco casi neutro: con un crema fuerte el castaño se ve rubio.
    alpha = hair * np.clip(0.05 + fine * 0.34 + broad * 0.24, 0, 0.46) * np.clip((50 - l) / 12, 0, 1)
    alpha *= (0.4 + 0.6 * ripple(l.shape)) * (1 - skin_edge(rgb))
    colour = np.full((*l.shape, 3), (238, 228, 224), np.uint8)
    return np.dstack([colour, (alpha * 255).astype(np.uint8)])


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
        states[name], masks[name] = np.clip(big, 0, 255).astype(np.uint8), hair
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
    spot().save(OUT / "brillo-foco.webp", quality=80, alpha_quality=90, method=6)
    if "--preview" in sys.argv:
        target = Path(sys.argv[sys.argv.index("--preview") + 1])
        Image.fromarray(np.hstack([states["antes"], states["despues"]])).save(target / "par.png")
        for name, mask in masks.items():
            Image.fromarray((mask * 255).astype(np.uint8)).resize((1344, 756)).save(target / f"mask-{name}.png")


if __name__ == "__main__":
    main()
