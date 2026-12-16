"""Frederiksberg: Have + Bakke + Sondermarken, iki cag (nu / fortid).
Karakterler: . cim  p yol  w su  f sig gecit  h plato cimi  c kaya yuzu (tirmanilir)  C duz duvar/iskele (tirmanilmaz)
s merdiven  G kapali demir kapi  r asfalt  x yaya gecidi  k kaldirim  b kopru  B kapali kopru  m ekim topragi
F cit/cali (kati)  E harita kenari (kati)"""
import random
W, H = 96, 64

def grid(c): return [[c]*W for _ in range(H)]
def R(g, x0, y0, x1, y1, c):
    for y in range(max(0, y0), min(H, y1+1)):
        for x in range(max(0, x0), min(W, x1+1)): g[y][x] = c
def line(g, pts, c, wd=2):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1-x0), abs(y1-y0)) or 1
        for i in range(n+1):
            x = round(x0+(x1-x0)*i/n); y = round(y0+(y1-y0)*i/n)
            R(g, x, y, x+wd-1, y+wd-1, c)

PLAT = (58, 5, 85, 20)   # plato (Frederiksberg Bakke)

def base(g, era):
    R(g, 0, 0, W-1, H-1, '.')
    # plato
    x0, y0, x1, y1 = PLAT; R(g, x0, y0, x1, y1, 'h')
    R(g, x0, y1+1, x1, y1+3, 'c')                     # guney kaya yuzu (3 kat)
    # kenarlar
    R(g, 0, 0, W-1, 0, 'E'); R(g, 0, H-1, W-1, H-1, 'E'); R(g, 0, 0, 0, H-1, 'E'); R(g, W-1, 0, W-1, H-1, 'E')
    line(g, [(0, 44), (5, 44), (8, 41)], 'p')                    # batiya: Valby

def now():
    g = grid('.'); base(g, 'now')
    R(g, 1, 1, W-2, 2, 'r'); R(g, 1, 3, W-2, 3, 'k')                # Frederiksberg Runddel / Allé
    R(g, 44, 3, 49, 3, 'p'); line(g, [(46, 3), (46, 10), (30, 14), (14, 14), (8, 22), (8, 40), (20, 52), (40, 56), (56, 46)], 'p')
    line(g, [(46, 10), (55, 24), (56, 34), (56, 46)], 'p')
    line(g, [(30, 14), (30, 22)], 'p')
    # kanal halkasi (romantik ingiliz bahcesi) + ada
    for (cx, cy, rx, ry) in ((24, 32, 11, 8),):
        for y in range(H):
            for x in range(W):
                d = ((x-cx)/rx)**2 + ((y-cy)/ry)**2
                if 0.55 < d < 1.0: g[y][x] = 'w'
    line(g, [(13, 24), (6, 18), (4, 8)], 'w', 3)          # kuzeye uzanan kanal
    line(g, [(35, 34), (44, 38), (52, 36)], 'w', 2)       # doguya kanal
    R(g, 34, 30, 37, 31, 'B')                             # adaya kapali kopru (dogu)
    R(g, 18, 22, 19, 25, 'b')                             # kuzey kopru (adaya degil, dis halkaya)
    for x in (12, 13): R(g, x, 23, x, 24, 'b')
    # plato: saray + bahce; merdiven kapali
    R(g, 84, 21, 85, 23, 's'); R(g, 84, 21, 85, 21, 'G')
    R(g, 58, 21, 83, 23, 'C')                             # saray iskelesi: tirmanilamaz
    R(g, 66, 14, 77, 20, 'p'); R(g, 70, 8, 73, 13, 'p')
    # Roskildevej
    R(g, 58, 36, W-2, 38, 'r'); R(g, 58, 35, W-2, 35, 'k'); R(g, 58, 39, W-2, 39, 'k'); R(g, 72, 36, 74, 38, 'x')
    line(g, [(56, 34), (72, 34), (72, 35)], 'p'); line(g, [(73, 40), (73, 46), (80, 50)], 'p')
    R(g, 76, 44, 88, 54, 'p')                             # sarnic meydani
    R(g, 58, 24, 58, 34, 'F'); R(g, 59, 34, 71, 34, 'F'); R(g, 75, 34, W-2, 34, 'F')  # caliler
    m = 'm'; R(g, 66, 24, 67, 25, '.')
    return g

