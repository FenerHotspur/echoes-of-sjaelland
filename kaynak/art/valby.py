"""Bolum 2: Valby (acik dunya, iki cag) + Trollhulen zindani (Valby Bakke icinde, iki cag).
Yeni karolar: O ucurum/cukur  M magara agzi (kati, tirmanilamaz)  D magara girisi (gecis)  T demiryolu (kati)
Zindan: # duvar  , zemin  = kopru (zemin)  O cukur  X cikis"""
import random
W, H = 80, 64

def grid(c): return [[c] * W for _ in range(H)]
def R(g, x0, y0, x1, y1, c, w=W, h=H):
    for y in range(max(0, y0), min(h, y1 + 1)):
        for x in range(max(0, x0), min(w, x1 + 1)): g[y][x] = c
def line(g, pts, c, wd=2):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0)) or 1
        for i in range(n + 1):
            x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
            R(g, x, y, x + wd - 1, y + wd - 1, c)

PLAT = (8, 6, 36, 22)

def base(g):
    R(g, 0, 0, W - 1, H - 1, '.')
    x0, y0, x1, y1 = PLAT
    R(g, x0, y0, x1, y1, 'h'); R(g, x0, y1 + 1, x1, y1 + 3, 'c')
    R(g, 21, y1 + 1, 24, y1 + 2, 'M'); R(g, 22, y1 + 3, 23, y1 + 3, 'D')   # Trollhulen agzi
    # dogu kenari: Frederiksberg'e gecis
    R(g, 0, 0, W - 1, 0, 'E'); R(g, 0, H - 1, W - 1, H - 1, 'E'); R(g, 0, 0, 0, H - 1, 'E'); R(g, W - 1, 0, W - 1, H - 1, 'E')
    R(g, W - 1, 43, W - 1, 47, 'p')
    # uçurum (geri yolu kanca ile): platonun dogusunda kucuk cikinti
    R(g, 45, 4, 51, 20, 'O'); R(g, 52, 7, 58, 13, 'h'); R(g, 52, 14, 58, 14, 'c')

def now():
    g = grid('.'); base(g)
    R(g, 1, 49, W - 2, 49, 'k'); R(g, 1, 50, W - 2, 52, 'r'); R(g, 1, 53, W - 2, 53, 'k')        # Valby Langgade
    R(g, 30, 50, 32, 52, 'x'); R(g, 64, 50, 66, 52, 'x')
    R(g, 40, 33, W - 2, 34, 'T'); R(g, 62, 33, 63, 34, 'x')                                     # demiryolu + gecit
    line(g, [(W - 2, 45), (66, 45), (63, 40), (63, 35)], 'p'); line(g, [(63, 32), (60, 27), (40, 26), (26, 27)], 'p')
    line(g, [(66, 45), (50, 46), (31, 47), (31, 49)], 'p')
    R(g, 37, 12, 38, 14, 's')                                                                   # Bakke merdiveni
    line(g, [(39, 13), (42, 18), (42, 26)], 'p')
    R(g, 22, 25, 23, 25, 'G')                                                                   # su isleri kapisi (kilitli)
    R(g, 21, 23, 24, 24, 'M')
    R(g, 14, 8, 30, 18, 'p'); R(g, 16, 10, 28, 16, 'h')                                        # tepe ustu park yolu
    return g

def past():
    g = grid('.'); base(g)
    line(g, [(W - 2, 45), (64, 44), (50, 40), (36, 34), (26, 28), (23, 26)], 'p')
    line(g, [(50, 40), (46, 50), (40, 56)], 'p'); line(g, [(64, 44), (66, 54)], 'p')
    line(g, [(70, 2), (68, 18), (72, 30), (78, 34)], 'w', 3)                                   # dere
    return g

NPCS = [dict(id='esben', x=34, y=46, era='now'), dict(id='stationmaster', x=58, y=37, era='now'), dict(id='sigrid', x=46, y=48, era='past')]

