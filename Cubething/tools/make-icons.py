# Builds every app icon and in-app logo from the two source logos in tools/logo/.
# Run: python3 tools/make-icons.py   (needs Pillow)
import os
from collections import deque
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
dark = Image.open(os.path.join(HERE, 'logo', 'logo-dark.png')).convert('RGBA')    # cube on dark blue
light = Image.open(os.path.join(HERE, 'logo', 'logo-light.png')).convert('RGBA')  # cube on white

# Cube with a see-through background: flood-fill the white from the edges, so the white
# stickers (walled in by the black body) stay white.
def cutout(img):
    img = img.copy(); px = img.load(); w, h = img.size
    seen = bytearray(w * h); q = deque()
    for x in range(w): q.append((x, 0)); q.append((x, h - 1))
    for y in range(h): q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]: continue
        r, g, b, a = px[x, y]
        if min(r, g, b) < 200: continue
        seen[y * w + x] = 1
        # soften the anti-aliased rim
        px[x, y] = (r, g, b, 0 if min(r, g, b) > 238 else int(255 * (255 - min(r, g, b)) / 55))
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return img.crop(img.getbbox())

cube = cutout(light)

def gradient(size):
    a, b = (22, 28, 62), (38, 50, 122)  # sampled from the dark logo's corners
    g = Image.new('RGBA', (size, size)); d = ImageDraw.Draw(g)
    for i in range(2 * size):
        t = i / (2 * size - 1); c = tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3)) + (255,)
        d.line([(i, 0), (0, i)], fill=c)
    return g

def on(bg, img, frac):
    size = bg.size[0]; c = img.copy(); s = frac * size / max(c.size)
    c = c.resize((max(1, round(c.size[0] * s)), max(1, round(c.size[1] * s))), Image.LANCZOS)
    bg = bg.copy(); bg.alpha_composite(c, ((size - c.size[0]) // 2, (size - c.size[1]) // 2)); return bg

res = os.path.join(ROOT, 'app', 'src', 'main', 'res')
DPI = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for name, k in DPI.items():
    d = os.path.join(res, 'mipmap-' + name); os.makedirs(d, exist_ok=True)
    dark.resize((round(48 * k),) * 2, Image.LANCZOS).save(os.path.join(d, 'ic_launcher.png'))
    n = round(108 * k)  # adaptive icon layers; the cube stays inside the 66dp safe circle
    gradient(n).save(os.path.join(d, 'ic_launcher_bg.png'))
    on(Image.new('RGBA', (n, n), (0, 0, 0, 0)), cube, 0.52).save(os.path.join(d, 'ic_launcher_fg.png'))

web = os.path.join(ROOT, 'web')
os.makedirs(os.path.join(web, 'img'), exist_ok=True)
dark.resize((512, 512), Image.LANCZOS).save(os.path.join(web, 'icon-512.png'))
dark.resize((256, 256), Image.LANCZOS).save(os.path.join(web, 'img', 'logo-dark.png'))
light.resize((256, 256), Image.LANCZOS).save(os.path.join(web, 'img', 'logo-light.png'))
cube.thumbnail((256, 256), Image.LANCZOS); cube.save(os.path.join(web, 'img', 'logo-cube.png'))
print('icons written')