def past():
    g = grid('.'); base(g, 'past')
    line(g, [(46, 2), (46, 10), (30, 14), (14, 16), (10, 28), (18, 44), (36, 54), (60, 52), (80, 46)], 'p')
    line(g, [(46, 10), (56, 22), (62, 30)], 'p')
    # dere: kuzeyden gelip goleti besler; kirik baraj (30,31) yuzunden ada etrafi derin
    line(g, [(4, 4), (6, 16), (13, 24)], 'w', 3)
    for y in range(H):
        for x in range(W):
            d = ((x-24)/11)**2 + ((y-32)/8)**2
            if d < 1.0: g[y][x] = 'w'
    line(g, [(35, 34), (44, 38), (52, 36), (62, 40), (70, 44)], 'w', 2)
    R(g, 20, 29, 28, 35, '.')                             # ada (gecmiste daha buyuk)
    # plato: kaya yuzu tirmanilabilir, merdiven yok
    R(g, 66, 24, 67, 25, 'm')                             # palamut ekme yeri
    return g

NPC_NOW = [dict(id='inge', x=30, y=21, era='now'), dict(id='guide', x=83, y=55, era='now'), dict(id='kid', x=14, y=46, era='now'), dict(id='jogger', x=40, y=12, era='now')]
NPC_PAST = [dict(id='ragnhild', x=40, y=48, era='past'), dict(id='ulf', x=26, y=44, era='past'), dict(id='miller', x=88, y=28, era='past')]

def objects():
    """(tur, x, y, cag) - x,y karo; cag: now/past/both"""
    O = []
    a = O.append
    a(('palace', 64, 6, 'now')); a(('pavilion', 22, 28, 'now')); a(('pyramid', 79, 46, 'now')); a(('pyramid', 84, 48, 'now'))
    a(('cistdoor', 81, 51, 'now')); a(('statue', 46, 18, 'now')); a(('statue', 9, 34, 'now'))
    for x, y in ((40, 4), (52, 4), (12, 20), (36, 16), (56, 40), (20, 50), (70, 40), (78, 40), (86, 40), (90, 52)): a(('lamp', x, y, 'now'))
    for x, y in ((34, 12), (24, 13), (6, 38), (44, 55), (77, 43)): a(('bench', x, y, 'now'))
    a(('sign', 47, 5, 'now')); a(('sign', 74, 40, 'now'))
    a(('chest_glider', 60, 8, 'now')); a(('chest_shard', 24, 31, 'now'))
    # gecmis
    a(('mound', 66, 6, 'past')); a(('longhouse', 34, 44, 'past')); a(('farm', 80, 24, 'past')); a(('mill', 88, 22, 'past'))
    a(('rune', 50, 14, 'past')); a(('well', 44, 50, 'past')); a(('hay', 76, 30, 'past')); a(('hay', 92, 30, 'past'))
    a(('bench_w', 24, 46, 'past')); a(('anvil', 28, 46, 'past')); a(('dam', 29, 31, 'past'))
    a(('acorn_tree', 52, 8, 'past'))
    # agaclar ve kayalar
    rnd = random.Random(7)
    trees_now = [(4, 6), (10, 4), (20, 5), (36, 6), (54, 8), (2, 44), (4, 56), (14, 58), (28, 60), (50, 58), (52, 26), (40, 26), (62, 28), (90, 6), (92, 18), (60, 56), (92, 44), (66, 58), (88, 60)]
    for x, y in trees_now: a(('tree', x, y, 'both'))
    for _ in range(26):
        x, y = rnd.randrange(3, 56), rnd.randrange(5, 60)
        a(('tree', x, y, 'past'))
    for x, y in ((50, 30), (16, 40), (6, 50), (88, 14), (60, 44), (30, 58)): a(('rock', x, y, 'past'))
    for x, y in ((12, 10), (38, 22), (48, 46), (70, 52), (58, 60), (8, 30)): a(('log', x, y, 'past'))
    for x, y in ((26, 8), (42, 30), (60, 50), (90, 34), (16, 54)): a(('bush', x, y, 'both'))
    for x, y in ((46, 42), (50, 44), (12, 36)): a(('feather', x, y, 'past'))
    for x, y in ((70, 58), (90, 58)): a(('feather', x, y, 'now'))
    return O

ENEMIES = [('boar', 12, 40, 'past'), ('boar', 46, 26, 'past'), ('boar', 22, 56, 'past'),
           ('draugr', 62, 9, 'past'), ('draugr', 70, 12, 'past'), ('draugr', 78, 9, 'past'),
           ('echo', 70, 48, 'now'), ('echo', 90, 46, 'now')]

