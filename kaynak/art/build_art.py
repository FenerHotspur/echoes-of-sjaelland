import colorsys
import os
"""Tum gorsel varliklari tek JSON'a toplar (data URI). Kaynak: Ninja Adventure (CC0) + paint.py (kendi cizimlerimiz)."""
import base64, io, json, colorsys, sys
from PIL import Image
sys.path.insert(0, '/home/claude/eos/art')
import paint
from autotile import build as autobuild

NA = '/home/claude/dl/na/'
FLOOR = NA + 'content/map/tileset_floor.png'
VIL = NA + 'content/map/tileset_village_abandoned.png'

def uri(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def remap(im, mp, tol=10):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] == 0: continue
            for s, d in mp.items():
                if abs(p[0]-s[0]) + abs(p[1]-s[1]) + abs(p[2]-s[2]) <= tol: px[x, y] = d + (p[3],); break
    return im

def hue(im, dh=0.0, ds=1.0, dv=1.0, keep_dark=True, only=None):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            if keep_dark and r + g + b < 120: continue
            h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
            if only and not only(h, s, v): continue
            h = (h + dh) % 1; s = min(1, s*ds); v = min(1, v*dv)
            rr, gg, bb = colorsys.hsv_to_rgb(h, s, v); px[x, y] = (int(rr*255), int(gg*255), int(bb*255), a)
    return im

A = {}
fl = Image.open(FLOOR).convert('RGBA')
blk = fl.crop((0, 112, 176, 208))            # satir 7..12 (dirt-on-grass blok + cim cesitleri)
DIRT = {(211,134,95): None, (189,121,89): None}
GRASS_NOW = {(173,188,58): (166,196,70), (168,161,41): (150,178,52)}
GRASS_PAST = {(173,188,58): (118,160,64), (168,161,41): (96,136,52)}
def variant(grass, path):
    mp = dict(grass); mp.update(path); return remap(blk, mp)
A['t_now_path'] = uri(variant(GRASS_NOW, {(211,134,95): (226,212,176), (189,121,89): (202,186,150)}))   # cakil yol
A['t_now_water'] = uri(variant(GRASS_NOW, {(211,134,95): (74,148,196), (189,121,89): (110,180,220)}))
A['t_past_path'] = uri(variant(GRASS_PAST, {}))
A['t_past_water'] = uri(variant(GRASS_PAST, {(211,134,95): (58,116,150), (189,121,89): (92,150,176)}))
table, _ = autobuild(FLOOR, range(0, 11), range(7, 11), [(211,134,95),(189,121,89)])
TABLE = [[tx, ty-7] for tx, ty in table]   # blk'a gore
# animasyonlu cicekler
A['flowers'] = uri(Image.open(NA + 'content/map/tileset_animated.png').convert('RGBA'))
# koy sprite'lari
vil = Image.open(VIL).convert('RGBA')
def vc(x, y, w, h): return vil.crop((x*16, y*16, (x+w)*16, (y+h)*16))
SPR = dict(tree=vc(4, 6, 2, 2), tree_big=vc(0, 6, 4, 3), bush=vc(4, 5, 1, 1), bush2=vc(5, 5, 1, 1), log=vc(6, 6, 1, 2), stump=vc(6, 8, 1, 1),
           rock=vc(7, 6, 2, 2), rock_s=vc(8, 3, 1, 1), frog=vc(9, 6, 2, 2), ruin=vc(0, 0, 4, 3), cabin=vc(12, 6, 4, 5))
for k, im in SPR.items():
    A['s_' + k] = uri(im)
    if k in ('tree', 'tree_big', 'bush', 'bush2'): A['s_' + k + '_past'] = uri(remap(im, {(173,188,58): (118,160,64), (168,161,41): (96,136,52), (116,163,52): (80,128,52)}, 12))
# kendi cizimlerimiz
for k, f in paint.ALL.items(): A['p_' + k] = uri(f())
A['p_cliff_now'] = uri(paint.cliff_tile('face_now')); A['p_cliff_past'] = uri(paint.cliff_tile('face_past'))
# karakterler (64x112: 4 sutun yon x 7 satir)
nin = Image.open(NA + 'content/character/ninja_blue/sprite.png').convert('RGBA')
sam = Image.open(NA + 'content/character/samurai_green/samurai_green.png').convert('RGBA')
samb = Image.open(NA + 'content/character/samurai_blue/sprite.png').convert('RGBA')
BL=lambda h,s,v:0.42<h<0.66 and s>0.2
GR=lambda h,s,v:0.2<h<0.42 and s>0.2
TE=lambda h,s,v:0.42<h<0.6 and s>0.2
OR=lambda h,s,v:(h<0.1 or h>0.95) and s>0.4
FULL='/home/claude/dl/nafull/Ninja Adventure - Asset Pack/'
CHMAP=dict(hero='Boy',inge='Woman',guide='Inspector',kid='Child',jogger='Villager3',ragnhild='OldWoman',ulf='Villager2',miller='OldMan2',draugr='Skeleton',echo='Spirit')
CH={k:Image.open(FULL+'Actor/Character/'+v+'/SpriteSheet.png').convert('RGBA') for k,v in CHMAP.items()}
for k,v in CHMAP.items(): A['f_'+k]=uri(Image.open(FULL+'Actor/Character/'+v+'/Faceset.png').convert('RGBA'))
for k, im in CH.items(): A['c_' + k] = uri(im)
A['c_boar'] = uri(Image.open(FULL+'Actor/Animal/WildBoar/SpriteSheet.png').convert('RGBA'))
A['p_sails_anim'] = uri(Image.open(FULL+'Backgrounds/Animated/MillPropeller/MillPropeller_A_64x64.png').convert('RGBA'))
A['fx_ripple'] = uri(Image.open(FULL+'Backgrounds/Animated/Water Ripples/SpriteSheet16x16.png').convert('RGBA'))
A['fx_slash'] = uri(Image.open(FULL+'FX/Attack/SlashCurved/SpriteSheet.png').convert('RGBA'))
A['fx_smoke'] = uri(Image.open(FULL+'FX/Smoke/Smoke/SpriteSheet.png').convert('RGBA'))
A['fx_spark'] = uri(Image.open(FULL+'FX/Magic/Circle/SpriteSheetSpark.png').convert('RGBA'))
A['shadow'] = uri(Image.open(NA + 'content/character/Shadow.png').convert('RGBA'))
A['heart'] = uri(Image.open(NA + 'content/ui/heart.png').convert('RGBA'))
for k in ('big_sword', 'axe', 'club'):
    A['w_' + k] = uri(Image.open(NA + f'content/weapon/{k}/sprite.png').convert('RGBA'))
