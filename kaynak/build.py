import json, base64, sys, os
sys.path.insert(0, '/home/claude/eos/art')
import mapgen
R='/home/claude/eos/'
src=''.join(open(R+'src/'+f).read()+'\n' for f in ['core.js','world.js','actors.js','items.js','ui.js','main.js'])
A=json.load(open(R+'assets.json'))
F=json.load(open(R+'font.json'))
uri=lambda p,m:'data:'+m+';base64,'+base64.b64encode(open(p,'rb').read()).decode()
MUS={k:uri(R+f'audio/{k}.ogg','audio/ogg') for k in ('title','now','past','cave','boss','valby')}
SFX={f[:-4]:uri(R+'audio/sfx/'+f,'audio/ogg') for f in sorted(os.listdir(R+'audio/sfx'))}
L={k:json.load(open(R+f'lang/{k}.json')) for k in ('da','en','tr')}
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
src=src.replace('/*ASSETS*/',J(A)).replace('/*FONT*/',J(F)).replace('/*MUSIC*/',J(MUS)).replace('/*SFX*/',J(SFX)).replace('/*MAP*/',J(mapgen.build()))
for k in L: src=src.replace('/*LANG_'+k.upper()+'*/',J(L[k]))
html=open(R+'tpl.html').read().replace('/*JS*/',src)
os.makedirs(R+'out',exist_ok=True);open(R+'out/index.html','w').write(html)
# eksik anahtar / glif kontrolu
import re
used=set(re.findall(r"T\('([a-z0-9_]+)'",src))|set(re.findall(r"'((?:n|q|g|r|u|m|i|k|j|cr|it|nm|h|t|p|end|chest|plant|dam|cist|sign|tip|era)_?[a-z0-9_]*)'",''))
miss={k:[x for x in used if x not in L[k]] for k in L}
print('eksik anahtar:',{k:v for k,v in miss.items() if v})
lits=set(c for s in re.findall(r"'([^'\\n]{1,40})'",open(R+'src/ui.js').read()) for c in s)
print('fontta olmayan ui literal:',[c for c in lits if c not in F['g'] and ord(c)>127])
print('boyut',len(html)//1024,'KB')
