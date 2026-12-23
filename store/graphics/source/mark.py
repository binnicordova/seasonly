# Seasonly mark: a fanned paint-chip deck (four chips = four seasons) on a riveted pivot.
CHIPS=[('#2F4B66',-39),('#8A3442',-13),('#E9A23B',13),('#FFFBF7',39)]
def fan(cx,cy,s,mono=None):
    w,h,r=150*s,330*s,30*s
    px,py=cx,cy+165*s
    o=[]
    for col,a in CHIPS:
        c=mono or col
        x=px-w/2; y=py-h
        if not mono:
            o.append(f'<rect transform="rotate({a} {px} {py})" x="{x+4*s}" y="{y+8*s}" width="{w}" height="{h}" rx="{r}" fill="#3a1a12" opacity=".18"/>')
        o.append(f'<rect transform="rotate({a} {px} {py})" x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>')
        if mono:
            o.append(f'<rect transform="rotate({a} {px} {py})" x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="none" stroke="#000" stroke-width="{14*s}" style="mix-blend-mode:normal" opacity="0"/>')
    rivet='#D9624F' if not mono else '#000'
    o.append(f'<circle cx="{px}" cy="{py-42*s}" r="{22*s}" fill="{rivet if not mono else "none"}"/>')
    return ''.join(o)
def svg(n,bg,body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{n}" height="{n}" viewBox="0 0 {n} {n}">'+(f'<rect width="{n}" height="{n}" fill="{bg}"/>' if bg else '')+body+'</svg>'
import sys
open('icon.svg','w').write(svg(1024,'#D9624F',fan(512,455,1.55)))
open('fg.svg','w').write(svg(1024,None,fan(512,462,1.08)))
open('bg.svg','w').write(svg(1024,'#D9624F',''))
open('fg.svg','w').write(svg(1024,None,fan(512,462,1.0)))
open('splash.svg','w').write(svg(1024,None,fan(512,455,1.55)))
# monochrome: black chips with white gap strokes (white later keyed to transparent)
def mono(cx,cy,s):
    w,h,r=150*s,330*s,30*s; px,py=cx,cy+165*s; o=[]
    for _,a in CHIPS:
        o.append(f'<rect transform="rotate({a} {px} {py})" x="{px-w/2}" y="{py-h}" width="{w}" height="{h}" rx="{r}" fill="#000" stroke="#fff" stroke-width="{18*s}" paint-order="stroke"/>')
    o.append(f'<circle cx="{px}" cy="{py-42*s}" r="{22*s}" fill="#fff"/>')
    return ''.join(o)
open('mono.svg','w').write(svg(1024,'#fff',mono(512,462,1.0)))
open('fav.svg','w').write(svg(1024,'#D9624F',fan(512,440,1.8)))
