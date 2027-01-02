"""Seasonly mark v2 (AIN-220): four leaf-cut colour chips, one per season family.
Run `python3 mark.py` in this folder; it writes the SVG masters. Render with logo-design's render_png.py."""
SP, SU, AU, WI = "#8DBE4F", "#E88BA3", "#D9624F", "#2F4B6B"   # spring, summer, autumn, winter
CREAM = "#FFF7EC"
S, G, BIG, SMALL = 300, 40, 230, 26

def leaf(x, y, flip, col):
    tl, tr, br, bl = (SMALL, BIG, SMALL, BIG) if flip else (BIG, SMALL, BIG, SMALL)
    s = S
    return (f'<path fill="{col}" d="M{x+tl},{y} H{x+s-tr} A{tr},{tr} 0 0 1 {x+s},{y+tr} V{y+s-br} '
            f'A{br},{br} 0 0 1 {x+s-br},{y+s} H{x+bl} A{bl},{bl} 0 0 1 {x},{y+s-bl} V{y+tl} A{tl},{tl} 0 0 1 {x+tl},{y}Z"/>')

def mark(cols, scale=1.0):
    x0 = (1024 - (2 * S + G)) / 2
    x1 = x0 + S + G
    body = leaf(x0, x0, False, cols[0]) + leaf(x1, x0, True, cols[1]) + leaf(x0, x1, True, cols[2]) + leaf(x1, x1, False, cols[3])
    return f'<g transform="translate(512 512) scale({scale}) translate(-512 -512)">{body}</g>'

def svg(body, bg=None):
    r = f'<rect width="1024" height="1024" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{r}{body}</svg>'

COLS = [SP, SU, WI, AU]
files = {
    'logo.svg': svg(mark(COLS)),
    'icon.svg': svg(mark(COLS, 1.15), CREAM),
    'android-icon-foreground.svg': svg(mark(COLS, 0.78)),
    'android-icon-background.svg': svg('', CREAM),
    'android-icon-monochrome.svg': svg(mark(["#000"] * 4, 0.78)),
    'splash-icon.svg': svg(mark(COLS, 0.8)),
}
for n, c in files.items():
    open(n, 'w').write(c)
