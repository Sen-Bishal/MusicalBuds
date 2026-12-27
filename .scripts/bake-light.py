"""Bakes the app's out-of-focus backgrounds into one small picture per colour field.
Run from the repo root: python -X utf8 .scripts/bake-light.py
The phone then draws a single still image instead of tinting and moving five large ones."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'mobile/assets/light'
W, H = 300, 420
rng = np.random.default_rng(7)
PURPLE, TEAL, RED, AMBER, PAPER = '7E6DAD', '1DABB6', 'E24A52', 'FAB211', 'FFFFFF'

def lift(c, by=0.0):
    v = np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)
    return v + (255 - v) * by

def bar(h, blur):
    m = Image.new('L', (360, 900), 0)
    ImageDraw.Draw(m).rounded_rectangle((105, (900 - h) / 2, 255, (900 + h) / 2), radius=55, fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur))

KEY = {'near': bar(640, 16), 'mid': bar(620, 30), 'far': bar(560, 50)}
# image, x, y, width, height (shares of the field), opacity
SPOTS = [('far', -0.3, -0.2, 0.95, 1.7, 0.62), ('far', 0.5, -0.12, 1.0, 1.7, 0.72), ('mid', 0.04, 0.2, 0.62, 1.6, 0.34), ('mid', 0.66, 0.16, 0.56, 1.6, 0.5), ('near', 0.4, 0.34, 0.42, 1.5, 0.3)]

def mask(img, x, y, w, h):
    m = Image.new('L', (W, H), 0)
    m.paste(KEY[img].resize((round(w * W), round(h * H)), Image.LANCZOS), (round(x * W), round(y * H)))
    return np.asarray(m, float)[..., None] / 255

def grain(a):  # hides banding
    return np.clip(a + rng.uniform(-1.1, 1.1, a.shape[:2] + (1,)), 0, 255).astype('uint8')

def field(name, base, glow, strength=1.0):
    y, x = np.mgrid[0:H, 0:W].astype(float)
    ex, ey = 0.6 * W, 0.7 * H
    t = np.clip((x * ex + y * ey) / (ex * ex + ey * ey), 0, 1)[..., None]
    a = base[0] * (1 - t) + base[1] * t
    for (img, *box, o), c in zip(SPOTS, glow):
        m = mask(img, *box) * o * strength
        a = a * (1 - m) + c * m
    p = f'{OUT}/{name}.jpg'
    Image.fromarray(grain(a)).save(p, quality=93, subsampling=0)
    lum = (np.where(a / 255 <= .03928, a / 255 / 12.92, ((a / 255 + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722]).sum(-1)
    print(p, os.path.getsize(p) // 1024, 'KB', 'worst contrast: black %.1f, white %.1f' % ((lum.min() + .05) / .05, 1.05 / (lum.max() + .05)))

field('guitar', (lift(AMBER, .34), lift(AMBER)), [lift(AMBER, .7), lift(RED), lift(PAPER), lift(RED, .2), lift(PAPER)])
field('keys', (lift(TEAL, .34), lift(TEAL)), [lift(TEAL, .7), lift(PURPLE, .12), lift(PAPER), lift(PURPLE, .3), lift(PAPER)])
field('western', (lift(RED, .34), lift(RED, .08)), [lift(RED, .7), lift(AMBER), lift(PAPER), lift(AMBER, .3), lift(PAPER)])
field('indian', (lift(PURPLE, .42), lift(PURPLE, .16)), [lift(PURPLE, .7), lift(RED, .12), lift(PAPER), lift(TEAL, .1), lift(PAPER)])
field('all', (lift(PAPER), lift(PAPER)), [lift(AMBER, .15), lift(PURPLE, .1), lift(PAPER), lift(RED, .15), lift(PAPER)], .8)

# Evening: the stage lights are down. Dark enough that white text reads anywhere on it.
NIGHT = np.array([13., 12., 17.])
def low(c, by): return lift(c) * by + NIGHT * (1 - by)
for name, c, other in (('guitar', AMBER, RED), ('keys', TEAL, PURPLE), ('western', RED, AMBER), ('indian', PURPLE, RED), ('all', PURPLE, TEAL)):
    field(name + '-evening', (low(c, .2), NIGHT), [low(c, .5), low(other, .42), low(c, .6), low(other, .5), low(c, .55)], .95)

# White pages: one faint colour that dies away downwards. White on clear, tinted in the app.
a = np.zeros((H, W, 1))
for img, *box, o in SPOTS[:2]:
    m = mask(img, *box) * o * .42
    a = a + m * (1 - a)
fade = np.interp(np.linspace(0, 1, H), [0, .35, .7, 1], [1, .5, .12, 0])[:, None, None]
im = Image.new('RGBA', (W, H), (255, 255, 255, 0))
im.putalpha(Image.fromarray(grain(a * fade * 255)[..., 0]))
im.save(f'{OUT}/wash.png', optimize=True)
print('wash', os.path.getsize(f'{OUT}/wash.png') // 1024, 'KB')
