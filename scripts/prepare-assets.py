"""Prepare the exact source portrait and isolated illustration crops supplied with the brief."""
from pathlib import Path
import math
import shutil
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps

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
outline = [(0,768),(0,724),(18,638),(24,624),(58,604),(108,582),(185,551),(232,526),
 (258,504),(277,485),(289,460),(269,432),(259,404),(251,381),(246,362),(236,348),
 (231,322),(230,291),(235,276),(243,272),(252,275),(253,238),(251,207),(251,176),
 (257,150),(268,128),(287,112),(324,100),(354,91),(387,83),(410,85),(429,90),
 (463,99),(490,111),(509,128),(519,149),(520,174),(523,199),(525,230),(522,253),
 (521,281),(530,279),(537,284),(539,304),(535,324),(527,345),(515,359),(505,357),
 (499,388),(490,415),(475,446),(462,470),(482,493),(499,515),(531,536),(584,551),
 (634,564),(686,583),(717,600),(729,621),(740,672),(750,718),(757,768)]
ImageDraw.Draw(mask).polygon(outline, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(1.6))
crop = (0,68,768,768)
ink_source = gray.point(lambda l: min(255, round(255 * (l/255)**.69 + 13 * (l/255))))
cutout = Image.merge("LA", (ink_source, mask)).crop(crop)
cutout.save(art / "portrait-source.webp", lossless=True)
pixels = cutout.load()
for width, name in [(768,"portrait"),(656,"portrait-medium"),(384,"portrait-small")]:
    height = round(width * cutout.height / cutout.width)
    dots = Image.new("RGBA",(width*2,height*2))
    draw = ImageDraw.Draw(dots)
    step = max(2.65, width / 236)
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
            radius = 2 * step * .65 * math.sqrt(ink)
            if radius > .27:
                draw.ellipse((x*2-radius,y*2-radius,x*2+radius,y*2+radius),fill=(16,16,16,255))
    alpha = dots.resize((width, height), Image.Resampling.LANCZOS).getchannel("A")
    alpha = alpha.point(lambda value: round(round(value * 31 / 255) * 255 / 31))
    print_ink = Image.new("RGBA", (width, height), (16, 16, 16, 0))
    print_ink.putalpha(alpha)
    print_ink.save(art / f"{name}.webp", lossless=True, method=6)

reference = Image.open(source / "Minimal Swiss portfolio showcase-3.png").convert("RGB")
for name, box in {"cnc": (64,346,725,737), "procurement": (762,346,1423,737)}.items():
    cover = reference.crop(box)
    cover.save(art / f"{name}.webp", quality=90)
    cover.resize((384,227), Image.Resampling.LANCZOS).save(art / f"{name}-small.webp", quality=87)
