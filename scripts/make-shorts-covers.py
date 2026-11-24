#!/usr/bin/env python3
"""Cover images (1080x1920) for the 5 Video 2 Shorts, in the same style as the 50-state Shorts covers (src/thumbnails/Thumbnail.tsx on
feat/short-1-vertical): same pictures (public/thumbnails), same layout numbers, Clash Display Bold. Pillow port of that template, because
the Remotion still needs a browser download. Usage: python3 scripts/make-shorts-covers.py   ->  thumbnails/video2-shorts/shortN-cover.jpg
Secret rule: no cover names Houston, Washington / DC or Miami (the check at the end enforces it). Numbers come from src/data/metros.json."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W, H = 1080, 1920
FONT = os.environ.get('CLASH_TTF', '/tmp/ClashDisplay-Bold.ttf')  # Clash Display Bold, made from public/fonts/fontshare/clash-display (wght 700)
_raw = json.load(open(os.path.join(ROOT, 'src/data/metros.json')))
_list = _raw if isinstance(_raw, list) else _raw.get('metros', list(_raw.values()))
metros = {m['rank']: m for m in _list}
k = lambda v: f"${v/1000:.1f}K".replace('.0K', 'K')
gap = metros[1]['buyingPower50k'] - metros[10]['buyingPower50k']
HEAD_TOP = {'man-amazed': .27, 'man-shocked': .37, 'man-thinking': .25, 'man-warning': .33, 'man-intense': .24, 'man-skeptical': .31, 'man-inviting': .30}
def man(f, cx, w, headY=900): return dict(file=f, cx=cx, w=w, cy=headY - HEAD_TOP[f] * w * 1.75 + w * 1.75 / 2)
GRAD = {'gold': ((255, 243, 196), (255, 211, 92), (240, 160, 16)), 'mint': ((228, 255, 242), (93, 245, 180), (18, 168, 108)), 'red': ((255, 225, 218), (255, 122, 102), (212, 52, 52))}
GLOW = {'gold': (255, 176, 32, 153), 'mint': (61, 240, 168, 140), 'red': (255, 92, 92, 140)}
SPECS = [
 dict(id=1, bg='bg-emerald', kicker='TWO CITIES', big=f'${gap:,}', bigSize=330, sub='apart on the same $50K', accent='red',
      layers=[dict(file='obj-coins', cx=810, cy=1340, w=760, glow=(255, 176, 32, 89)), man('man-skeptical', 450, 1250)]),
 dict(id=2, bg='bg-navy-gold', kicker='A $50,000 SALARY', big='$50K?', bigSize=300, sub="isn't worth $50,000", accent='red', layers=[man('man-warning', 540, 1480, 820)]),
 dict(id=3, bg='bg-navy-gold', kicker='NEW YORK', strike='$50K', big=k(metros[8]['buyingPower50k']), bigSize=380, sub='is what $50K really buys', accent='red', layers=[man('man-shocked', 540, 1300)]),
 dict(id=4, bg='bg-emerald', kicker='PHOENIX', big='#5', bigSize=450, sub='of 10 for your $50K', accent='gold',
      layers=[dict(file='obj-question', cx=870, cy=1330, w=700, glow=(255, 176, 32, 89)), man('man-thinking', 430, 1250)]),
 dict(id=5, bg='bg-navy-gold', kicker='ATLANTA', big=k(metros[2]['buyingPower50k']), bigSize=400, sub='is exactly $50K here', accent='mint',
      layers=[dict(file='obj-money-tower', cx=870, cy=1330, w=700, glow=(61, 240, 168, 77)), man('man-amazed', 430, 1250)]),
]
if not os.path.exists(FONT):  # make Clash Display Bold from the repo's variable woff2 (needs: pip install fonttools brotli)
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    _f = instancer.instantiateVariableFont(TTFont(os.path.join(ROOT, 'public/fonts/fontshare/clash-display/ClashDisplay-Variable.woff2')), {'wght': 700})
    _f.flavor = None; FONT = '/tmp/ClashDisplay-Bold.ttf'; _f.save(FONT)
font = lambda s: ImageFont.truetype(FONT, int(round(s)))
fit = lambda chars, size, em, mx=960: min(size, mx / (em * chars))
def pic(n): return Image.open(os.path.join(ROOT, 'public/thumbnails', n + '.jpg')).convert('RGB')
def radial(w, h, rgba, fall=0.65):  # soft ellipse: colour at the centre, transparent at `fall` of the radius
    yy, xx = [a.astype('float32') for a in __import__('numpy').mgrid[0:h, 0:w]]
    np = __import__('numpy'); d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    a = np.clip(1 - d / fall, 0, 1) * rgba[3]
    out = np.zeros((h, w, 4), 'uint8'); out[..., 0], out[..., 1], out[..., 2], out[..., 3] = rgba[0], rgba[1], rgba[2], a.astype('uint8')
    return Image.fromarray(out, 'RGBA')
def over(base, layer, xy):
    base.alpha_composite(layer, (int(xy[0]), int(xy[1])), ) if xy[0] >= 0 and xy[1] >= 0 else base.alpha_composite(layer.crop((max(0, -int(xy[0])), max(0, -int(xy[1])), layer.width, layer.height)), (max(0, int(xy[0])), max(0, int(xy[1]))))
def spaced(d, xy, text, f, fill, track):
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill); x += d.textlength(ch, font=f) + track
def spaced_w(d, text, f, track): return sum(d.textlength(c, font=f) + track for c in text) - track

def render(t):
    img = pic(t['bg']); s = max(W / img.width, H / img.height); img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    img = img.crop(((img.width - W) // 2, (img.height - H) // 2, (img.width - W) // 2 + W, (img.height - H) // 2 + H))
    img = ImageEnhance.Color(ImageEnhance.Brightness(img).enhance(.95)).enhance(1.2).convert('RGBA')
    wash = radial(W, 760, GLOW[t['accent']][:3] + (int(255 * .5),), fall=0.72); img.alpha_composite(wash, (0, 220))
    for l in t['layers']:
        h = int(l['w'] * 1.75); top = l['cy'] - h / 2
        if l.get('glow'): g = radial(int(l['w'] * 1.2), int(h * .6), l['glow']); over(img, g, (l['cx'] - l['w'] * .6, top + h * .2))
        p = pic(l['file']).resize((int(l['w']), h), Image.LANCZOS)
        box = (int(l['cx'] - l['w'] / 2), int(top)); rgb = img.convert('RGB')
        canvas = Image.new('RGB', (W, H), (0, 0, 0)); canvas.paste(p, box)  # black outside -> screen leaves the scene unchanged
        scr = ImageChops.screen(rgb, canvas); img = scr.convert('RGBA')
    # top and bottom shading
    import numpy as np
    ys = np.arange(H) / H; a = np.where(ys < .26, .6 * (1 - ys / .26), np.where(ys < .66, 0, .92 * (ys - .66) / .34))
    sh = np.zeros((H, W, 4), 'uint8'); sh[..., 0], sh[..., 1], sh[..., 2] = 3, 10, 22; sh[..., 3] = (a[:, None] * 255).astype('uint8')
    img.alpha_composite(Image.fromarray(sh, 'RGBA'))
    d = ImageDraw.Draw(img, 'RGBA'); acc = t['accent']
    # row 1: kicker pill (+ struck-through number)
    fk = font(50); tw = spaced_w(d, t['kicker'], fk, 7); pw, ph = tw + 76 + 6, 94
    sw_ = 0; fs = font(120)
    if t.get('strike'): sw_ = d.textlength(t['strike'], font=fs)
    gapx = 34 if t.get('strike') else 0; rowW = pw + gapx + sw_; x0 = (W - rowW) / 2; y0 = 290
    rowH = 144 if t.get('strike') else ph; py = y0 + (rowH - ph) / 2 + (8 if t.get('strike') else 0)
    d.rounded_rectangle([x0, py, x0 + pw, py + ph], radius=ph / 2, fill=(3, 10, 22, 184), outline=GLOW[acc], width=3)
    spaced(d, (x0 + 3 + 38, py + 22), t['kicker'], fk, (255, 217, 211) if acc == 'red' else (232, 238, 247), 7)
    if t.get('strike'):
        sx = x0 + pw + gapx; sy = y0 - 4
        d.text((sx + 0, sy + 6), t['strike'], font=fs, fill=(0, 0, 0, 150)); d.text((sx, sy), t['strike'], font=fs, fill=(255, 138, 122))
        d.line([(sx - 14, sy + 95), (sx + sw_ + 14, sy + 60)], fill=(255, 59, 59), width=14)
    by = y0 + rowH + (-4 if t.get('strike') else 20)
    # big number: glow, dark outline, gradient fill
    size = fit(len(t['big']), t['bigSize'], .7); fb = font(size); bw = d.textlength(t['big'], font=fb); bx = (W - bw) / 2
    bb = d.textbbox((0, 0), t['big'], font=fb); th = bb[3] - bb[1]
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow); gd.text((bx, by + 14), t['big'], font=fb, fill=GLOW[acc]); glow = glow.filter(ImageFilter.GaussianBlur(20)); img.alpha_composite(glow)
    d = ImageDraw.Draw(img, 'RGBA')
    d.text((bx, by), t['big'], font=fb, fill=(4, 16, 31), stroke_width=int(size * .05), stroke_fill=(4, 16, 31))
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).text((bx, by), t['big'], font=fb, fill=255)
    top_, bot_ = by + bb[1], by + bb[3]; c0, c1, c2 = GRAD[acc]
    gr = np.zeros((H, W, 3), 'uint8')
    for yy in range(max(0, int(top_) - 2), min(H, int(bot_) + 3)):
        u = min(1, max(0, (yy - top_) / max(1, bot_ - top_)))
        c = [c0[i] + (c1[i] - c0[i]) * u / .4 for i in range(3)] if u < .4 else [c1[i] + (c2[i] - c1[i]) * (u - .4) / .6 for i in range(3)]
        gr[yy, :] = [int(v) for v in c]
    img.paste(Image.fromarray(gr, 'RGB'), (0, 0), mask); d = ImageDraw.Draw(img, 'RGBA')
    sy2 = by + size * (1.0) + 10
    ss = fit(len(t['sub']), 70, .56); fsub = font(ss); sw2 = d.textlength(t['sub'], font=fsub)
    d.text(((W - sw2) / 2, sy2 + 6), t['sub'], font=fsub, fill=(2, 8, 18, 200), stroke_width=7, stroke_fill=(2, 8, 18, 120))
    d.text(((W - sw2) / 2, sy2), t['sub'], font=fsub, fill=(255, 255, 255), stroke_width=5, stroke_fill=(4, 16, 31))
    # watermark row
    wm = Image.open(os.path.join(ROOT, 'public/watermark/payranked-watermark.png')).convert('RGBA').resize((100, 100), Image.LANCZOS)
    fw = font(52); tw2 = spaced_w(d, 'PAYRANKED', fw, 8); tot = 100 + 20 + tw2; wx = (W - tot) / 2
    img.alpha_composite(wm, (int(wx), 1610)); spaced(d, (wx + 120, 1610 + 22), 'PAYRANKED', fw, (232, 238, 247), 8)
    return img.convert('RGB')

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'thumbnails/video2-shorts'), exist_ok=True)
    only = [int(a) for a in sys.argv[1:]]
    for t in SPECS:
        if only and t['id'] not in only: continue
        text = ' '.join(str(v) for k_, v in t.items() if k_ in ('kicker', 'strike', 'big', 'sub')).lower()
        assert not any(w in text for w in ('houston', 'washington', 'miami', ' dc')), f'secret word on cover {t["id"]}'
        render(t).save(os.path.join(ROOT, f'thumbnails/video2-shorts/short{t["id"]}-cover.jpg'), quality=95)
        print('wrote short', t['id'])
