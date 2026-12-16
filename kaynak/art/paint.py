"""Echoes of Sjaelland: Ninja Adventure paletinde elle 'piksel' bina ve dekor sprite'lari.
Referanslar: Frederiksberg Slot, Kinesisk Lysthus, Cisternerne, Frilandsmuseet (bindingsvaerk, stubmolle 1662)."""
from PIL import Image, ImageDraw
import math, random

OUT = (20, 27, 27)
P = dict(g1=(173,188,58), g2=(168,161,41), g3=(116,163,52), g4=(84,102,38), olive=(122,122,62),
         w1=(163,117,78), w2=(150,83,64), w3=(97,55,46), w4=(200,150,107), sand=(210,179,125), cream=(238,207,155),
         straw=(206,198,106), o1=(228,109,58), o2=(255,173,93), o3=(243,140,76), b1=(84,135,137), b2=(45,105,123),
         b3=(74,82,112), red=(224,57,76), white=(242,234,241), white2=(252,226,202), sky=(184,220,229),
         y1=(232,186,74), y2=(206,152,56), y3=(248,214,124), grey=(150,150,160), grey2=(110,112,124), grey3=(190,192,200))

def img(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))

def outline(im):
    """saydam olmayan alanin disina 1px koyu kontur"""
    w, h = im.size; px = im.load(); src = im.copy().load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx, ny = x+dx, y+dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 0 and src[nx, ny][:3] != OUT:
                        px[x, y] = OUT + (255,); break
    return im

def R(d, x, y, w, h, c): d.rectangle([x, y, x+w-1, y+h-1], fill=c)

