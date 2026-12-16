"""Ninja Adventure zemin tileset'inden 8-komşu (blob) autotile tablosu cikarir."""
from PIL import Image

def is_in(px, ins):
    r, g, b, a = px
    if a < 128: return False
    return min(abs(r-c[0])+abs(g-c[1])+abs(b-c[2]) for c in ins) < 40

def region_in(im, tx, ty, x0, y0, w, h, ins):
    n = 0; t = 0
    for i in range(x0, x0+w):
        for j in range(y0, y0+h):
            t += 1; n += is_in(im.getpixel((tx*16+i, ty*16+j)), ins)
    return n / t > 0.5

# sira: N, NE, E, SE, S, SW, W, NW (bit 0..7)
PTS = [(6,0,4,2),(13,0,3,3),(14,6,2,4),(13,13,3,3),(6,14,4,2),(0,13,3,3),(0,6,2,4),(0,0,3,3)]

def sig(im, tx, ty, ins):
    s = 0
    for i, (x, y, w, h) in enumerate(PTS):
        if region_in(im, tx, ty, x, y, w, h, ins): s |= 1 << i
    return s, region_in(im, tx, ty, 5, 5, 6, 6, ins)

def expected(mask):
    """mask: komsu doluluklari (bit sirasi PTS ile ayni). kenar icerde = komsu dolu, kose icerde = 3'u de dolu"""
    e = 0
    for i in range(8):
        if i % 2 == 0:
            if mask >> i & 1: e |= 1 << i
        else:
            a, b = (i-1) % 8, (i+1) % 8
            if (mask >> i & 1) and (mask >> a & 1) and (mask >> b & 1): e |= 1 << i
    return e

def build(path, cols, rows, ins, skip=()):
    im = Image.open(path).convert('RGBA')
    cands = []
    for ty in rows:
        for tx in cols:
            if (tx, ty) in skip: continue
            s, c = sig(im, tx, ty, ins)
            if c or s: cands.append((tx, ty, s))
    table = []
    for m in range(256):
        e = expected(m)
        best = min(cands, key=lambda t: (bin(t[2] ^ e).count('1'), 0 if t[2] == 255 else 1))
        table.append((best[0], best[1]))
    return table, cands

if __name__ == '__main__':
    t, c = build('/home/claude/dl/na/content/map/tileset_floor.png', range(0, 11), range(7, 11), [(211,134,95),(189,121,89)])
    print(len(c), 'aday')
    for tx, ty, s in c: print(tx, ty, format(s, '08b'))
    print(t[255], t[0], t[0b00011100], t[0b11000111])
