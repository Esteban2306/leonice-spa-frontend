"""Fotos del hero: a partir de dos tomas alineadas que entrega el spa, acentúa la
diferencia del cabello y deja las copias web en public/hero.

La silueta de hair_mask es la de esta pose: con otra toma hay que volver a trazarla.

Solo cambia color y luz de píxeles reales dentro del cabello; no dibuja nada.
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


def hair_mask(sano, reseco):
    """Máscara suave del cabello (0 a 1), con GrabCut sembrado por color."""
    h, w, _ = sano.shape
    lab = cv2.cvtColor(sano, cv2.COLOR_RGB2LAB).astype(np.float32)
    light = lab[..., 0] * 100 / 255
    seed = np.full((h, w), cv2.GC_PR_BGD, np.uint8)

    def poly(points, value):
        pts = (np.array(points) * [w / 1344, h / 756]).astype(np.int32)
        cv2.fillPoly(seed, [pts], int(value))

    # Zona donde puede haber cabello, y dentro de ella lo oscuro.
    zone = np.zeros((h, w), np.uint8)
    cv2.fillPoly(zone, [(np.array([[590, 20], [1010, 20], [1210, 756], [530, 756]]) * [w / 1344, h / 756]).astype(np.int32)], 1)
    seed[(zone == 1) & (light < 42)] = cv2.GC_PR_FGD
    seed[(zone == 1) & (light < 24)] = cv2.GC_FGD
    seed[(zone == 0) | (light > 62)] = cv2.GC_BGD
    # Cara, cuello y pecho: nunca son cabello.
    poly([[676, 175], [760, 135], [822, 200], [868, 330], [858, 420], [885, 470], [930, 540], [1000, 560], [1075, 600], [1110, 756], [720, 756], [720, 600], [770, 520], [755, 425], [690, 415], [668, 330], [662, 250]], cv2.GC_BGD)
    bgd, fgd = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(cv2.cvtColor(sano, cv2.COLOR_RGB2BGR), seed, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    mask = np.isin(seed, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32)

    # Los cabellos sueltos son justo lo que cambia entre las dos tomas.
    diff = np.abs(sano.astype(np.float32) - reseco.astype(np.float32)).mean(axis=2)
    loose = cv2.GaussianBlur((diff > 14).astype(np.float32), (0, 0), 1.2)
    mask = np.maximum(mask, np.clip(loose * 1.6, 0, 1) * zone)
    mask = np.clip(cv2.GaussianBlur(mask, (0, 0), 1.6), 0, 1)
    # El fondo y la piel son claros: por luminosidad quedan fuera aunque caigan en la zona.
    # Abajo a la izquierda, sobre el hombro, se exige un cabello todavía más oscuro.
    y, x = np.mgrid[0:h, 0:w]
    limit = np.where((x < w * 0.57) & (y > h * 0.55), 34.0, 56.0).astype(np.float32)
    limit = cv2.GaussianBlur(limit, (0, 0), 12)
    darker = np.minimum(light, reseco_light(reseco))
    mask = mask * np.clip((limit - darker) / 14, 0, 1)
    return np.clip(cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 0.8), 0, 1)[..., None]


def reseco_light(rgb):
    return cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)[..., 0].astype(np.float32) * 100 / 255


def local_mean(channel, weight, sigma):
    """Promedio de los vecinos que son cabello: el fondo claro no contamina los bordes."""
    total = cv2.GaussianBlur(channel * weight, (0, 0), sigma)
    return total / np.maximum(cv2.GaussianBlur(weight, (0, 0), sigma), 1e-3)


def lab_of(rgb):
    return cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2Lab)


def rgb_of(lab):
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_Lab2RGB) * 255, 0, 255)


def noise(shape, sx, sy, seed):
    """Ruido suave en [-1, 1], estirado según la dirección de los cabellos."""
    field = np.random.default_rng(seed).standard_normal(shape).astype(np.float32)
    field = cv2.GaussianBlur(field, (0, 0), sigmaX=sx, sigmaY=sy)
    return np.clip(field / (field.std() * 2), -1, 1)


def warp(image, dx, dy):
    h, w = dx.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return cv2.remap(image, x + dx, y + dy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def skin_guard(shape):
    """1 donde hay cara, cuello o pecho: ahí no se deforma ni se añaden cabellos."""
    h, w = shape
    pts = np.array([[678, 178], [760, 140], [818, 205], [862, 330], [852, 420], [882, 470], [928, 540], [1000, 565], [1070, 605], [1100, 756], [735, 756], [735, 600], [775, 520], [755, 425], [690, 415], [668, 330], [664, 250]])
    guard = np.zeros(shape, np.float32)
    cv2.fillPoly(guard, [(pts * [w / 1344, h / 756]).astype(np.int32)], 1.0)
    return cv2.GaussianBlur(guard, (0, 0), 3)


def dry(rgb, hair):
    """Maltratado: quebrado y esponjado con sus propios píxeles, cabellos sueltos,
    sin brillo y con las puntas quemadas. No se dibuja ningún trazo."""
    h, w = hair.shape
    k = w / 1344
    y = np.mgrid[0:h, 0:w][0].astype(np.float32) / h
    guard = skin_guard((h, w))
    ends = np.clip((y - 0.22) / 0.55, 0, 1)

    # 1. Color y textura: mate, castaño apagado, puntas más claras y rojizas.
    lab = lab_of(rgb)
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    core = np.clip((48 - l) / 20, 0, 1) * hair
    flat = local_mean(l, hair, 16 * k) * 0.55 + l * 0.45
    fine = l - local_mean(l, hair, 1.6 * k)
    grit = noise((h, w), 0.8 * k, 3 * k, 3)
    l2 = l + (flat + 5 + fine * 1.8 + grit * 4 + ends * 13 - l) * core
    a2 = a * (1 - core * 0.12) + ends * core * 2.5
    b2 = b * (1 + core * 0.05) + ends * core * 5.5
    out = rgb_of(np.dstack([l2, a2, b2]).astype(np.float32))

    # 2. Quebrado: cada mechón se desvía por su lado, más hacia las puntas.
    reach = cv2.dilate(hair, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(17 * k) | 1,) * 2))
    # Abajo los mechones cruzan la piel en diagonal: ahí se deforma menos para que no ondule.
    lower = 1 - 0.65 * np.clip((y - 0.62) / 0.2, 0, 1)
    weight = cv2.GaussianBlur(reach, (0, 0), 5 * k) * (1 - guard) * (0.35 + 0.65 * ends) * lower
    dx = (noise((h, w), 3.5 * k, 26 * k, 11) * 3.2 + noise((h, w), 1.3 * k, 14 * k, 12) * 0.9 + noise((h, w), 16 * k, 48 * k, 13) * 6) * k * weight
    dy = noise((h, w), 9 * k, 9 * k, 14) * 1.6 * k * weight
    out = warp(out.astype(np.float32), dx, dy)

    # 3. Cabellos sueltos: los cabellos finos de la propia foto, abiertos hacia afuera.
    grey = lab_of(rgb)[..., 0]
    strands = np.clip((cv2.GaussianBlur(grey, (0, 0), 2.2 * k) - grey - 2.2) / 5, 0, 1) * cv2.erode(hair, np.ones((3, 3)))
    centre = w * 0.66
    side = np.tanh((np.mgrid[0:h, 0:w][1].astype(np.float32) - centre) / (40 * k))
    colour = np.array([78, 54, 38], np.float32)
    for seed, push, alpha in ((21, 10, 0.7), (31, 20, 0.5), (41, 32, 0.3)):
        sx = (-side * push + noise((h, w), 18 * k, 34 * k, seed) * 17 + noise((h, w), 7 * k, 14 * k, seed + 1) * 2) * k
        sy = (noise((h, w), 24 * k, 24 * k, seed + 2) * 12 + push * 0.35) * k
        loose = np.clip(warp(strands, sx, sy), 0, 1)
        loose *= (1 - guard) * (1 - cv2.GaussianBlur(hair, (0, 0), 2 * k) * 0.75)
        loose = (loose * alpha)[..., None]
        out = out * (1 - loose) + colour * loose
    return np.clip(out, 0, 255)


def healthy(rgb, hair):
    """Brillante: color más profundo y las bandas de luz que ya tiene, realzadas."""
    lab = lab_of(rgb)
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    band = l - local_mean(l, hair, 44)
    fine = l - local_mean(l, hair, 4)
    shine = np.clip(l - 18, 0, None)
    lit = l * 0.86 + np.clip(band, 0, None) * 0.95 + shine * 0.3 + fine * 0.35
    # En el borde, donde el cabello se mezcla con el fondo, no se realza: saldría un halo.
    core = np.clip((46 - l) / 18, 0, 1)
    l2 = l * (1 - core) + lit * core
    return rgb_of(np.dstack([l2, a * 1.14, b * 1.1]).astype(np.float32))


def spot(shape, cx, cy, rx, ry, angle=0.0):
    """Mancha de luz suave, en fracciones del ancho y del alto."""
    h, w = shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / w - cx, (y / h - cy) * h / w
    c, s = np.cos(angle), np.sin(angle)
    return np.exp(-(((u * c + v * s) / rx) ** 2 + ((v * c - u * s) / ry) ** 2))[..., None]


def screen(rgb, light, colour):
    """Suma luz sin quemar los claros."""
    add = np.clip(light * np.array(colour, np.float32) / 255, 0, 1)
    return 255 - (255 - rgb) * (1 - add)


def shine(rgb, hair):
    """Capa transparente con los cabellos que atrapan la luz; en la página la recorre un foco.
    La forma de cada brillo sale de la textura de la foto."""
    l = lab_of(rgb)[..., 0]
    fine = np.clip(l - local_mean(l, hair, 3), 0, None) / 7
    broad = np.clip(local_mean(l, hair, 6) - local_mean(l, hair, 46) + 4, 0, None) / 14
    alpha = np.clip(hair * (0.16 + fine * 0.75 + broad * 0.35), 0, 1) * np.clip((52 - l) / 14, 0, 1)
    # La piel en sombra del cuello puede colarse en la silueta: nunca brilla como cabello.
    skin = cv2.dilate(skin_guard(l.shape), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(l.shape[1] / 90) | 1,) * 2))
    alpha *= 1 - skin
    # Bajo la oreja el cuello queda en penumbra y entra en la silueta: se descarta aparte.
    neck = np.zeros(l.shape, np.float32)
    pts = np.array([[815, 320], [868, 345], [890, 400], [912, 460], [935, 520], [955, 548], [860, 548], [820, 430]])
    cv2.fillPoly(neck, [(pts * [l.shape[1] / 1344, l.shape[0] / 756]).astype(np.int32)], 1.0)
    alpha *= 1 - cv2.GaussianBlur(neck, (0, 0), l.shape[1] / 450)
    colour = np.full((*l.shape, 3), (255, 236, 204), np.uint8)
    return np.dstack([colour, (alpha * 255).astype(np.uint8)])


def finish(rgb, hair):
    """Sol de tarde, idéntico para las dos tomas: así la cara no cambia en la transición."""
    h, w, _ = rgb.shape
    background = 1 - np.clip(cv2.GaussianBlur(hair, (0, 0), 3), 0, 1)[..., None]
    out = rgb.astype(np.float32)
    # Fondo: el foco del sol y dos haces inclinados que entran por la ventana.
    out = screen(out, spot((h, w), 0.08, 0.02, 0.34, 0.26) * background, (255, 214, 140))
    for cx, width, power in ((0.24, 0.045, 0.34), (0.37, 0.022, 0.24)):
        out = screen(out, spot((h, w), cx, 0.34, 0.42, width, 0.62) * power * background, (255, 220, 150))
    # Rostro y hombro: luz cálida desde el mismo lado.
    out = screen(out, spot((h, w), 0.50, 0.33, 0.075, 0.14) * 0.36, (255, 186, 112))
    out = screen(out, spot((h, w), 0.56, 0.80, 0.10, 0.07) * 0.2, (255, 180, 105))
    out *= np.array([1.025, 1.0, 0.955], np.float32)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    edge = np.clip(((x - w * 0.5) / (w * 0.78)) ** 2 + ((y - h * 0.42) / (h * 0.9)) ** 2 - 0.3, 0, 1)[..., None]
    out = out * (1 - edge * 0.2)
    out += np.random.default_rng(7).normal(0, 2.1, (h, w, 1))
    return np.clip(out, 0, 255).astype(np.uint8)


def enlarge(rgb):
    """El doble de tamaño con bordes definidos, mejor que lo que hace el navegador al ampliar."""
    big = cv2.resize(rgb, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    soft = cv2.GaussianBlur(big, (0, 0), 1.6)
    detail = big - soft
    detail *= np.clip((np.abs(detail).mean(axis=2, keepdims=True) - 0.7) / 2.5, 0, 1)  # no realza el ruido
    return np.clip(big + detail * 0.85, 0, 255).astype(np.uint8)


def main():
    sano, reseco = load("modelo-sano.webp"), load("modelo-reseco.webp")
    mask = hair_mask(sano, reseco)
    sano, reseco = enlarge(sano), enlarge(reseco)
    hair = cv2.resize(mask[..., 0].astype(np.float32), (sano.shape[1], sano.shape[0]), interpolation=cv2.INTER_LINEAR)
    mask = hair[..., None]
    states = {
        "despues": finish(healthy(sano, hair) * mask + sano * (1 - mask), hair),
        "antes": finish(dry(reseco, hair), hair),
    }
    OUT.mkdir(parents=True, exist_ok=True)
    for name, pixels in states.items():
        image = Image.fromarray(pixels)
        w, h = image.size
        # Escritorio: la toma completa. Celular: recorte 4:5 centrado en la modelo.
        crop_w = round(h * 0.8)
        left = min(w - crop_w, round(w * 0.63 - crop_w / 2))
        # Nombres fijos: una toma más grande no cambia las rutas, solo el ancho declarado.
        large = min(w, 2400)
        for label, width in (("960", 960), ("grande", large)):
            image.resize((width, round(h * width / w)), Image.LANCZOS).save(OUT / f"modelo-{name}-{label}.webp", quality=86, method=6)
        SIZES.write_text(f'{{ "large": {large} }}\n')
        image.crop((left, 0, left + crop_w, h)).save(OUT / f"modelo-{name}-movil.webp", quality=86, method=6)
    # El brillo va a la resolución de la toma original: es una luz, no necesita más.
    glint = Image.fromarray(shine(states["despues"], hair))
    w, h = glint.width // 2, glint.height // 2
    glint = glint.resize((w, h), Image.LANCZOS)
    crop_w = round(h * 0.8)
    left = min(w - crop_w, round(w * 0.63 - crop_w / 2))
    glint.save(OUT / "modelo-brillo.webp", quality=78, alpha_quality=80, method=6)
    glint.crop((left, 0, left + crop_w, h)).save(OUT / "modelo-brillo-movil.webp", quality=78, alpha_quality=80, method=6)
    if "--preview" in sys.argv:
        target = Path(sys.argv[sys.argv.index("--preview") + 1])
        Image.fromarray(np.hstack([states["antes"], states["despues"]])).save(target / "par.png")
        Image.fromarray((mask[..., 0] * 255).astype(np.uint8)).save(target / "mask.png")


if __name__ == "__main__":
    main()
