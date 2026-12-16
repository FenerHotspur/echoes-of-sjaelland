/* ===== arayuz: bitmap yazi, HUD, diyalog, menuler (tam cozunurluklu UI tuvali) ===== */
const FIMG=new Image();FIMG.src=FONT.img;const FCACHE={};
function fontCol(c){if(FCACHE[c])return FCACHE[c];if(!FIMG.complete||!FIMG.width)return null;const k=document.createElement('canvas');k.width=FIMG.width;k.height=FIMG.height;const x=k.getContext('2d');x.drawImage(FIMG,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,k.width,k.height);FCACHE[c]=k;return k;}
let FS=4; // yazi pikseli -> gercek piksel
function tw(s,sc){let w=0;for(const ch of s){const gl=FONT.g[ch]||FONT.g['?'];w+=gl[1]+1;}return (w-1)*(sc||1)*FS;}
function tx(s,x,y,o){o=o||{};const sc=(o.sc||1)*FS,col=o.c||'#f4f1e8';s=String(s);let w=tw(s,o.sc);if(o.al==='c')x-=w/2;else if(o.al==='r')x-=w;x=Math.round(x);y=Math.round(y);
 if(o.sh!==false){const sh=fontCol(o.shc||'#141b1b');if(sh)drawStr(sh,s,x+sc/ (o.sc||1)*(o.sc||1),y+sc,sc);}const im=fontCol(col);if(im)drawStr(im,s,x,y,sc);return w;}
function drawStr(im,s,x,y,sc){for(const ch of s){const gl=FONT.g[ch]||FONT.g['?'];const i=gl[0];u.drawImage(im,(i%FONT.cols)*FONT.cw,((i/FONT.cols)|0)*FONT.ch,FONT.cw,FONT.ch,x,y-3*sc,FONT.cw*sc,FONT.ch*sc);x+=(gl[1]+1)*sc;}}
function wrap(s,maxw,sc){const out=[];for(const para of String(s).split('\n')){let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(tw(t,sc)>maxw&&line){out.push(line);line=w;}else line=t;}out.push(line);}return out;}
/* panel: koyu ahsap/tas, 16-bit cerceve */
function panel(x,y,w,h,o){o=o||{};const k=US;x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
 u.fillStyle='#141b1b';u.fillRect(x-k,y-k,w+2*k,h+2*k);u.fillStyle=o.edge||'#e8dcc0';u.fillRect(x,y,w,h);u.fillStyle=o.bg||'rgba(36,40,52,.94)';u.fillRect(x+k,y+k,w-2*k,h-2*k);
 u.fillStyle='rgba(255,255,255,.07)';u.fillRect(x+k,y+k,w-2*k,k);}
function btnIcon(b,x,y){const k=US,r=5.5*k;const col={a:'#57b85a',b:'#e0523f',x:'#4f8fe0',y:'#e8c440',st:'#9aa0aa',se:'#9aa0aa'}[b];
 u.fillStyle='#141b1b';u.beginPath();u.arc(x,y,r+k,0,7);u.fill();u.fillStyle=col;u.beginPath();u.arc(x,y,r,0,7);u.fill();
 const L=b==='st'?'S':b==='se'?'M':b.toUpperCase();const old=FS;FS=Math.max(1,Math.round(k*.75));tx(L,x+FS*.5,y-2.5*FS,{al:'c',c:'#141b1b',sh:false});FS=old;return r*2+2*k;}
