"""Prepare the exact source portrait and isolated illustration crops supplied with the brief."""
from pathlib import Path
import math
import shutil
import sys
from PIL import Image, ImageChops, ImageDraw, ImageOps

source = Path(sys.argv[1])
public = Path(__file__).resolve().parents[1] / "public"
art = public / "art"
art.mkdir(parents=True, exist_ok=True)
(public / "resume").mkdir(exist_ok=True)
shutil.copyfile(sys.argv[2], public / "resume/Ritwik_Raj_Resume_FE.pdf")

photo = Image.open(source / "ritwik,passport.png").convert("RGB")
gray = ImageOps.grayscale(photo)
about = gray.crop((24, 44, 744, 764)).resize((768, 768), Image.Resampling.LANCZOS)
about.save(art / "ritwik.webp", quality=89)
about.resize((384, 384), Image.Resampling.LANCZOS).save(art / "ritwik-small.webp", quality=86)
mask = Image.new("L", photo.size)
mask_draw = ImageDraw.Draw(mask)
photo_pixels = photo.load()
# The passport photo has a light, neutral backdrop and one continuous subject per row.
# Fill between the detected edges to preserve neutral highlights in the glasses and shirt.
for y in range(photo.height):
    foreground = []
    for x in range(photo.width):
        channels = photo_pixels[x, y]
        if min(channels) < 175 or max(channels) - min(channels) > 15:
            foreground.append(x)
    if foreground:
        mask_draw.line((foreground[0], y, foreground[-1], y), fill=255)
crop = (0,68,768,768)
ink_source = gray.point(lambda l: min(255, round(255 * (l/255)**.69 + 13 * (l/255))))
cutout = Image.merge("LA", (ink_source, mask)).crop(crop)
cutout.save(art / "portrait-source.webp", lossless=True)
pixels = cutout.load()
for width, name in [(768,"portrait"),(656,"portrait-medium"),(384,"portrait-small")]:
    height = round(width * cutout.height / cutout.width)
    # Match the canvas lattice and supersample to avoid rounding small dots up.
    supersample = 4
    dots = Image.new("L", (width * supersample, height * supersample))
    draw = ImageDraw.Draw(dots)
    step = max(3, width / 200)
    angle = math.radians(23)
    cosine, sine = math.cos(angle), math.sin(angle)
    first_row = math.floor(-width * sine / step)
    last_row = math.ceil(height * cosine / step)
    last_column = math.ceil((width * cosine + height * sine) / step)
    for row in range(first_row, last_row + 1):
        v = row * step
        for col in range(last_column + 1):
            u = col * step
            x, y = u * cosine - v * sine, u * sine + v * cosine
            if not (0 <= x < width and 0 <= y < height):
                continue
            lum, alpha = pixels[int(x * cutout.width / width), int(y * cutout.height / height)]
            edge = abs(x/width - .5)*2
            grain = .006 * math.sin(x*.061+y*.038) + .004 * math.sin(x*.14-y*.088)
            fade = max(0, min(1, (1-y/height-.27*edge**2+grain)/(.22+.23*edge)))
            ink = ((1-lum/255)**1.22) * alpha/255 * fade
            radius = step * .65 * math.sqrt(ink)
            if radius > .21:
                bounds = (x - radius, y - radius, x + radius, y + radius)
                draw.ellipse(tuple(round(value * supersample) for value in bounds), fill=255)
    alpha = dots.resize((width, height), Image.Resampling.BOX)
    alpha = alpha.point(lambda value: round(round(value * 31 / 255) * 255 / 31))
    silhouette = cutout.getchannel("A").resize((width, height), Image.Resampling.BOX)
    alpha = ImageChops.multiply(alpha, silhouette)
    print_ink = Image.new("RGBA", (width, height), (16, 16, 16, 0))
    print_ink.putalpha(alpha)
    print_ink.save(art / f"{name}.webp", lossless=True, method=6)

reference = Image.open(source / "Minimal Swiss portfolio showcase-3.png").convert("RGB")
for name, box in {"cnc": (64,346,725,737), "procurement": (762,346,1423,737)}.items():
    cover = reference.crop(box)
    cover.save(art / f"{name}.webp", quality=90)
    cover.resize((384,227), Image.Resampling.LANCZOS).save(art / f"{name}-small.webp", quality=87)