def decor(g1, g2, objs):
    rnd = random.Random(42); O = []
    occ = {'now': set(), 'past': set()}
    def mark(era, x, y, r=1):
        for e in (('now', 'past') if era == 'both' else (era,)):
            for dx in range(-r, r+2):
                for dy in range(-r, r+2): occ[e].add((x+dx, y+dy))
    for t, x, y, era in objs: mark(era, x, y, 3 if t in ('palace','longhouse','farm','mound','pavilion','mill') else 1)
    for n in NPC_NOW + NPC_PAST: mark(n['era'], n['x'], n['y'], 2)
    for t, x, y, era in ENEMIES: mark(era, x, y, 1)
    mark('both', 80, 58, 3); mark('both', 83, 55, 2)
    def free(era, x, y, w=1, h=1, pad=1):
        g = g1 if era == 'now' else g2
        for yy in range(y-pad, y+h+pad):
            for xx in range(x-pad, x+w+pad):
                if not (0 <= xx < W and 0 <= yy < H): return False
                if g[yy][xx] not in '.h' or (xx, yy) in occ[era]: return False
        return True
    def put(t, x, y, era, w=1, h=1):
        O.append((t, x, y, era)); 
        for yy in range(y, y+h):
            for xx in range(x, x+w): occ[era].add((xx, yy))
    # gecmis: kuzeybati ve bati ormani (cam), platoda seyrek cam
    for _ in range(500):
        x, y = rnd.randrange(2, 30), rnd.randrange(3, 26)
        t = rnd.choice(['pine', 'pine', 'bigpine'])
        w, h = (2, 2) if t == 'pine' else (4, 3)
        if free('past', x, y, w, h, 0): put(t, x, y, 'past', w, h)
    for _ in range(60):
        x, y = rnd.randrange(59, 84), rnd.randrange(6, 19)
        if free('past', x, y, 2, 2, 1): put('pine', x, y, 'past', 2, 2)
    for _ in range(80):
        x, y = rnd.randrange(60, 94), rnd.randrange(42, 62)
        t = rnd.choice(['pine', 'bigrnd', 'oak48'])
        w, h = {'pine': (2, 2), 'bigrnd': (4, 3), 'oak48': (3, 3)}[t]
        if free('past', x, y, w, h, 0): put(t, x, y, 'past', w, h)
    for _ in range(25):
        x, y = rnd.randrange(3, 94), rnd.randrange(4, 62)
        t = rnd.choice(['rbs', 'stump'])
        if free('past', x, y, 3, 2, 1): put(t, x, y, 'past', 3, 2)
    # simdi: Frederiksberg Have kiraz/sonbahar agaclari, bakim cimen alanlari
    for _ in range(400):
        x, y = rnd.randrange(3, 56), rnd.randrange(5, 60)
        t = rnd.choice(['cherry', 'oak48', 'autumn', 'oak48'])
        if free('now', x, y, 3, 3, 0): put(t, x, y, 'now', 3, 3)
    for _ in range(30):
        x, y = rnd.randrange(60, 94), rnd.randrange(41, 62)
        t = rnd.choice(['oak48', 'cherry'])
        if free('now', x, y, 3, 3, 0): put(t, x, y, 'now', 3, 3)
    # kesilebilir uzun ot
    for era, n in (('past', 200), ('now', 50)):
        for _ in range(n):
            x, y = rnd.randrange(2, 94), rnd.randrange(4, 62)
            cx, cy = x, y
            for k in range(rnd.randrange(3, 7)):
                xx, yy = cx + rnd.randrange(-2, 3), cy + rnd.randrange(-1, 2)
                if free(era, xx, yy, 1, 1, 0): put(rnd.choice(['tuft', 'tuft', 'tuft2', 'tuft3']), xx, yy, era)
    return O

def build():
    import valby
    g1, g2 = now(), past()
    frb = dict(w=W, h=H, now=[''.join(r) for r in g1], past=[''.join(r) for r in g2],
               objs=(lambda o: o+decor(g1, g2, o))(objects()), npcs=NPC_NOW + NPC_PAST, enemies=ENEMIES, plat=PLAT,
               exits=[dict(x0=0, y0=43, x1=0, y1=46, to='valby', tx=77, ty=45)])
    return dict(areas=dict(frb=frb, valby=valby.area(), bakke=valby.dungeon()), start=[80, 58])

if __name__ == '__main__':
    m = build()
    for era in ('now', 'past'):
        print(era); print('\n'.join(m[era]))
