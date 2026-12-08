"""Render the PWA icons (public/icon-*.png) from the favicon design. Needs Pillow and a CJK font."""
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = sys.argv[1] if len(sys.argv) > 1 else "C:/Windows/Fonts/YuGothB.ttc"
GREEN = (16, 185, 129)

def icon(size: int, maskable: bool) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, size, size], fill=GREEN)  # full bleed; glyph inside the 80% safe zone
        fs = int(size * 0.42)
    else:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=size // 4, fill=GREEN)
        fs = int(size * 0.56)
    f = ImageFont.truetype(FONT, fs)
    d.text((size / 2, size / 2), "語", font=f, fill="white", anchor="mm")
    return img

for s in (192, 512):
    icon(s, False).save(f"public/icon-{s}.png")
icon(512, True).save("public/icon-maskable-512.png")
icon(180, True).convert("RGB").save("public/apple-touch-icon.png")
print("ok")