def objects():
    O = []; a = O.append
    a(('station', 52, 28, 'now')); a(('sign', 74, 41, 'now', {'txt': 'sg_valby'})); a(('sign', 26, 27, 'past', {'txt': 'sg_troll'}))
    for i, x in enumerate(range(4, 76, 7)):
        if 28 <= x <= 33 or 62 <= x <= 68: continue
        a(('bld', x, 55, 'now', {'w': 5, 'h': 4, 's': ['yellow', 'red', 'white', 'brick', 'ochre'][i % 5], 'roof': ['red', 'slate', 'red', 'copper'][i % 4]}))
    for x in range(6, 76, 10): a(('lamp', x, 48, 'now'))
    for x, y in ((20, 12), (26, 15), (30, 10)): a(('bench', x, y, 'now'))
    a(('longhouse', 34, 40, 'past')); a(('farm', 54, 50, 'past')); a(('well', 46, 44, 'past')); a(('hay', 62, 56, 'past')); a(('hay', 66, 58, 'past'))
    a(('post', 43, 8, 'past')); a(('post', 53, 12, 'past'))                                    # ucurum kanca direkleri
    a(('post', 43, 8, 'now')); a(('post', 53, 12, 'now'))
    a(('heartpiece', 56, 9, 'both', {'flag': 'hp_v1'}))                                         # kanca ile
    a(('heartpiece', 12, 8, 'past', {'flag': 'hp_v2'}))                                         # tirmanarak
    for x, y in ((10, 40), (18, 58), (70, 26)): a(('marbletuft', x, y, 'now'))
    a(('rune', 30, 30, 'past'))
    return O

ENEMIES = [('boar', 20, 40, 'past'), ('boar', 60, 40, 'past'), ('boar', 12, 52, 'past'), ('echo', 40, 40, 'now'), ('echo', 60, 58, 'now')]

def decor(g1, g2, objs):
    rnd = random.Random(99); O = []
    occ = {'now': set(), 'past': set()}
    for o in objs:
        t, x, y, era = o[:4]; r = 4 if t in ('longhouse', 'farm', 'station', 'bld') else 1
        for e in (('now', 'past') if era == 'both' else (era,)):
            for dx in range(-r, r + 6):
                for dy in range(-r, r + 3): occ[e].add((x + dx, y + dy))
    for n in NPCS:
        for dx in range(-2, 3):
            for dy in range(-2, 3): occ[n['era']].add((n['x'] + dx, n['y'] + dy))
    def free(era, x, y, w, h):
        g = g1 if era == 'now' else g2
        for yy in range(y - 1, y + h + 1):
            for xx in range(x - 1, x + w + 1):
                if not (0 <= xx < W and 0 <= yy < H) or g[yy][xx] not in '.h' or (xx, yy) in occ[era]: return False
        return True
    def put(t, x, y, era, w, h):
        O.append((t, x, y, era))
        for yy in range(y, y + h):
            for xx in range(x, x + w): occ[era].add((xx, yy))
    for _ in range(400):
        x, y = rnd.randrange(2, 78), rnd.randrange(2, 62); t = rnd.choice(['pine', 'pine', 'bigpine', 'oak48'])
        w, h = {'pine': (2, 2), 'bigpine': (4, 3), 'oak48': (3, 3)}[t]
        if free('past', x, y, w, h): put(t, x, y, 'past', w, h)
    for _ in range(200):
        x, y = rnd.randrange(2, 78), rnd.randrange(2, 62); t = rnd.choice(['oak48', 'cherry', 'autumn', 'tree'])
        w, h = (2, 2) if t == 'tree' else (3, 3)
        if free('now', x, y, w, h): put(t, x, y, 'now', w, h)
    for era, n in (('past', 120), ('now', 40)):
        for _ in range(n):
            x, y = rnd.randrange(2, 78), rnd.randrange(3, 62)
            for k in range(rnd.randrange(3, 6)):
                xx, yy = x + rnd.randrange(-2, 3), y + rnd.randrange(-1, 2)
                if free(era, xx, yy, 1, 1): put(rnd.choice(['tuft', 'tuft2', 'tuft3']), xx, yy, era, 1, 1)
    for _ in range(14):
        x, y = rnd.randrange(3, 76), rnd.randrange(30, 62)
        if free('past', x, y, 2, 2): put(rnd.choice(['rock', 'log', 'stump']), x, y, 'past', 2, 2)
    return O

def area():
    g1, g2 = now(), past(); o = objects()
    return dict(w=W, h=H, now=[''.join(r) for r in g1], past=[''.join(r) for r in g2], objs=o + decor(g1, g2, o),
                npcs=NPCS, enemies=ENEMIES, plat=PLAT,
                exits=[dict(x0=W - 1, y0=43, x1=W - 1, y1=47, to='frb', tx=2, ty=45),
                       dict(x0=22, y0=25, x1=23, y1=25, to='bakke', tx=45, ty=48, era='past')])