function hint(b,label,x,y){const w=btnIcon(b,x+6*US,y+3.5*US);return tx(label,x+w+2*US,y)+w+10*US;}
/* --- HUD --- */
let QFLASH=0,TIPT=0,TIP='';
function tip(k,t){TIP=k;TIPT=t||4;}
function questText(){const q=S.q;if(q>=6)return T('q'+Math.min(9,q));if(q===3)return S.f.draugr>=3?T('q3b'):T('q3',Math.min(3,S.f.draugr||0));return T('q'+Math.min(5,q));}
function hudDraw(dt){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));
 // kalpler
 const hi=IMG.heart;const n=S.max/4;for(let i=0;i<n;i++){const v=Math.max(0,Math.min(4,S.hp-i*4));const fr=v;const hx=8*k+i*15*k,hy=7*k+(S.hp<=4&&S.hp>0?Math.sin(S.time*14)*k*.6:0);u.drawImage(hi,fr*16,0,16,16,Math.round(hx),Math.round(hy),16*k,16*k);}
 // gorev satiri
 QFLASH=Math.max(0,QFLASH-dt);const qy=27*k;const qs=questText();const qw=tw(qs)+14*k;
 u.fillStyle=QFLASH>0?`rgba(255,227,110,${.25+QFLASH*.3})`:'rgba(20,27,27,.55)';u.fillRect(6*k,qy-2*k,qw,12*k);u.fillStyle='#e8c440';u.fillRect(6*k,qy-2*k,2*k,12*k);
 tx(qs,12*k,qy+1*k,{c:'#f4f1e8'});
 // cag rozeti
 const es=T(ERA==='now'?'era_now':'era_past');const ew=tw(es)+16*k;const ex=W-ew-8*k;
 u.fillStyle=ERA==='now'?'rgba(40,90,140,.8)':'rgba(120,70,40,.85)';u.fillRect(ex,7*k,ew,13*k);u.fillStyle='#141b1b';u.fillRect(ex,20*k,ew,k);
 tx(es,ex+8*k,10*k,{c:'#fff'});
 if(S.compass){const bx=W-8*k;hint('y',T('h_shift'),W-tw(T('h_shift'))-30*k,24*k);}
 // malzeme
 let mx=8*k;const my=H-16*k;for(const it of ['trae','sten','jern','fjer','planke']){const c=S.inv[it]||0;if(!c)continue;const s=T('it_'+it)+' '+c;u.fillStyle='rgba(20,27,27,.55)';u.fillRect(mx,my-2*k,tw(s)+8*k,11*k);tx(s,mx+4*k,my,{c:'#e8dcc0'});mx+=tw(s)+12*k;}
 if(S.bow){const s2=T('it_pil')+' '+S.arrows;u.fillStyle='rgba(20,27,27,.55)';u.fillRect(mx,my-2*k,tw(s2)+8*k,11*k);tx(s2,mx+4*k,my,{c:S.arrows?'#cfe6f6':'#ff8080'});}
 // baglamsal tus ipuclari (sag alt)
 if(state==='play'&&!document.body.classList.contains('touch')){let hx=W-8*k;const hs=[];const ctx=contextA();if(ctx)hs.push(['a',ctx]);
  if(PL.mode==='walk'&&PL.lv===1&&S.glider)hs.push(['b',T('h_glide')]);else hs.push(['b',T('h_sprint')]);if(curItem())hs.push(['x',T('i_'+curItem())]);
  for(const [b,l] of hs.reverse()){const w=tw(l)+26*k;hx-=w;hint(b,l,hx,H-17*k);}}
 // ipucu
 if(TIPT>0){TIPT-=dt;const s=T(TIP);const a=Math.min(1,TIPT);u.globalAlpha=a;const w=tw(s)+16*k;u.fillStyle='rgba(20,27,27,.75)';u.fillRect(W/2-w/2,44*k,w,13*k);tx(s,W/2,47*k,{al:'c',c:'#ffe36e'});u.globalAlpha=1;}}
function contextA(){const f=frontPoint(14);for(const n of NPCS)if(n.era===ERA&&Math.hypot(n.x-f.x,n.y-f.y)<16)return T('h_talk');
 for(const o of OBJS){if(!objHere(o,ERA))continue;const fr=footRect(o);if(!fr)continue;if(f.x>fr.x-6&&f.x<fr.x+fr.w+6&&f.y>fr.y-6&&f.y<fr.y+fr.h+6){if(o.d.chest&&!S.f['c_'+o.id])return T('h_open');if(o.d.talk||o.t==='cistdoor')return T('h_talk');}}
 return T('h_attack');}
