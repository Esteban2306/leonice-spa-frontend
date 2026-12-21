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


def dry(rgb, hair):
    """Opaco: sin brillos, negros levantados, color apagado y ceniciento."""
    lab = lab_of(rgb)
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    base = local_mean(l, hair, 14)
    flat = base * 0.45 + l * 0.55  # apaga las bandas de luz
    detail = l - local_mean(l, hair, 1.4)  # aspereza: el grano de cada cabello
    # Solo se aclara lo que de verdad es cabello oscuro: la sombra del fondo quedaría gris.
    core = np.clip((36 - l) / 14, 0, 1)
    lift = np.clip(flat * 0.86 + 13 + detail * 1.7 - l, -12, 14)
    l2 = l + lift * core
    ash = 1 - core * 0.55
    return rgb_of(np.dstack([l2, a * ash, b * (1 - core * 0.38)]).astype(np.float32))


def healthy(rgb, hair):
    """Brillante: color más profundo y las bandas de luz que ya tiene, realzadas."""
    lab = lab_of(rgb)
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    band = l - local_mean(l, hair, 22)
    fine = l - local_mean(l, hair, 2)
    shine = np.clip(l - 18, 0, None)
    lit = l * 0.86 + np.clip(band, 0, None) * 0.95 + shine * 0.3 + fine * 0.35
    # En el borde, donde el cabello se mezcla con el fondo, no se realza: saldría un halo.
    core = np.clip((46 - l) / 18, 0, 1)
    l2 = l * (1 - core) + lit * core
    return rgb_of(np.dstack([l2, a * 1.14, b * 1.1]).astype(np.float32))


def finish(rgb):
    """Acabado idéntico para las dos, así la cara no cambia en la transición."""
    h, w, _ = rgb.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    glow = np.exp(-(((x - w * 0.24) / (w * 0.34)) ** 2 + ((y - h * 0.3) / (h * 0.6)) ** 2))[..., None]
    out = rgb + glow * np.array([14, 9, 2], np.float32)
    edge = np.clip(((x - w * 0.55) / (w * 0.75)) ** 2 + ((y - h * 0.45) / (h * 0.85)) ** 2 - 0.25, 0, 1)[..., None]
    out = out * (1 - edge * 0.16)
    out = out + np.random.default_rng(7).normal(0, 1.6, (h, w, 1))
    return np.clip(out, 0, 255).astype(np.uint8)


def main():
    sano, reseco = load("modelo-sano.webp"), load("modelo-reseco.webp")
    mask = hair_mask(sano, reseco)
    hair = mask[..., 0].astype(np.float32)
    states = {
        "despues": finish(healthy(sano, hair) * mask + sano * (1 - mask)),
        "antes": finish(dry(reseco, hair) * mask + reseco * (1 - mask)),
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
            image.resize((width, round(h * width / w)), Image.LANCZOS).save(OUT / f"modelo-{name}-{label}.webp", quality=84, method=6)
        SIZES.write_text(f'{{ "large": {large} }}\n')
        image.crop((left, 0, left + crop_w, h)).save(OUT / f"modelo-{name}-movil.webp", quality=84, method=6)
    if "--preview" in sys.argv:
        target = Path(sys.argv[sys.argv.index("--preview") + 1])
        Image.fromarray(np.hstack([states["antes"], states["despues"]])).save(target / "par.png")
        Image.fromarray((mask[..., 0] * 255).astype(np.uint8)).save(target / "mask.png")


if __name__ == "__main__":
    main()