for k in ('leaf', 'snow', 'rain', 'cloud', 'fog', 'raylight'):
    A['fx_' + k] = uri(Image.open(NA + f'system/environment/fx/{k}.png').convert('RGBA'))
for k in ('particle_grass', 'particle_leaf_pink', 'particle_rock', 'particle_wood'):
    A[k] = uri(Image.open(NA + f'content/particle/{k}.png').convert('RGBA'))
A['grass_cut'] = uri(Image.open(NA + 'content/destroyable/grass.png').convert('RGBA'))

TSN=Image.open(FULL+'Backgrounds/Tilesets/TilesetNature.png').convert('RGBA')
NC={'pine':(32,0,32,32),'bigpine':(0,32,64,48),'bigrnd':(64,32,64,48),'cherry':(0,288,48,48),'oak48':(48,288,48,48),'autumn':(144,288,48,48),'stump':(0,132,32,24),
 'g3':(48,160,16,16),'g4':(64,160,16,16),'g5':(80,160,16,16),'g7':(112,160,16,16),'g8':(128,160,16,16),'g9':(144,160,16,16),
 'f0':(0,176,16,16),'f1':(16,176,16,16),'f2':(32,176,16,16),'f3':(48,176,16,16),'f6':(96,176,16,16),'f7':(112,176,16,16),'rbs':(208,132,48,24),'rgs':(256,132,48,24)}
for k,(x,y,w,h) in NC.items(): A['n_'+k]=uri(TSN.crop((x,y,x+w,y+h)))
TRL=Image.open(FULL+'Backgrounds/Tilesets/TilesetRelief.png').convert('RGBA')
A['r_face_now']=uri(TRL.crop((64,0,112,48)));A['r_face_past']=uri(TRL.crop((64,80,112,128)))

# --- Bolum 2: zindan, Tas Troll, yarasa ---
TD=Image.open(FULL+'Backgrounds/Tilesets/TilesetDungeon.png').convert('RGBA')
cr=lambda x,y: TD.crop((x*16,y*16,x*16+16,y*16+16))
A['d_lock']=uri(cr(0,0));A['d_plate']=uri(cr(0,1));A['d_plate_dn']=uri(cr(1,1));A['d_spike']=uri(cr(4,1));A['d_block']=uri(cr(11,3))
A['d_brazier']=uri(cr(2,2));A['d_brazier_off']=uri(cr(2,3));A['d_crystal']=uri(cr(10,3))
mb=cr(11,3).copy();px=mb.load()
import random as _r
_r.seed(3)
for yy in range(16):
    for xx in range(16):
        r,g,b,a=px[xx,yy]
        if a and (yy<7 or _r.random()<.25) and r+g+b>200: px[xx,yy]=(int(r*.55),int(g*.85),int(b*.45),a)
A['d_block_moss']=uri(mb)
def stone(im):
    im=im.convert('RGBA');p=im.load()
    for yy in range(im.height):
        for xx in range(im.width):
            r,g,b,a=p[xx,yy]
            if not a: continue
            h,s_,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
            if 0.12<h<0.45 and s_>0.25:  # yesil govde -> tas grisi
                v2=v*.92;p[xx,yy]=(int(150*v2),int(146*v2),int(138*v2),a)
    return im
for nm in ('Walk','Idle','Hit'):
    A['troll_'+nm.lower()]=uri(stone(Image.open(FULL+'Actor/Boss/DemonCyclop2/'+nm+'.png')))
A['f_troll']=uri(stone(Image.open(FULL+'Actor/Boss/DemonCyclop2/Faceset.png')))
A['c_bat']=uri(Image.open(FULL+'Actor/Monster/BlueBat/SpriteSheet.png').convert('RGBA'))
for k,v in dict(sigrid='Villager5',esben='Child',stationmaster='Inspector').items():
    A['c_'+k]=uri(Image.open(FULL+'Actor/Character/'+v+'/SpriteSheet.png').convert('RGBA'));A['f_'+k]=uri(Image.open(FULL+'Actor/Character/'+v+'/Faceset.png').convert('RGBA'))
json.dump(dict(img=A, table=TABLE), open('/home/claude/eos/assets.json', 'w'))
print('ok', len(A), sum(len(v) for v in A.values()) // 1024, 'KB')