/* --- dunya ustu: dayaniklilik halkasi (BotW tarzi), acilir yazilar --- */
let STW={a:0};
function worldUi(cx,cy,dt){const fx=ui.width/VW,fy=ui.height/VH;
 const show=S.stam<S.stamMax-0.5||PL.exh;STW.a+=((show?1:0)-STW.a)*Math.min(1,dt*(show?10:2));
 if(STW.a>.02){const x=(PL.x-cx+11)*fx,y=(PL.y-cy-22-PL.z)*fy,r=6.5*US;u.globalAlpha=STW.a;
  u.lineWidth=2.6*US;u.strokeStyle='rgba(20,27,27,.7)';u.beginPath();u.arc(x,y,r,0,7);u.stroke();
  const p=S.stam/S.stamMax;u.lineWidth=1.8*US;u.strokeStyle=PL.exh?(Math.sin(S.time*20)>0?'#ff5040':'#c03020'):p<.25?'#ffb040':'#7ee068';u.beginPath();u.arc(x,y,r,-Math.PI/2,-Math.PI/2+p*Math.PI*2);u.stroke();
  if(S.stamMax>100){u.lineWidth=1*US;u.strokeStyle='rgba(126,224,104,.5)';u.beginPath();u.arc(x,y,r+2.4*US,-Math.PI/2,-Math.PI/2+Math.PI*2*(S.stamMax-100)/100);u.stroke();}u.globalAlpha=1;}
 for(const p of POPS){u.globalAlpha=Math.min(1,p.t*2);tx(p.txt,(p.x-cx)*fx,(p.y-cy)*fy,{al:'c',c:p.c});u.globalAlpha=1;}
 // NPC isareti
 for(const n of NPCS){if(n.era!==ERA)continue;const m=npcMark(n);if(!m)continue;const x=(n.x-cx)*fx,y=(n.y-cy-24+Math.sin(S.time*4)*1.5)*fy;tx(m,x,y,{al:'c',c:'#ffe36e',sc:1.5});}}
/* --- diyalog --- */
let DLG=null;
function say(who,keys,cb){const pages=[];const k=US;const bw=Math.min(ui.width-40*k,380*k);const faceW=who?46*k:0;FS=Math.max(1,Math.round(k));
 for(const key of keys){const lines=wrap(T(key),bw-faceW-20*k,1);for(let i=0;i<lines.length;i+=2)pages.push(lines.slice(i,i+2));}
 DLG={who,pages,p:0,ch:0,cb};state='dlg';}
function dlgUpd(dt){const pg=DLG.pages[DLG.p];const len=pg.join(' ').length;const before=DLG.ch|0;DLG.ch=Math.min(len,DLG.ch+dt*55);if((DLG.ch|0)!==before&&(DLG.ch|0)%3===0)SFX.txt();
 if(P('a')||P('b')){if(DLG.ch<len)DLG.ch=len;else{DLG.p++;SFX.sel();if(DLG.p>=DLG.pages.length){const cb=DLG.cb;DLG=null;state='play';if(cb)cb();}else DLG.ch=0;}}}
function dlgDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));const bw=Math.min(W-40*k,380*k),bh=44*k,bx=W/2-bw/2,by=H-bh-10*k;
 panel(bx,by,bw,bh);let tx0=bx+10*k;
 if(DLG.who){const f=IMG['f_'+DLG.who];if(f){u.fillStyle='#141b1b';u.fillRect(bx+5*k,by+3*k,38*k+2*k,38*k+2*k);u.drawImage(f,bx+6*k,by+4*k,38*k,38*k);}tx0=bx+52*k;
  const nm=T('nm_'+DLG.who);const nw=tw(nm)+12*k;panel(bx+8*k,by-13*k,nw,12*k,{bg:'#e8c440',edge:'#141b1b'});tx(nm,bx+14*k,by-10*k,{c:'#141b1b',sh:false});}
 const pg=DLG.pages[DLG.p];let left=DLG.ch|0;pg.forEach((ln,i)=>{const s=ln.slice(0,Math.max(0,left));left-=ln.length+1;tx(s,tx0,by+10*k+i*15*k);});
 if((DLG.ch|0)>=pg.join(' ').length&&Math.sin(S.time*8)>0){u.fillStyle='#ffe36e';const ax=bx+bw-12*k,ay=by+bh-10*k;u.beginPath();u.moveTo(ax,ay);u.lineTo(ax+6*k,ay);u.lineTo(ax+3*k,ay+4*k);u.fill();}}
