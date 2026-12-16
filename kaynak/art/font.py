"""NinjaAdventure TTF (CC0) -> 1-bit bitmap atlas, eksik DA/TR glifleri elle eklenir."""
from PIL import Image, ImageDraw, ImageFont
import json, base64, io
TTF='/home/claude/dl/nafull/Ninja Adventure - Asset Pack/Ui/Font/NormalFont.ttf'
CW,CH,BASE=10,13,10   # hucre, taban cizgisi y
SC=20
fnt=ImageFont.truetype(TTF,9*SC)
fnt9=ImageFont.truetype(TTF,9)
CH_LIST=[chr(c) for c in range(32,127)]+list('æÆåÅéÉçÇöÖüÜäÄâ°')
def render(ch):
    im=Image.new('L',((CW+4)*SC,CH*SC),0);d=ImageDraw.Draw(im)
    d.text((0,BASE*SC),ch,font=fnt,fill=255,anchor='ls')
    adv=round(fnt.getlength(ch)/SC)
    return [[1 if im.getpixel((x*SC+SC//2,y*SC+SC//2))>127 else 0 for x in range(CW)] for y in range(CH)],adv
G={}
for c in CH_LIST: G[c]=render(c)
def cp(c): b,a=G[c];return [r[:] for r in b],a
def put(b,pts):
    for x,y in pts:
        if 0<=y<CH and 0<=x<CW: b[y][x]=1
def clear_above(b,y0):
    for y in range(y0): b[y]=[0]*CW
def bbox(b):
    ys=[y for y in range(CH) if any(b[y])];xs=[x for x in range(CW) if any(b[y][x] for y in range(CH))]
    return min(xs),min(ys),max(xs),max(ys)
# daha okunakli i/j/l
def blank0(a): return [[0]*CW for _ in range(CH)],a
b,a=blank0(3);put(b,[(1,3)]+[(1,y) for y in range(5,10)]);G['i']=(b,a)
b,a=blank0(3);put(b,[(1,y) for y in range(3,10)]);G['l']=(b,a)
b,a=blank0(4);put(b,[(2,3)]+[(2,y) for y in range(5,11)]+[(0,11),(1,11)]);G['j']=(b,a)
# o/O + egik cizgi
for src,dst in (('o','ø'),('O','Ø')):
    b,a=cp(src);x0,y0,x1,y1=bbox(b)
    n=y1-y0+2
    for i in range(n): put(b,[(x0+round(i*(x1-x0+1)/n)-0, y1+1-i)])
    G[dst]=(b,a)
# ı: noktasiz
b,a=cp('i');x0,y0,x1,y1=bbox(b);ys=[y for y in range(CH) if any(b[y])]
# noktayi sil: ilk bos satira kadar ust kisim
top=ys[0];y=top
while any(b[y]): y+=1
for yy in range(top,y): b[yy]=[0]*CW
G['ı']=(b,a)
# İ: I + nokta
b,a=cp('I');x0,y0,x1,y1=bbox(b);cx=(x0+x1)//2
put(b,[(cx,y0-2)] + ([(cx+1,y0-2)] if (x1-x0)%2 else []));G['İ']=(b,a)
# g/G + breve
def breve(b,y):
    x0,_,x1,_=bbox(b);put(b,[(x0,y-1),(x1,y-1)]+[(x,y) for x in range(x0+1,x1)])
for src,dst,up in (('g','ğ',2),('G','Ğ',3)):
    b,a=cp(src);x0,y0,x1,y1=bbox(b);breve(b,y0-up+1 if src=='g' else y0-2);G[dst]=(b,a)
# s/S + cedilla (c-cedilla'nin altindan)
bc,_=G['ç'];bp,_=G['c'];ced=[(x,y) for y in range(CH) for x in range(CW) if bc[y][x] and not bp[y][x]]
for src,dst in (('s','ş'),('S','Ş')):
    b,a=cp(src);x0,y0,x1,y1=bbox(b);cx0=min(x for x,y in ced) if ced else 0;bx0,_,bx1,_=bbox(bp)
    off=(x0+x1)//2-(bx0+bx1)//2
    yy0=min(y for x,y in ced) if ced else 0;_,_,_,cy1=bbox(bp)
    put(b,[(x+off,y-cy1+y1) for x,y in ced]);G[dst]=(b,a)
# semboller
def blank(a): return [[0]*CW for _ in range(CH)],a
b,a=blank(8);put(b,[(1,4),(2,4),(4,4),(5,4)]+[(x,5) for x in range(0,7)]+[(x,6) for x in range(0,7)]+[(x,7) for x in range(1,6)]+[(x,8) for x in range(2,5)]+[(3,9)]);G['♥']=(b,a)
b,a=blank(8);put(b,[(x,6) for x in range(0,6)]+[(4,4),(5,5),(6,6),(5,7),(4,8)]);G['→']=(b,a)
b,a=blank(8);put(b,[(x,6) for x in range(1,7)]+[(2,4),(1,5),(0,6),(1,7),(2,8)]);G['←']=(b,a)
b,a=blank(8);put(b,[(3,y) for y in range(4,10)]+[(1,6),(2,5),(3,4),(4,5),(5,6)]);G['↑']=(b,a)
b,a=blank(8);put(b,[(3,y) for y in range(3,9)]+[(1,7),(2,8),(3,9),(4,8),(5,7)]);G['↓']=(b,a)
b,a=blank(7);put(b,[(0,9),(2,9),(4,9)]);G['…']=(b,a)
b,a=blank(8);put(b,[(x,6) for x in range(0,8)]);G['—']=(b,a)
b,a=blank(8);put(b,[(3,2),(2,4),(3,4),(4,4),(1,5),(2,5),(3,5),(4,5),(5,5)]+[(x,3) for x in range(3,4)]+[(0,5),(6,5),(2,6),(3,6),(4,6),(1,7),(2,7),(4,7),(5,7),(1,8),(5,8),(2,3),(4,3)]);G['★']=(b,a)
b,a=blank(3);put(b,[(1,4),(1,5),(0,6)]);G['’']=(b,a)
b,a=blank(3);put(b,[(1,4),(0,5),(0,6)]);G['‘']=(b,a)
b,a=blank(5);put(b,[(1,4),(0,5),(0,6),(3,4),(2,5),(2,6)]);G['“']=(b,a)
b,a=blank(5);put(b,[(1,4),(1,5),(0,6),(3,4),(3,5),(2,6)]);G['”']=(b,a)
b,a=blank(5);put(b,[(1,9),(1,10),(0,11),(3,9),(3,10),(2,11)]);G['„']=(b,a)
b,a=blank(3);put(b,[(1,6)]);G['·']=(b,a)
chars=list(G.keys());cols=16;rows=(len(chars)+cols-1)//cols
atlas=Image.new('RGBA',(cols*CW,rows*CH),(0,0,0,0))
meta={}
for i,c in enumerate(chars):
    b,a=G[c];ox,oy=(i%cols)*CW,(i//cols)*CH
    for y in range(CH):
        for x in range(CW):
            if b[y][x]: atlas.putpixel((ox+x,oy+y),(255,255,255,255))
    meta[c]=[i,max(a,1) if c!=' ' else 3]
atlas.save('/tmp/font_atlas.png')
big=atlas.resize((atlas.width*4,atlas.height*4),Image.NEAREST);bg=Image.new('RGBA',big.size,(30,30,40,255));bg.alpha_composite(big);bg.save('/tmp/font_big.png')
buf=io.BytesIO();atlas.save(buf,'PNG')
json.dump({'img':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode(),'cw':CW,'ch':CH,'base':BASE,'cols':cols,'g':meta},open('/home/claude/eos/font.json','w'),ensure_ascii=False)
print(len(chars),'glyph')
