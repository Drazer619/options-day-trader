"""Draws the PhyQuest launcher icon (atom with a lightning spark) with Pillow."""
import math
from PIL import Image, ImageDraw


def make_icon(path, size=192, bg=(91, 75, 219)):
    S = size * 4
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=S // 4, fill=bg + (255,))
    d.rounded_rectangle([0, int(S * 0.78), S - 1, S - 1], radius=S // 4, fill=tuple(int(c * 0.74) for c in bg) + (255,))
    d.rectangle([0, int(S * 0.78), S - 1, int(S * 0.86)], fill=tuple(int(c * 0.74) for c in bg) + (255,))
    d.rounded_rectangle([0, 0, S - 1, int(S * 0.86)], radius=S // 4, fill=bg + (255,))
    c = S / 2
    w = S * 0.028
    for ang in (0, 60, 120):
        pts = []
        for t in range(0, 361, 3):
            a = math.radians(t)
            x, y = 0.36 * S * math.cos(a), 0.14 * S * math.sin(a)
            r = math.radians(ang)
            pts.append((c + x * math.cos(r) - y * math.sin(r), c * 0.95 + x * math.sin(r) + y * math.cos(r)))
        d.line(pts, fill=(255, 255, 255, 255), width=int(w), joint="curve")
    r = S * 0.1
    d.ellipse([c - r, c * 0.95 - r, c + r, c * 0.95 + r], fill=(255, 176, 32, 255))
    for ang, col in ((20, (43, 182, 115)), (200, (239, 68, 68))):
        a = math.radians(ang)
        ex, ey = c + 0.36 * S * math.cos(a) * 0.98, c * 0.95 + 0.14 * S * math.sin(a)
        er = S * 0.045
        d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=col + (255,))
    im = im.resize((size, size), Image.LANCZOS)
    im.save(path, optimize=True)


if __name__ == "__main__":
    import sys
    make_icon(sys.argv[1] if len(sys.argv) > 1 else "icon.png", int(sys.argv[2]) if len(sys.argv) > 2 else 192)