/* --- duraklatma menusu: tek ekran, alt menu yok --- */
let PM={i:0};const PITEMS=['m_resume','m_map','m_item','m_lang','m_music','m_sfx','m_shake','m_flash','m_full','m_title'];
function pauseUpd(){if(P('u')){PM.i=(PM.i+PITEMS.length-1)%PITEMS.length;SFX.sel();}if(P('d')){PM.i=(PM.i+1)%PITEMS.length;SFX.sel();}
 const it=PITEMS[PM.i];const lr=P('l')?-1:P('r')?1:0;
 if(it==='m_lang'&&(lr||P('a'))){const i=LANGL.indexOf(LANG);setLang(LANGL[(i+(lr||1)+3)%3]);SFX.ok();}
 if(it==='m_music'&&lr){MUS.vol=Math.max(0,Math.min(1,Math.round((MUS.vol+lr*.1)*10)/10));LS.set('eos_mus',MUS.vol);SFX.sel();}
 if(it==='m_item'&&(lr||P('a'))){cycleItem(lr||1);}
 if(it==='m_shake'&&lr){S.opt.shake=Math.max(0,Math.min(1,Math.round((S.opt.shake+lr*.25)*4)/4));shake(3,.2);SFX.sel();}
 if(it==='m_flash'&&(lr||P('a'))){S.opt.flash=S.opt.flash?0:1;SFX.sel();}
 if(it==='m_sfx'&&lr){SFXV=Math.max(0,Math.min(1,Math.round((SFXV+lr*.1)*10)/10));LS.set('eos_sfx',SFXV);SFX.sel();}
 if(P('a')){if(it==='m_resume'){state='play';SFX.ok();}else if(it==='m_map'){state='map';SFX.ok();}else if(it==='m_full'){toggleFull();}else if(it==='m_title'){save();state='title';TM.i=0;SFX.ok();}}
 if(P('st')||P('b')){state='play';SFX.sel();}}