def window(d, x, y, w=6, h=8, frame=P['white'], glass=P['b3'], lit=False):
    R(d, x, y, w, h, frame); R(d, x+1, y+1, w-2, h-2, (250,220,120) if lit else glass)
    R(d, x+1, y+h//2, w-2, 1, frame); R(d, x+w//2, y+1, 1, h-2, frame)
    if not lit: R(d, x+1, y+1, 1, 2, P['sky'])

# ---------------- GUNUMUZ ----------------
def palace():
    """Frederiksberg Slot: sari barok saray, bakir yesili mansard cati, orta risalit + kule"""
    W, H = 192, 120; im = img(W, H); d = ImageDraw.Draw(im)
    fy = 52  # cephe ust
    R(d, 4, fy, W-8, H-fy-6, P['y1']); R(d, 4, fy, W-8, 3, P['y3']); R(d, 4, H-10, W-8, 4, P['y2'])
    R(d, 4, fy+30, W-8, 2, P['y3'])  # kat silmesi
    # cati
    for i in range(22):
        c = P['b1'] if i < 16 else P['b2']
        R(d, 8+i//3, fy-22+i, W-16-2*(i//3), 1, c)
    for x in range(14, W-14, 4): R(d, x, fy-21, 1, 20, P['b2'])
    for x in range(24, W-24, 22):  # catı pencereleri
        R(d, x, fy-16, 8, 10, P['white']); R(d, x+2, fy-13, 4, 6, P['b3']); R(d, x-1, fy-18, 10, 3, P['b2'])
    # orta risalit
    cx = W//2; R(d, cx-30, fy-8, 60, H-fy+2, P['y1']); R(d, cx-30, fy-8, 60, 3, P['y3'])
    for i in range(14): R(d, cx-30+i*2, fy-10-i, 60-i*4, 1, P['y3'] if i < 2 else P['y1'])
    R(d, cx-4, fy-20, 8, 6, P['white']); d.ellipse([cx-3, fy-19, cx+2, fy-15], fill=P['b3'])
    # kule + bayrak
    R(d, cx-6, fy-40, 12, 18, P['b1']); R(d, cx-4, fy-48, 8, 8, P['b2']); R(d, cx-1, fy-60, 2, 14, P['grey2'])
    R(d, cx+1, fy-60, 10, 7, P['red']); R(d, cx+4, fy-60, 2, 7, P['white']); R(d, cx+1, fy-57, 10, 1, P['white'])
    # pencereler
    for row, wy in enumerate((fy+8, fy+38)):
        for x in range(12, W-12, 14):
            if abs(x+3-cx) < 12 and row == 1: continue
            window(d, x, wy, 7, 14 if row == 0 else 12)
    # kapi + merdiven
    R(d, cx-8, H-34, 16, 28, P['w3']); d.ellipse([cx-8, H-40, cx+7, H-26], fill=P['w3']); R(d, cx-1, H-30, 2, 24, P['w2'])
    for i in range(3): R(d, cx-14-i*3, H-6+i*2, 28+i*6, 2, P['grey3'] if i % 2 == 0 else P['grey'])
    # pilastrlar
    for x in (6, cx-30, cx+28, W-8): R(d, x, fy, 2, H-fy-8, P['y3'])
    return outline(im)

def pavilion():
    """Kinesisk Lysthus (1803): kirmizi direkler, kivrik pagoda cati"""
    W, H = 64, 72; im = img(W, H); d = ImageDraw.Draw(im)
    R(d, 10, 56, 44, 8, P['grey3']); R(d, 10, 62, 44, 3, P['grey'])
    for x in (12, 22, 40, 50): R(d, x, 30, 3, 27, P['red'])
    R(d, 15, 36, 34, 18, P['white2']); window(d, 27, 38, 10, 14, P['red'], P['b2'])
    for i in range(14):  # alt cati
        w = 60 - (13-i)*2; R(d, 32-w//2, 18+i, w, 1, P['b1'] if i < 10 else P['b2'])
    for i in range(10):  # ust cati
        w = 36 - (9-i)*2; R(d, 32-w//2, 6+i, w, 1, P['b1'] if i < 7 else P['b2'])
    R(d, 2, 30, 4, 3, P['o2']); R(d, 58, 30, 4, 3, P['o2']); R(d, 13, 15, 3, 3, P['o2']); R(d, 48, 15, 3, 3, P['o2'])
    R(d, 31, 0, 2, 7, P['o2']); d.ellipse([29, 0, 34, 4], fill=P['o2'])
    for x in range(8, 56, 6): R(d, x, 31, 3, 2, P['o1'])
    return outline(im)

def pyramid():
    """Cisternerne'nin cam piramitleri (Sondermarken)"""
    W, H = 34, 26; im = img(W, H); d = ImageDraw.Draw(im)
    d.polygon([(17, 0), (33, 24), (1, 24)], fill=P['sky'])
    d.polygon([(17, 0), (33, 24), (17, 24)], fill=(150, 196, 214))
    for i in range(1, 4): d.line([(17-i*4, i*6), (17+i*4, i*6)], fill=P['b1'])
    d.line([(17, 0), (17, 24)], fill=P['b1']); R(d, 1, 24, 33, 2, P['grey2'])
    R(d, 6, 10, 2, 4, P['white'])
    return outline(im)

def lamp():
    im = img(10, 34); d = ImageDraw.Draw(im)
    R(d, 4, 8, 2, 24, (40, 46, 56)); R(d, 2, 31, 6, 3, (40, 46, 56)); R(d, 1, 2, 8, 7, (40, 46, 56)); R(d, 2, 3, 6, 5, (250, 226, 150)); R(d, 3, 0, 4, 2, (40, 46, 56))
    return outline(im)

def bench():
    im = img(28, 16); d = ImageDraw.Draw(im)
    R(d, 1, 2, 26, 3, P['w1']); R(d, 1, 6, 26, 2, P['w2']); R(d, 1, 9, 26, 3, P['w1'])
    R(d, 3, 12, 2, 4, (40, 46, 56)); R(d, 23, 12, 2, 4, (40, 46, 56))
    return outline(im)

def statue():
    im = img(20, 40); d = ImageDraw.Draw(im)
    R(d, 2, 26, 16, 14, P['grey3']); R(d, 2, 26, 16, 2, P['white']); R(d, 2, 36, 16, 4, P['grey'])
    R(d, 7, 6, 6, 20, (110, 150, 140)); d.ellipse([6, 0, 13, 7], fill=(110, 150, 140)); R(d, 4, 10, 3, 9, (110, 150, 140)); R(d, 13, 8, 3, 6, (110, 150, 140))
    R(d, 8, 8, 2, 16, (140, 180, 170))
    return outline(im)

def sign():
    im = img(20, 22); d = ImageDraw.Draw(im)
    R(d, 9, 10, 2, 12, P['w3']); R(d, 1, 1, 18, 10, P['w1']); R(d, 2, 2, 16, 8, P['cream'])
    for y in (4, 6): R(d, 4, y, 12, 1, P['w2'])
    return outline(im)

# ---------------- GECMIS (Viking / Ortacag, Frilandsmuseet) ----------------
def longhouse():
    """Viking uzun evi: kivrik cim cati, dikey kalaslar"""
    W, H = 136, 72; im = img(W, H); d = ImageDraw.Draw(im)
    R(d, 6, 36, W-12, 30, P['w2'])
    for x in range(6, W-6, 5): R(d, x, 36, 1, 30, P['w3'])
    for x in range(8, W-6, 5): R(d, x, 37, 2, 28, P['w1'] if (x//5) % 3 else P['w4'])
    for i in range(36):  # kivrik cati (gemi gibi)
        t = i / 35; sag = int(6 * math.sin(math.pi * t))
        x = 2 + i * (W-4) // 36
        R(d, x, 6 + sag, (W-4)//36 + 1, 34 - sag, P['olive'])
        R(d, x, 6 + sag, (W-4)//36 + 1, 4, P['g3'])
        R(d, x, 34, (W-4)//36 + 1, 4, P['g4'])
    for x in range(6, W-6, 9): R(d, x, 10 + int(5*math.sin(math.pi*x/W)), 2, 3, P['g1'])
    R(d, W//2-8, 46, 16, 20, P['w3']); R(d, W//2-6, 48, 12, 18, (60, 34, 30)); R(d, W//2-10, 44, 20, 3, P['w1'])
    R(d, W//2-2, 0, 4, 8, (90, 90, 96))  # duman deligi
    for x in (12, W-16):  # ejderha basli catı uclari
        R(d, x, 2, 4, 8, P['w3']); R(d, x-2 if x < W//2 else x+2, 0, 4, 3, P['w3'])
    return outline(im)

def farmhouse(yellow=False):
    """Bindingsvaerk ciftlik evi (Frilandsmuseet): beyaz/sari dolgu, koyu kahve ahsap iskelet, saman cati"""
    W, H = 120, 80; im = img(W, H); d = ImageDraw.Draw(im)
    wall = (236, 200, 110) if yellow else P['white']
    R(d, 6, 40, W-12, 34, wall)
    for x in range(6, W-6, 12): R(d, x, 40, 3, 34, P['w3'])
    R(d, 6, 40, W-12, 3, P['w3']); R(d, 6, 56, W-12, 2, P['w3']); R(d, 6, 71, W-12, 3, P['w3'])
    for x in range(9, W-12, 24): d.line([(x, 56), (x+9, 43)], fill=P['w3'], width=2)  # capraz destekler
    for x in (21, 45, 81, 93):
        R(d, x, 46, 8, 8, (60, 110, 70)); R(d, x+1, 47, 6, 6, P['b3']); R(d, x+4, 47, 1, 6, (60, 110, 70)); R(d, x+1, 50, 6, 1, (60, 110, 70))
    R(d, 59, 52, 12, 20, (170, 50, 50)); R(d, 60, 53, 10, 18, (190, 70, 60)); R(d, 64, 60, 2, 2, P['o2'])
    for i in range(36):  # saman cati
        w = W - 2*max(0, 10 - i//2) ; c = P['sand'] if i % 5 else P['w4']
        R(d, (W-w)//2, 4+i, w, 1, c)
    for x in range(4, W-4, 6): R(d, x, 32, 3, 8, P['w4'])
    R(d, 8, 2, W-16, 5, P['w3']); R(d, 10, 1, W-20, 2, (120, 70, 50))  # mahya
    for x in range(14, W-14, 10): R(d, x, 0, 2, 4, P['w2'])  # mahya kazikları (kragetraeer)
    R(d, 30, 12, 8, 10, P['w3']); R(d, 31, 14, 6, 8, (250, 220, 120))  # cati penceresi
    return outline(im)

def mill_body():
    """Stubmolle (Frilandsmuseet, 1662): direk ustunde ahsap govde"""
    W, H = 48, 92; im = img(W, H); d = ImageDraw.Draw(im)
    R(d, 21, 54, 6, 30, P['w3']); d.polygon([(8, 92), (24, 70), (40, 92)], fill=P['w2'])  # ayaklar
    R(d, 10, 86, 28, 6, P['grey'])
    R(d, 8, 18, 32, 40, P['w1']);
    for y in range(18, 58, 4): R(d, 8, y, 32, 1, P['w2'])
    d.polygon([(6, 20), (24, 4), (42, 20)], fill=P['w3'])
    R(d, 20, 40, 8, 14, P['w3']); R(d, 14, 26, 5, 5, P['b3'])
    for i in range(8): R(d, 30 + i, 58 + i*3, 3, 2, P['w4'])  # merdiven
    return outline(im)

def mill_sails():
    S = 80; im = img(S, S); d = ImageDraw.Draw(im); c = S//2
    for a in range(4):
        ang = a * math.pi / 2
        for t in range(4, 38):
            x = c + math.cos(ang) * t; y = c + math.sin(ang) * t
            px, py = -math.sin(ang), math.cos(ang)
            for k in range(0, 9):
                xx, yy = int(x + px*k), int(y + py*k)
                col = P['cream'] if (t % 4 == 0 or k in (0, 8)) else (P['white2'] if k > 1 else P['w2'])
                if 0 <= xx < S and 0 <= yy < S: im.putpixel((xx, yy), col + (255,))
    d.ellipse([c-4, c-4, c+4, c+4], fill=P['w3'])
    return outline(im)

def runestone():
    im = img(18, 28); d = ImageDraw.Draw(im)
    d.polygon([(3, 27), (2, 8), (6, 1), (12, 0), (16, 6), (15, 27)], fill=P['grey'])
    d.polygon([(10, 1), (16, 6), (15, 27), (10, 27)], fill=P['grey2'])
    for y in range(6, 24, 4): R(d, 5, y, 6, 1, (200, 60, 50))
    d.line([(5, 6), (10, 10), (5, 14), (10, 18)], fill=(200, 60, 50))
    return outline(im)

def mound():
    """Gravhoj: Frederiksberg Bakke'nin gecmisteki hali"""
    W, H = 96, 44; im = img(W, H); d = ImageDraw.Draw(im)
    d.ellipse([0, 4, W-1, H+30], fill=P['g3']); d.ellipse([6, 8, W-7, H+20], fill=P['g1'])
    for x, y in ((20, 14), (48, 9), (72, 16), (34, 24), (62, 26)): R(d, x, y, 3, 2, P['g4'])
    R(d, 40, 30, 16, 14, (60, 50, 50)); d.ellipse([40, 24, 55, 36], fill=(60, 50, 50))  # gecit
    for x in (36, 56): R(d, x, 26, 5, 18, P['grey'])
    R(d, 36, 22, 25, 5, P['grey2'])
    im = im.crop((0, 0, W, H)); return outline(im)

def well():
    im = img(24, 28); d = ImageDraw.Draw(im)
    d.ellipse([2, 14, 21, 27], fill=P['grey']); d.ellipse([5, 16, 18, 23], fill=(30, 40, 60))
    R(d, 3, 2, 2, 18, P['w3']); R(d, 19, 2, 2, 18, P['w3']); R(d, 1, 1, 22, 3, P['w2']); R(d, 11, 4, 1, 12, P['cream'])
    return outline(im)

def haystack():
    im = img(24, 22); d = ImageDraw.Draw(im)
    d.ellipse([1, 4, 22, 30], fill=P['straw']); d.ellipse([4, 1, 19, 16], fill=P['sand'])
    for x in range(4, 20, 4): R(d, x, 8, 1, 10, P['w4'])
    im = im.crop((0, 0, 24, 22)); return outline(im)

def acorn_sprout():
    im = img(16, 16); d = ImageDraw.Draw(im)
    R(d, 7, 8, 2, 7, P['g4']); d.ellipse([2, 4, 8, 10], fill=P['g3']); d.ellipse([8, 2, 14, 9], fill=P['g1'])
    R(d, 4, 14, 8, 2, P['w3'])
    return outline(im)

def oak():
    """Yasli mese: gecmiste ekilen palamudun gunumuzdeki hali (tirmanilabilir)"""
    W, H = 72, 88; im = img(W, H); d = ImageDraw.Draw(im)
    R(d, 30, 44, 12, 40, P['w2']); R(d, 34, 44, 4, 40, P['w1']); d.polygon([(22, 87), (30, 70), (42, 70), (50, 87)], fill=P['w2'])
    for (x, y, r, c) in ((36, 30, 30, P['g4']), (20, 34, 16, P['g3']), (52, 34, 16, P['g3']), (36, 22, 22, P['g3']), (30, 16, 12, P['g1']), (46, 24, 10, P['g1'])):
        d.ellipse([x-r, y-r, x+r, y+r], fill=c)
    for x, y in ((24, 30), (40, 12), (50, 30), (30, 40)): R(d, x, y, 3, 2, P['g1'])
    for y in range(50, 80, 6): R(d, 32, y, 8, 1, P['w3'])  # tirmanma basamaklari
    return outline(im)

def dam(fixed):
    im = img(48, 24); d = ImageDraw.Draw(im)
    for x in range(2, 46, 5):
        if not fixed and x in (17, 22, 27): continue
        R(d, x, 2, 4, 20, P['w2']); R(d, x+1, 3, 2, 18, P['w1']); R(d, x, 0, 4, 3, P['w3'])
    if fixed: R(d, 2, 8, 44, 3, P['w3']); R(d, 2, 15, 44, 3, P['w3'])
    return outline(im)

def workbench():
    im = img(32, 22); d = ImageDraw.Draw(im)
    R(d, 1, 6, 30, 5, P['w1']); R(d, 1, 6, 30, 1, P['w4']); R(d, 3, 11, 3, 10, P['w3']); R(d, 26, 11, 3, 10, P['w3'])
    R(d, 6, 1, 8, 5, (120, 120, 130)); R(d, 18, 3, 9, 3, P['w4']); R(d, 22, 0, 2, 4, P['grey2'])
    return outline(im)

def anvil():
    im = img(26, 22); d = ImageDraw.Draw(im)
    R(d, 4, 2, 18, 6, (70, 70, 80)); R(d, 0, 3, 5, 3, (70, 70, 80)); R(d, 9, 8, 8, 6, (60, 60, 70)); R(d, 6, 14, 14, 6, P['w3'])
    R(d, 5, 2, 16, 1, (130, 130, 140))
    return outline(im)

def cliff_tile(kind):
    """kind: face (kaya yuzu), top (ust kenar)"""
    im = img(16, 16); d = ImageDraw.Draw(im); rnd = random.Random(kind)
    if kind.startswith('face'):
        base = (150, 120, 96) if 'past' not in kind else (128, 112, 92)
        R(d, 0, 0, 16, 16, base)
        for y in range(2, 16, 5): R(d, 0, y, 16, 1, (110, 86, 70))
        for i in range(5): x = rnd.randrange(14); y = rnd.randrange(14); R(d, x, y, 3, 2, (178, 148, 118))
        R(d, 0, 0, 16, 2, (90, 70, 58))
    return im

def chest(open_=False):
    im = img(16, 14); d = ImageDraw.Draw(im)
    R(d, 1, 5, 14, 8, P['w2']); R(d, 1, 1 if not open_ else 0, 14, 5 if not open_ else 2, P['w1']); R(d, 7, 5, 2, 3, P['o2'])
    R(d, 1, 8, 14, 1, P['w3'])
    return outline(im)

ALL = dict(palace=palace, pavilion=pavilion, pyramid=pyramid, lamp=lamp, bench=bench, statue=statue, sign=sign,
           longhouse=longhouse, farm=lambda: farmhouse(False), farm_y=lambda: farmhouse(True), mill=mill_body, sails=mill_sails,
           rune=runestone, mound=mound, well=well, hay=haystack, sprout=acorn_sprout, oak=oak, dam0=lambda: dam(False), dam1=lambda: dam(True),
           bench_w=workbench, anvil=anvil, chest=chest, chest_o=lambda: chest(True))

if __name__ == '__main__':
    ims = {k: f() for k, f in ALL.items()}
    W = sum(i.width for i in ims.values()) + 8*len(ims); H = max(i.height for i in ims.values())
    sheet = Image.new('RGBA', (min(W, 1100), H*3), (173, 188, 58, 255)); x = y = 0; rowh = 0
    for k, i in ims.items():
        if x + i.width > 1100: x = 0; y += rowh + 8; rowh = 0
        sheet.paste(i, (x, y), i); x += i.width + 8; rowh = max(rowh, i.height)
    sheet = sheet.crop((0, 0, 1100, y + rowh))
    sheet.resize((sheet.width*2, sheet.height*2), Image.NEAREST).save('/tmp/paint_sheet.png')