# ---------------- Trollhulen (3x3 oda, her oda 30x17) ----------------
RW, RH = 30, 17
DW, DH = RW * 3, RH * 3
def room_walls(g):
    for ry in range(3):
        for rx in range(3):
            x0, y0 = rx * RW, ry * RH
            R(g, x0, y0, x0 + RW - 1, y0 + RH - 1, ',', DW, DH)
            R(g, x0, y0, x0 + RW - 1, y0, '#', DW, DH); R(g, x0, y0 + RH - 1, x0 + RW - 1, y0 + RH - 1, '#', DW, DH)
            R(g, x0, y0, x0, y0 + RH - 1, '#', DW, DH); R(g, x0 + RW - 1, y0, x0 + RW - 1, y0 + RH - 1, '#', DW, DH)
def door(g, rx, ry, side, at=None):
    x0, y0 = rx * RW, ry * RH
    if side == 'n': R(g, x0 + 14, y0, x0 + 15, y0, ',', DW, DH)
    if side == 's': R(g, x0 + 14, y0 + RH - 1, x0 + 15, y0 + RH - 1, ',', DW, DH)
    if side == 'w': y = at or 8; R(g, x0, y0 + y, x0, y0 + y + 1, ',', DW, DH)
    if side == 'e': y = at or 8; R(g, x0 + RW - 1, y0 + y, x0 + RW - 1, y0 + y + 1, ',', DW, DH)
def rr(g, rx, ry, x0, y0, x1, y1, c): R(g, rx * RW + x0, ry * RH + y0, rx * RW + x1, ry * RH + y1, c, DW, DH)

def dungeon():
    gs = {}
    for era in ('now', 'past'):
        g = [['#'] * DW for _ in range(DH)]; room_walls(g)
        for ry in range(3):
            for rx in range(3):
                if (rx, ry) in ((0, 0), (2, 0)): rr(g, rx, ry, 0, 0, RW - 1, RH - 1, '#')
        # kapilar (iki tarafli)
        for (a, b, s1, s2, at) in (((1, 2), (1, 1), 'n', 's', None), ((1, 2), (0, 2), 'w', 'e', 11), ((1, 2), (2, 2), 'e', 'w', 11),
                                    ((0, 2), (0, 1), 'n', 's', None), ((0, 1), (1, 1), 'e', 'w', 8), ((1, 1), (2, 1), 'e', 'w', 8),
                                    ((2, 1), (2, 2), 's', 'n', None), ((1, 1), (1, 0), 'n', 's', None)):
            door(g, a[0], a[1], s1, at); door(g, b[0], b[1], s2, at)
        rr(g, 1, 2, 14, 16, 15, 16, 'X')                                    # cikis (Valby)
        # R12 giris: ucurum; simdi tugla kopru var
        rr(g, 1, 2, 1, 5, 28, 7, 'O')
        if era == 'now': rr(g, 1, 2, 14, 5, 15, 7, '=')
        # R01 kanca odasi: ucurum + direk
        rr(g, 0, 1, 18, 1, 24, 15, 'O')
        # R11 merkez: kuzey kapisi onunde ucurum
        rr(g, 1, 1, 1, 3, 28, 6, 'O')
        # R21 yankı odasi: bati ucurumu
        rr(g, 2, 1, 3, 1, 8, 15, 'O')
        # R22 yanki bulmacasi: simdi bir cukur seridi + bölüm (anahtar sandigi arkasi)
        if era == 'now': rr(g, 2, 2, 18, 1, 19, 7, '#'); rr(g, 2, 2, 20, 6, 28, 7, '#')
        else: rr(g, 2, 2, 18, 1, 19, 4, '#')
        # R10 boss arenasi: koseler sutun
        for (x, y) in ((6, 4), (23, 4), (6, 12), (23, 12)): rr(g, 1, 0, x, y, x + 1, y + 1, '#')
        gs[era] = g
    O = []; a = O.append
    def p(rx, ry, x, y): return rx * RW + x, ry * RH + y
    # R02: itilen blok + plaka -> kuzey kapisi
    a(('block', *p(0, 2, 12, 11), 'past', {'pid': 'b1', 'forf': 'pa'})); a(('plate', *p(0, 2, 12, 5), 'past', {'flag': 'pa'}))
    a(('door', *p(0, 2, 14, 0), 'both', {'flag': 'pa', 'w': 2}))
    a(('torch', *p(0, 2, 3, 2), 'both')); a(('torch', *p(0, 2, 26, 2), 'both'))
    # R01: kanca sandigi + direk
    a(('chest_hook', *p(0, 1, 9, 6), 'both')); a(('post', *p(0, 1, 26, 8), 'both')); a(('post', *p(0, 1, 16, 12), 'both'))
    a(('heartpiece', *p(0, 1, 27, 13), 'both', {'flag': 'hp_d1'}))
    # R11: kuzey ucurumu direkleri + kilitli boss kapisi
    a(('post', *p(1, 1, 11, 1), 'both')); a(('post', *p(1, 1, 16, 8), 'both')); a(('bossdoor', *p(1, 1, 14, 0), 'both', {'w': 2}))
    a(('torch', *p(1, 1, 4, 10), 'both')); a(('torch', *p(1, 1, 25, 10), 'both'))
    # R21: yanki runesi
    a(('post', *p(2, 1, 10, 8), 'both')); a(('post', *p(2, 1, 1, 12), 'both')); a(('chest_echo', *p(2, 1, 21, 7), 'both'))
    # R22: blok (gecmis) -> simdi plaka
    a(('block', *p(2, 2, 8, 12), 'past', {'pid': 'b2', 'forf': 'pb'})); a(('mark', *p(2, 2, 8, 4), 'past')); a(('plate', *p(2, 2, 8, 4), 'now', {'flag': 'pb'}))
    a(('door', *p(2, 2, 20, 6), 'now', {'flag': 'pb', 'w': 2, 'vert': 0}))
    a(('chest_bosskey', *p(2, 2, 24, 3), 'both'))
    a(('torch', *p(2, 2, 3, 2), 'both'))
    # R10 boss
    a(('troll', *p(1, 0, 14, 5), 'past')); a(('trollstatue', *p(1, 0, 13, 4), 'now'))
    for ry, rx in ((2, 1), (1, 0)): a(('torch', *p(rx, ry, 2, 2), 'both'))
    EN = [('bat', *p(2, 1, 18, 4), 'past'), ('bat', *p(2, 1, 22, 12), 'past'), ('draugr', *p(2, 1, 16, 10), 'past'), ('bat', *p(1, 1, 8, 12), 'past'),
          ('echo', *p(2, 1, 20, 10), 'now')]
    return dict(w=DW, h=DH, now=[''.join(r) for r in gs['now']], past=[''.join(r) for r in gs['past']], objs=O, npcs=[], enemies=EN, plat=[0, 0, 0, 0],
                dungeon=True, rw=RW, rh=RH, exits=[dict(x0=RW + 14, y0=RH * 2 + 16, x1=RW + 15, y1=RH * 2 + 16, to='valby', tx=22, ty=27)])

