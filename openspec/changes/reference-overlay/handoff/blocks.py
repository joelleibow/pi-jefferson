import json, sys
from PIL import Image, ImageEnhance
from itertools import combinations

def grid(src, cols, kind, sat=1.4, con=1.15, colors=0, gamma=1.0):
    pw, ph = {"sextant": (2, 3), "quad": (2, 2), "half": (1, 2)}[kind]
    gw = cols * pw
    # cell is about twice as tall as wide; a sub-pixel is (1/pw) wide and (2/ph) tall in cell widths
    aspect = (2 / ph) / (1 / pw)
    gh = round(gw * src.height / src.width / aspect)
    gh += (-gh) % ph
    small = src.resize((gw, gh), Image.LANCZOS)
    alpha = small.getchannel("A")
    rgb = small.convert("RGB")
    rgb = ImageEnhance.Color(rgb).enhance(sat)
    rgb = ImageEnhance.Contrast(rgb).enhance(con)
    if gamma != 1.0:
        rgb = rgb.point(lambda v: round(255 * (v / 255) ** gamma))
    if colors:
        opaque = [rgb.getpixel((x, y)) for y in range(gh) for x in range(gw) if alpha.getpixel((x, y)) >= 128]
        sample = Image.new("RGB", (len(opaque), 1)); sample.putdata(opaque)
        pal = sample.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        rgb = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGB")
    px = [[(rgb.getpixel((x, y)) if alpha.getpixel((x, y)) >= 128 else None) for x in range(gw)] for y in range(gh)]
    return px, pw, ph

def d2(a, b):
    if a is None and b is None: return 0
    if a is None or b is None: return 10 ** 7
    return (a[0] - b[0]) ** 2 * 3 + (a[1] - b[1]) ** 2 * 4 + (a[2] - b[2]) ** 2 * 2

SEXT_SPECIAL = {0: " ", 63: "█", 21: "▌", 42: "▐"}
def sextant(n):
    if n in SEXT_SPECIAL: return SEXT_SPECIAL[n]
    i = n - 1 - (n > 21) - (n > 42)
    return chr(0x1FB00 + i)
QUAD = {0: " ", 15: "█", 1: "▘", 2: "▝", 4: "▖", 8: "▗", 3: "▀", 12: "▄", 5: "▌", 10: "▐", 9: "▚", 6: "▞", 7: "▛", 11: "▜", 13: "▙", 14: "▟"}
HALF = {0: " ", 3: "█", 1: "▀", 2: "▄"}

def cells(px, pw, ph, kind):
    rows = []
    for cy in range(len(px) // ph):
        row = []
        for cx in range(len(px[0]) // pw):
            sub = [px[cy * ph + j][cx * pw + i] for j in range(ph) for i in range(pw)]
            cand = list({s for s in sub})
            if len(cand) == 1:
                c = cand[0]
                row.append([" ", None, None] if c is None else ["█", "#%02x%02x%02x" % c, None])
                continue
            best = None
            for a, b in combinations(cand, 2):
                cost = sum(min(d2(s, a), d2(s, b)) for s in sub)
                if best is None or cost < best[0]: best = (cost, a, b)
            _, a, b = best
            if a is None: a, b = b, a  # the fg is always a colour; a transparent one stays bg
            bits = 0
            for k, s in enumerate(sub):
                if d2(s, a) <= d2(s, b): bits |= 1 << k
            full = (1 << len(sub)) - 1
            ch = {"sextant": sextant, "quad": QUAD.get, "half": HALF.get}[kind](bits)
            fg = "#%02x%02x%02x" % a
            bg = None if b is None else "#%02x%02x%02x" % b
            if bits == full: bg = None
            row.append([ch, fg, bg])
        # trim trailing transparent cells
        while row and row[-1][0] == " " and row[-1][2] is None: row.pop()
        rows.append(row)
    while rows and not rows[0]: rows.pop(0)
    while rows and not rows[-1]: rows.pop()
    # trim common left margin
    left = min((next((i for i, c in enumerate(r) if not (c[0] == " " and c[2] is None)), len(r)) for r in rows if r), default=0)
    return [r[left:] for r in rows]

def sgr(rows):
    out = []
    for r in rows:
        line = ""
        for ch, fg, bg in r:
            if ch == " " and bg is None: line += "\x1b[0m "; continue
            h = lambda c: ";".join(str(int(c[k:k + 2], 16)) for k in (1, 3, 5))
            line += "\x1b[0m" + (f"\x1b[38;2;{h(fg)}m" if fg else "") + (f"\x1b[48;2;{h(bg)}m" if bg else "") + ch
        out.append(line + "\x1b[0m")
    return "\n".join(out) + "\n"

if __name__ == "__main__":
    src = Image.open(sys.argv[1]).convert("RGBA")
    out, cols, kind = sys.argv[2], int(sys.argv[3]), sys.argv[4]
    opts = json.loads(sys.argv[5]) if len(sys.argv) > 5 else {}
    px, pw, ph = grid(src, cols, kind, **opts)
    rows = cells(px, pw, ph, kind)
    open(out + ".ans", "w").write(sgr(rows))
    json.dump({"width": max(len(r) for r in rows), "height": len(rows), "rows": rows}, open(out + ".json", "w"))
    print(out, max(len(r) for r in rows), "x", len(rows))
