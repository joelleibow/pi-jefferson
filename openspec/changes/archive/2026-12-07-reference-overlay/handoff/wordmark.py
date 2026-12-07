"""The "jefferson" wordmark as pixel lettering: a heavy rounded lowercase like the painting's, the
four-point star cut out of the "o", and every column coloured along the frame's gradient.

One glyph grid, drawn two ways: half blocks (square pixels) and sextants (half the width, a little
taller). Each cell holds one colour on a clear background, so the sextant's two-colour limit never
bites here.
"""
import json, sys
sys.path.insert(0, ".")
from blocks import cells, sgr

STOPS = ["#fd3064", "#f41cb0", "#a41eff"]
# Where each stop sits along the word. The painting reaches its magenta at the second "e" and turns
# purple from there, so the middle stop sits where that "e" begins, not halfway.
STOP_AT = [0.0, 0.41, 1.0]
ASC, XH, DESC = 3, 7, 2  # ascender, x-height and descender rows

# Drawn from the painting's letters (wordmark-letters.png, traced by trace-wordmark.py): stems are
# 43% of the x-height, so 3 pixels at an x-height of 7; bowls are round, terminals flat, and the
# "o" is a disc with the four-point star cut out of it.
GLYPHS = {
    "j": ["..###", "..###", ".....",
          "..###", "..###", "..###", "..###", "..###", "..###", "#####",
          "#####", "####."],
    "e": ["", "", "",
          "..#####..", ".#######.", "###...###", "#########", "###......", ".########", "..######."],
    "f": ["..####", ".#####", ".###..",
          "#####.", "#####.", ".###..", ".###..", ".###..", ".###..", ".###.."],
    "r": ["", "", "",
          "###.##", "######", "######", "####..", "###...", "###...", "###..."],
    "s": ["", "", "",
          ".######", "#######", "####...", ".#####.", "...####", "#######", "######."],
    "o": ["", "", "",
          "..#####..", ".###.###.", "###...###", "##.....##", "###...###", ".###.###.", "..#####.."],
    "n": ["", "", "",
          "..#####..", ".#######.", "####.####", "###...###", "###...###", "###...###", "###...###"],
}

# Pairs set closer than the one-column gap: the "f"'s crossbar stops short of its hook, so the
# gap after it already holds an empty column.
KERN = {"fe": 0, "ff": 0}

def word(text, gap=1):
    height = ASC + XH + DESC
    columns = []
    for k, ch in enumerate(text):
        g = GLYPHS[ch]
        w = max(len(r) for r in g if r)
        rows = [(g[i] if i < len(g) and g[i] else "." * w).ljust(w, ".") for i in range(height)]
        for x in range(w):
            columns.append([rows[y][x] for y in range(height)])
        if k < len(text) - 1:
            for _ in range(KERN.get(text[k:k + 2], gap)): columns.append(["."] * height)
    return ["".join(col[y] for col in columns) for y in range(height)]

def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def along(t):
    s = [hexrgb(h) for h in STOPS]
    t = min(1.0, max(0.0, t))
    i = max(k for k in range(len(STOP_AT) - 1) if STOP_AT[k] <= t)
    f = (t - STOP_AT[i]) / (STOP_AT[i + 1] - STOP_AT[i])
    return tuple(round(s[i][k] + (s[i + 1][k] - s[i][k]) * f) for k in range(3))

def render(grid, kind, out):
    pw, ph = {"half": (1, 2), "sextant": (2, 3), "quad": (2, 2)}[kind]
    w = len(grid[0])
    w += (-w) % pw
    rows = [r.ljust(w, ".") for r in grid]
    while len(rows) % ph: rows.append("." * w)
    # one colour per cell: the gradient at the cell's column
    cols = w // pw
    px = [[None if c == "." else along((x // pw) / max(1, cols - 1)) for x, c in enumerate(r)] for r in rows]
    out_rows = cells(px, pw, ph, kind)
    open(out + ".ans", "w").write(sgr(out_rows))
    json.dump({"width": max(len(r) for r in out_rows), "height": len(out_rows), "rows": out_rows}, open(out + ".json", "w"))
    print(out, max(len(r) for r in out_rows), "x", len(out_rows))

if __name__ == "__main__":
    grid = word("jefferson")
    open("wordmark.txt", "w").write("\n".join(grid) + "\n")
    for kind in ("half", "sextant"):
        render(grid, kind, f"art/wordmark-{kind}")