def check_reach():
    """level-design: kritik yol erisilebilirlik kontrolu (oda grafi + kazanilan esyalar)."""
    ROOMS = {'R12': {'grants': set(), 'exits': {'R11': {'shift'}, 'R02': set(), 'R22': set()}},
             'R02': {'grants': set(), 'exits': {'R01': {'push'}, 'R12': set()}},
             'R01': {'grants': {'hook'}, 'exits': {'R11': {'hook'}, 'R02': set()}},
             'R11': {'grants': set(), 'exits': {'R21': set(), 'R12': set(), 'R10': {'hook', 'bosskey'}, 'R01': {'hook'}}},
             'R21': {'grants': {'echo'}, 'exits': {'R11': {'hook'}, 'R22': set()}},
             'R22': {'grants': {'bosskey'}, 'requires_take': {'echo', 'push'}, 'exits': {'R21': set(), 'R12': set()}},
             'R10': {'grants': {'win'}, 'exits': {}}}
    have = {'shift', 'push'}; seen = set(); changed = True
    while changed:
        changed = False
        stack = ['R12']; vis = set()
        while stack:
            r = stack.pop()
            if r in vis: continue
            vis.add(r)
            req = ROOMS[r].get('requires_take', set())
            if req <= have and not ROOMS[r]['grants'] <= have: have |= ROOMS[r]['grants']; changed = True
            for nx, need in ROOMS[r]['exits'].items():
                if need <= have: stack.append(nx)
        seen = vis
    return 'win' in have, sorted(have), sorted(seen)

if __name__ == '__main__':
    print(check_reach())
    d = dungeon()
    for era in ('now', 'past'):
        print(era); print('\n'.join(d[era]))