function toggleFull(){try{if(window.HHAndroid)return;if(!document.fullscreenElement)document.documentElement.requestFullscreen();else document.exitFullscreen();}catch(e){}}
function bar(x,y,w,v){const k=US;u.fillStyle='#141b1b';u.fillRect(x,y,w,6*k);u.fillStyle='#e8c440';u.fillRect(x+k,y+k,(w-2*k)*v,4*k);}
function pauseDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));u.fillStyle='rgba(10,14,20,.55)';u.fillRect(0,0,W,H);
 const pw=Math.min(W-20*k,380*k),ph=228*k,px=W/2-pw/2,py=H/2-ph/2;panel(px,py,pw,ph);
 tx(T('paused'),px+16*k,py+10*k,{c:'#e8c440',sc:2});
 const lx=px+16*k,col=px+pw*.52;
 PITEMS.forEach((it,i)=>{const y=py+38*k+i*18*k;const on=i===PM.i;if(on){u.fillStyle='rgba(232,196,64,.18)';u.fillRect(lx-6*k,y-4*k,col-lx-4*k,15*k);tx('→',lx-4*k,y,{c:'#e8c440'});}
  let s=T(it);if(it==='m_lang')s+=':  '+{da:'DANSK',en:'ENGLISH',tr:'TÜRKÇE'}[LANG];if(it==='m_item')s+=': '+(curItem()?T('i_'+curItem()):'—');if(it==='m_flash')s+=': '+T(S.opt.flash?'m_off':'m_on');tx(s,lx+8*k,y,{c:on?'#fff':'#c8c2b4'});
  if(it==='m_music')bar(lx+8*k+tw(s)+8*k,y,50*k,MUS.vol);if(it==='m_shake')bar(lx+8*k+tw(s)+8*k,y,50*k,S.opt.shake);if(it==='m_sfx')bar(lx+8*k+tw(s)+8*k,y,50*k,SFXV);});
 // canta
 const ix=col+6*k;let iy=py+38*k;tx(T('m_inv'),ix,py+22*k,{c:'#e8c440'});
 const items=[];if(S.compass)items.push('i_compass');if(S.bow)items.push('i_bow');if(S.glider)items.push('i_glider');if(S.acorn)items.push('i_acorn');if(S.f.key)items.push('i_key');if(S.sword>1)items.push('i_sword2');if(S.stamMax>100)items.push('i_shard');if(S.hook)items.push('i_hook');if(S.echoRune)items.push('i_echo');if(S.f.bosskey&&!S.f.troll)items.push('i_bosskey');
 for(const it of items){tx('★ '+T(it),ix,iy,{c:'#f4f1e8'});iy+=13*k;}iy+=4*k;
 for(const it of ['trae','sten','jern','fjer','planke']){const c=S.inv[it]||0;tx(T('it_'+it)+': '+c,ix,iy,{c:c?'#e8dcc0':'#7a7468'});iy+=12*k;}
 if(S.bow){tx(T('it_pil')+': '+S.arrows,ix,iy,{c:'#cfe6f6'});iy+=12*k;}tx('♥ '+((S.hpc||0)%4)+'/4',ix,iy,{c:'#ff8a9a'});
 let hx=px+pw-8*k;for(const [b,l] of [['b',T('h_back')],['a',T('h_ok')]]){const w=tw(l)+26*k;hx-=w;hint(b,l,hx,py+ph-14*k);}}
/* --- harita --- */
function mapUpd(){if(P('b')||P('st')||P('se')||P('a')){state='play';SFX.sel();}}
function questTarget(){const q=S.q;if(q===6)return AREA==='frb'?{x:1,y:44,era:ERA}:null;if(q===7)return AREA==='valby'?{x:22,y:25,era:'past'}:AREA==='frb'?{x:1,y:44,era:ERA}:null;if(q>=8)return null;if(q===0)return{x:83,y:55,era:'now'};if(q===1)return null;if(q===2)return{x:40,y:48,era:'past'};if(q===3)return{x:70,y:10,era:'past'};if(q===4)return{x:82,y:51,era:'now'};return null;}
function mapDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));u.fillStyle='rgba(10,14,20,.7)';u.fillRect(0,0,W,H);
 const sc=Math.min((W-60*k)/(MW*16),(H-70*k)/(MH*16));const mw=MW*16*sc,mh=MH*16*sc,mx=W/2-mw/2,my=H/2-mh/2+8*k;panel(mx-6*k,my-6*k,mw+12*k,mh+12*k);
 u.imageSmoothingEnabled=true;u.drawImage(GROUND[ERA],mx,my,mw,mh);u.imageSmoothingEnabled=false;
 for(const o of OBJS){if(!objHere(o,ERA)||!['palace','pavilion','longhouse','farm','mill','mound','cistdoor','pyramid'].includes(o.t))continue;const im=objImg(o);if(im)u.drawImage(im,mx+o.x*sc,my+o.y*sc,im.width*sc,im.height*sc);}
 tx(T(ERA==='now'?'era_now':'era_past'),W/2,my-22*k,{al:'c',c:'#e8c440',sc:1.5});
 const qt=questTarget();if(qt&&Math.sin(S.time*6)>-.3){const x=mx+(qt.x*16+8)*sc,y=my+(qt.y*16+8)*sc;tx('★',x,y-5*k,{al:'c',c:qt.era===ERA?'#ffe36e':'#9a8a50',sc:1.5});}
 for(const n of NPCS)if(n.era===ERA){u.fillStyle='#4fb0ff';u.fillRect(mx+n.x*sc-2*k,my+n.y*sc-4*k,4*k,4*k);}
 const px=mx+PL.x*sc,py=my+PL.y*sc;u.fillStyle='#141b1b';u.beginPath();u.arc(px,py,5*k,0,7);u.fill();u.fillStyle='#ff4a4a';u.beginPath();u.arc(px,py,3.5*k,0,7);u.fill();
 hint('b',T('h_back'),W-tw(T('h_back'))-36*k,H-18*k);}
