#!/usr/bin/env python3
"""Génère les images optimisées (AVIF + WebP, plusieurs largeurs) à partir de assets-src/.

Usage : python3 scripts/optimize_images.py
Dépendance : Pillow >= 11 (avec support AVIF).
Les originaux restent dans assets-src/ (non déployés) ; les sorties vont dans public/img/.
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "public" / "img"
ICONS = ROOT / "public"

# nom source -> (nom de sortie, largeurs)
PHOTOS = {
    "couleur-salon.jpg": ("salon-renove", [640, 960, 1280, 1920]),
    "peinture-int.jpg": ("peinture-interieure", [480, 800, 1200]),
    "peinture-ext.jpg": ("peinture-exterieure", [480, 800, 1200]),
    "sol.jpg": ("pose-sol-parquet", [480, 800, 1200]),
    "papier-peint.jpg": ("papier-peint", [480, 800, 1000]),
    "vitrerie.jpg": ("vitrerie", [480, 800, 1024]),
    "contact3.jpg": ("salon-contact", [640, 1024, 1564]),
}
LOGOS = {
    "wargnier-logo.png": ("wargnier-peinture-logo", [240, 480]),
    "larcher-logo.png": ("client-larcher", [300]),
    "citya.png": ("client-citya", [240]),
    "allianz.png": ("client-allianz", [300]),
    "thevenin.webp": ("client-thevenin", [240]),
}


def save_variants(im, name, width):
    im = im.copy()
    if im.width > width:
        h = round(im.height * width / im.width)
        im = im.resize((width, h), Image.LANCZOS)
    has_alpha = im.mode in ("RGBA", "LA")
    im.save(OUT / f"{name}-{width}.webp", "WEBP", quality=78 if not has_alpha else 85, method=6)
    im.save(OUT / f"{name}-{width}.avif", "AVIF", quality=55 if not has_alpha else 70, speed=4)
    return im.size


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    report = []
    for src, (name, widths) in {**PHOTOS, **LOGOS}.items():
        im = ImageOps.exif_transpose(Image.open(SRC / src))
        im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
        for w in widths:
            size = save_variants(im, name, w)
            report.append(f"{name}-{w}: {size[0]}x{size[1]}")

    # Image de partage réseaux sociaux (1200x630) : photo recadrée + bandeau logo
    hero = Image.open(SRC / "couleur-salon.jpg").convert("RGB")
    og = ImageOps.fit(hero, (1200, 630), Image.LANCZOS)
    logo = Image.open(SRC / "wargnier-logo.png").convert("RGBA")
    logo.thumbnail((420, 220))
    plate = Image.new("RGBA", (logo.width + 60, logo.height + 40), (255, 255, 255, 235))
    plate.alpha_composite(logo, (30, 20))
    og.paste(plate, (60, 630 - plate.height - 60), plate)
    og.save(OUT / "og-wargnier-peinture.jpg", "JPEG", quality=82, optimize=True, progressive=True)

    # Icônes : favicon.ico multi-tailles + PNG pour Apple / Android
    icon = Image.open(SRC / "favicon-192.ico").convert("RGBA")
    icon.save(ICONS / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    for size, fname in [(180, "apple-touch-icon.png"), (192, "icon-192.png")]:
        icon.resize((size, size), Image.LANCZOS).save(ICONS / fname, optimize=True)
    print("\n".join(report))


if __name__ == "__main__":
    main()
