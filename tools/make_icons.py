#!/usr/bin/env python3
"""Generate PWA icons + OG image for showcase.aidodo.kr (no external deps)."""
from PIL import Image, ImageDraw, ImageFont
import os, math

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "icons")
os.makedirs(OUT, exist_ok=True)

GREEN_TOP = (18, 104, 93)
GREEN_BOT = (10, 70, 62)
GREEN = (14, 91, 82)
PAPER = (251, 250, 247)
INK = (20, 31, 28)
GOLD = (166, 121, 43)

def sparkle(draw, cx, cy, r, fill=(255, 255, 255, 255)):
    k = 0.215
    pts = [
        (cx, cy - r),
        (cx + r * k, cy - r * k),
        (cx + r, cy),
        (cx + r * k, cy + r * k),
        (cx, cy + r),
        (cx - r * k, cy + r * k),
        (cx - r, cy),
        (cx - r * k, cy - r * k),
    ]
    draw.polygon(pts, fill=fill)

def icon(size, radius_ratio=0.0, star_ratio=0.30, ss=4):
    """Full-bleed teal tile with a white sparkle. Drawn supersampled."""
    S = size * ss
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # vertical gradient
    for y in range(S):
        t = y / max(1, S - 1)
        c = tuple(int(GREEN_TOP[i] + (GREEN_BOT[i] - GREEN_TOP[i]) * t) for i in range(3)) + (255,)
        d.line([(0, y), (S, y)], fill=c)
    if radius_ratio:
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * radius_ratio), fill=255)
        img.putalpha(mask)
    sparkle(d, S / 2, S / 2, S * star_ratio)
    return img.resize((size, size), Image.LANCZOS)

def save(img, name):
    p = os.path.join(OUT, name)
    img.save(p, optimize=True)
    print(name, img.size, os.path.getsize(p) // 1024, "KB")

save(icon(192), "icon-192.png")
save(icon(512), "icon-512.png")
save(icon(512, star_ratio=0.245), "icon-512-maskable.png")
save(icon(180, star_ratio=0.30), "apple-touch-icon-180.png")
save(icon(32), "favicon-32.png")

# ───── OG image 1200x630 ─────
W, H = 1200, 630
og = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(og)

# soft top wash
for y in range(360):
    a = 1 - y / 360
    c = (int(PAPER[0] + (231 - PAPER[0]) * a * 0.6),
         int(PAPER[1] + (240 - PAPER[1]) * a * 0.6),
         int(PAPER[2] + (236 - PAPER[2]) * a * 0.6))
    d.line([(0, y), (W, y)], fill=c)

KR = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"

# faint watermark sparkle, right
wm = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sparkle(ImageDraw.Draw(wm), 1010, 300, 210, fill=(14, 91, 82, 18))
sparkle(ImageDraw.Draw(wm), 1010, 300, 96, fill=(166, 121, 43, 16))
og = Image.alpha_composite(og.convert("RGBA"), wm).convert("RGB")
d = ImageDraw.Draw(og)

# brand mark
bx, by, bs = 80, 70, 52
d.rounded_rectangle([bx, by, bx + bs, by + bs], radius=16, fill=GREEN)
sparkle(d, bx + bs / 2, by + bs / 2, bs * 0.31)
d.text((bx + bs + 16, by + 9), "SHOWCASE", font=ImageFont.truetype(KR, 25), fill=INK, stroke_width=1, stroke_fill=INK)
d.text((bx + bs + 16 + 162, by + 13), "AIDODO", font=ImageFont.truetype(KR, 17), fill=(120, 131, 127))

h1 = ImageFont.truetype(KR, 66)
h2 = ImageFont.truetype(KR, 56)
small = ImageFont.truetype(KR, 25)

d.text((78, 196), "나는 메모만 한다.", font=h1, fill=INK, stroke_width=1, stroke_fill=INK)
d.text((78, 288), "뒤에서 일하는 건", font=h2, fill=(70, 82, 78))
d.text((78, 362), "쇼케이스가 한다.", font=h2, fill=GREEN, stroke_width=1, stroke_fill=GREEN)
d.text((80, 476), "한 줄이면 됩니다. 쇼케이스가 태그와 시간축으로 정리합니다.", font=small, fill=(126, 135, 131))

d.text((80, H - 64), "showcase.aidodo.kr  ·  주식회사 케이알시스 (KRSYS Inc.)", font=ImageFont.truetype(KR, 21), fill=(154, 163, 159))
p = os.path.join(OUT, "og-1200x630.png")
og.save(p, optimize=True)
print("og-1200x630.png", og.size, os.path.getsize(p) // 1024, "KB")