/* --- uretim (Ulf) --- */
const RECIPES=[{k:'cr_planke',need:{trae:3},give:()=>{S.inv.planke=(S.inv.planke||0)+1;}},{k:'cr_pil',need:{trae:1,fjer:1},give:()=>{S.arrows+=5;}},{k:'cr_sword',need:{jern:2,trae:1},give:()=>{S.sword=2;},once:()=>S.sword>1}];
let CR={i:0,msg:'',mt:0};
function craftUpd(dt){CR.mt=Math.max(0,CR.mt-dt);if(P('u')){CR.i=(CR.i+2)%3;SFX.sel();}if(P('d')){CR.i=(CR.i+1)%3;SFX.sel();}if(P('b')||P('st')){state='play';SFX.sel();save();}
 if(P('a')){const r=RECIPES[CR.i];if(r.once&&r.once()){SFX.no();return;}const ok=Object.entries(r.need).every(([m,n])=>(S.inv[m]||0)>=n);
  if(!ok){CR.msg='cr_need';CR.mt=1.5;SFX.no();return;}for(const [m,n] of Object.entries(r.need))S.inv[m]-=n;r.give();CR.msg='cr_made';CR.mt=1.5;SFX.item();shake(1,.1);}}
function craftDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));u.fillStyle='rgba(10,14,20,.5)';u.fillRect(0,0,W,H);
 const pw=Math.min(W-20*k,330*k),ph=130*k,px=W/2-pw/2,py=H/2-ph/2;panel(px,py,pw,ph);
 const f=IMG.f_ulf;if(f){u.drawImage(f,px+10*k,py+10*k,38*k,38*k);}tx(T('cr_title'),px+56*k,py+12*k,{c:'#e8c440',sc:1.5});
 RECIPES.forEach((r,i)=>{const y=py+46*k+i*22*k,on=i===CR.i;if(on){u.fillStyle='rgba(232,196,64,.18)';u.fillRect(px+8*k,y-5*k,pw-16*k,19*k);}
  const done=r.once&&r.once();tx((on?'→ ':'  ')+T(r.k)+(done?'  ★':''),px+12*k,y,{c:done?'#7a7468':on?'#fff':'#c8c2b4'});
  let nx=px+pw*.55;for(const [m,n] of Object.entries(r.need)){const have=S.inv[m]||0;const s=T('it_'+m)+' '+have+'/'+n;tx(s,nx,y,{c:have>=n?'#7ee068':'#ff8080'});nx+=tw(s)+10*k;}});
 if(CR.mt>0)tx(T(CR.msg),W/2,py+ph-14*k,{al:'c',c:CR.msg==='cr_made'?'#7ee068':'#ff8080'});
 else{let hx=px+pw-8*k;for(const [b,l] of [['b',T('h_back')],['a',T('h_ok')]]){const w=tw(l)+26*k;hx-=w;hint(b,l,hx,py+ph-14*k);}}}
/* --- baslik --- */
let TM={i:0,warn:false,t:0};
function titleItems(){const a=[];if(LS.get('eos_save',null))a.push('t_continue');a.push('t_new','t_lang');return a;}
function titleUpd(dt){TM.t+=dt;S.time+=dt;const it=titleItems();if(P('u')){TM.i=(TM.i+it.length-1)%it.length;TM.warn=false;SFX.sel();}if(P('d')){TM.i=(TM.i+1)%it.length;TM.warn=false;SFX.sel();}
 const c=it[TM.i];if(c==='t_lang'&&(P('l')||P('r')||P('a'))){const i=LANGL.indexOf(LANG);setLang(LANGL[(i+(P('l')?-1:1)+3)%3]);SFX.ok();return;}
 if(P('a')||P('st')){if(c==='t_continue'){load();SFX.ok();}else if(c==='t_new'){if(LS.get('eos_save',null)&&!TM.warn){TM.warn=true;SFX.no();return;}newGame();SFX.ok();}}}
function titleDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));
 const ga=Math.min(1,TM.t/1.2);u.globalAlpha=ga;
 const t1='ECHOES',t2='of Sjælland';tx(t1,W/2,H*.2,{al:'c',c:'#f4f1e8',sc:5,shc:'#2a1a40'});tx(t2,W/2,H*.2+40*k,{al:'c',c:'#e8c440',sc:2.5,shc:'#2a1a40'});
 tx(T('title_sub'),W/2,H*.2+64*k,{al:'c',c:'#cfe6f6'});
 const it=titleItems();it.forEach((c,i)=>{const y=H*.58+i*18*k,on=i===TM.i;let s=T(c);if(c==='t_lang')s='← '+s+' →';
  if(on){const w=tw(s)+30*k;u.fillStyle='rgba(20,27,27,.6)';u.fillRect(W/2-w/2,y-4*k,w,16*k);}tx(s,W/2,y,{al:'c',c:on?'#ffe36e':'#e8dcc0'});});
 if(TM.warn)tx(T('t_newwarn'),W/2,H*.58+it.length*18*k+6*k,{al:'c',c:'#ff8080'});
 u.globalAlpha=1;tx(T('cred'),W/2,H-14*k,{al:'c',c:'#9aa0aa'});tx('v0.1',8*k,H-14*k,{c:'#6a7080'});}
/* --- bitis kartlari --- */
let END={t:0};
function endUpd(dt){END.t+=dt;if(END.t>2&&(P('a')||P('st'))){state='play';if(END.part===2){S.q=9;S.bossOn=0;gotoArea('valby',22,27);}else S.q=6;QFLASH=1.5;save();tip('end4',5);}}
function endDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));const a=Math.min(1,END.t/1.5);u.fillStyle=`rgba(8,10,16,${a*.92})`;u.fillRect(0,0,W,H);
 const L=END.part===2?['e2_1','e2_2']:['end1','end2'];L.forEach((s,i)=>{const al=Math.max(0,Math.min(1,END.t-1-i*1.2));u.globalAlpha=al;tx(T(s),W/2,H*.32+i*20*k,{al:'c',c:'#e8dcc0',sc:1.3});});
 u.globalAlpha=Math.max(0,Math.min(1,END.t-3.6));tx(T(END.part===2?'e2_3':'end3'),W/2,H*.52,{al:'c',c:'#e8c440',sc:3});tx(T('cred'),W/2,H*.68,{al:'c',c:'#9aa0aa'});
 if(END.t>4.5&&Math.sin(END.t*4)>0)tx(T('t_press'),W/2,H*.8,{al:'c',c:'#fff'});u.globalAlpha=1;}
/* --- olum --- */
let DEAD={t:0};
function deadUpd(dt){DEAD.t+=dt;if(DEAD.t>1.2&&(P('a')||P('st'))){respawn();SFX.ok();}}
function deadDraw(){const k=US,W=ui.width,H=ui.height;FS=Math.max(1,Math.round(k));const a=Math.min(.8,DEAD.t);u.fillStyle=`rgba(40,0,10,${a})`;u.fillRect(0,0,W,H);
 if(DEAD.t>.6){tx(T('dead'),W/2,H*.4,{al:'c',c:'#ff8080',sc:3});tx(T('dead_a'),W/2,H*.55,{al:'c',c:'#fff'});}}
