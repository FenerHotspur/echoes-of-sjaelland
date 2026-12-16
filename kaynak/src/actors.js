/* ===== oyuncu, dusmanlar, mermiler, parcaciklar ===== */
const PL={x:0,y:0,dir:0,mode:'walk',fr:0,ft:0,lv:0,z:0,vz:0,inv:0,atk:0,atkCd:0,roll:0,rx:0,ry:0,bTime:0,exh:false,stamT:0,safe:{x:0,y:0,era:'now'},climbX:0,kx:0,ky:0,bowT:0,swim:0};
const DIRV=[[0,1],[0,-1],[-1,0],[1,0]]; // 0 asagi,1 yukari,2 sol,3 sag (sprite sutunlari)
function pbox(x,y){return {x:(x==null?PL.x:x)-5,y:(y==null?PL.y:y)-4,w:10,h:6};}
function feetTile(){return tileAt(ERA,Math.floor(PL.x/16),Math.floor((PL.y-1)/16));}
let ENEMIES=[],SHOTS=[],PARTS=[],POPS=[];
function popText(txt,x,y,c){POPS.push({txt,x,y,c:c||'#fff',t:1.2});}
function burst(x,y,col,n,sp){for(let i=0;i<(n||8);i++){const a=Math.random()*6.28,s=(sp||60)*(.4+Math.random());PARTS.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,t:.4+Math.random()*.4,c:col});}}
function initEnemies(){ENEMIES=[];const pre=AREA==='frb'?'e':AREA+'_e';AD.enemies.forEach(([t,x,y,era],i)=>{ENEMIES.push({t,id:pre+i,x:x*16+8,y:y*16+8,hx:x*16+8,hy:y*16+8,era,hp:t==='draugr'?4:t==='bat'?1:3,max:t==='draugr'?4:t==='bat'?1:3,dir:0,fr:0,ft:0,st:'idle',t0:Math.random()*2,wx:0,wy:0,cx:0,cy:0,inv:0,kx:0,ky:0,dead:false});});}
/* --- hareket yardimcisi: eksen eksen dene --- */
function tryMove(dx,dy,lv){const any=feetTile()==='s';let moved=false;
 if(dx){const nb=pbox(PL.x+dx,PL.y);const s=solidAt(ERA,nb,any?-1:lv);if(!s||(any&&s==='L'&&okStair(nb)))PL.x+=dx,moved=true;else if(s==='L'||typeof s==='object'){PL.blk=s;}}
 if(dy){const nb=pbox(PL.x,PL.y+dy);const s=solidAt(ERA,nb,any?-1:lv);if(!s||(any&&s==='L'&&okStair(nb)))PL.y+=dy,moved=true;else PL.blk=s;}
 return moved;}
function okStair(b){for(let ty=Math.floor(b.y/16);ty<=Math.floor((b.y+b.h-1)/16);ty++)for(let tx=Math.floor(b.x/16);tx<=Math.floor((b.x+b.w-1)/16);tx++){const c=tileAt(ERA,tx,ty);if(SOLIDT.includes(c)||c==='c')return false;}return true;}
function stamUse(n){PL.stamT=.7;S.stam=Math.max(0,S.stam-n);if(S.stam<=0&&!PL.exh){PL.exh=true;SFX.no();}}
function hurt(dmg,fx,fy){if(PL.inv>0||PL.roll>0||state!=='play')return;S.hp-=dmg;PL.inv=1;SFX.hurt();rumble(120);shake(3,.2);const d=Math.hypot(PL.x-fx,PL.y-fy)||1;PL.kx=(PL.x-fx)/d*160;PL.ky=(PL.y-fy)/d*160;
 if(S.hp<=0){S.hp=0;die();}}
function die(){state='dead';DEAD={t:0};}
function respawn(){S.hp=S.max;if(PL.safe.area&&PL.safe.area!==AREA)gotoArea(PL.safe.area,null,null,true);ERA=PL.safe.era;musEra=ERA;PL.x=PL.safe.x;PL.y=PL.safe.y;PL.mode='walk';PL.lv=level(feetTile())===1?1:0;S.stam=S.stamMax;PL.exh=false;state='play';}
/* --- oyuncu guncelleme --- */
function playerUpd(dt){PL.inv=Math.max(0,PL.inv-dt);PL.atkCd=Math.max(0,PL.atkCd-dt);PL.stamT=Math.max(0,PL.stamT-dt);
 const ix=(Hd('r')?1:0)-(Hd('l')?1:0),iy=(Hd('d')?1:0)-(Hd('u')?1:0);
 // dayaniklilik yenilenmesi
 const usingSt=PL.mode==='climb'||PL.mode==='swim'||PL.mode==='glide'||(PL.mode==='walk'&&Hd('b')&&(ix||iy));
 if(!usingSt&&PL.stamT<=0){S.stam=Math.min(S.stamMax,S.stam+(PL.exh?38:60)*dt);if(PL.exh&&S.stam>=S.stamMax*.35)PL.exh=false;}
 // geri tepme
 if(Math.abs(PL.kx)+Math.abs(PL.ky)>1){tryMove(PL.kx*dt,0,PL.lv);tryMove(0,PL.ky*dt,PL.lv);PL.kx*=.82;PL.ky*=.82;}
 if(PL.mode==='hook')hookPull(dt);else if(PL.mode==='walk')walkUpd(dt,ix,iy);else if(PL.mode==='climb')climbUpd(dt,ix,iy);else if(PL.mode==='swim')swimUpd(dt,ix,iy);else if(PL.mode==='glide')glideUpd(dt,ix,iy);else if(PL.mode==='fall')fallUpd(dt);
 // guvenli nokta
 if(PL.mode==='walk'&&!WATERS.replace('b','').replace('f','').includes(feetTile())&&feetTile()!=='c'&&feetTile()!=='O'&&!nearPit()&&state==='play'){PL.safeT=(PL.safeT||0)+dt;if(PL.safeT>1){PL.safe={x:PL.x,y:PL.y,era:ERA,area:AREA};PL.safeT=0;}}
}
function walkUpd(dt,ix,iy){
 if(P('b')){PL.bTime=0;}
 if(Hd('b'))PL.bTime+=dt;
 // yuvarlanma: B'ye kisa dokunus
 if(Rl('b')&&PL.bTime<.18&&(ix||iy)&&PL.roll<=0&&!PL.exh&&S.stam>8){PL.roll=.28;PL.rx=ix;PL.ry=iy;stamUse(12);SFX.swing();}
 const sprint=Hd('b')&&PL.bTime>=.18&&!PL.exh&&(ix||iy);
 let sp=PL.exh?44:sprint?120:78;if(PL.atk>0)sp*=.35;if(PL.bowT>0)sp*=.4;
 let dx=ix,dy=iy;if(PL.roll>0){PL.roll-=dt;dx=PL.rx;dy=PL.ry;sp=170;}
 if(dx||dy){const d=Math.hypot(dx,dy);if(PL.roll<=0&&PL.atk<=0&&PL.bowT<=0)PL.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);
  PL.blk=null;const ox0=PL.x,oy0=PL.y;const m1=tryMove(dx/d*sp*dt,0,PL.lv),m2=tryMove(0,dy/d*sp*dt,PL.lv);PL.ft+=dt*(sprint?14:9);PL.fr=(PL.ft|0)%4;if(((PL.ft*2)|0)!==((PL.ft*2-dt*18)|0)&&Math.random()<.3)SFX.step();
  if(sprint)stamUse(22*dt);
  // engel tipine gore: tirmanma, inis, suzulme
  const fx=Math.floor(PL.x/16),fy=Math.floor((PL.y-2)/16);
  if(!m2&&dy<0&&PL.lv===0){const c=tileAt(ERA,fx,Math.floor((PL.y-6)/16));if(c==='c'&&!PL.exh){PL.mode='climb';PL.dir=1;PL.y-=2;SFX.sel();}}
  if(dy>0&&PL.lv===1){const c=tileAt(ERA,fx,Math.floor((PL.y+3)/16));if(level(c)===2){startDrop();}}
  if((dx&&!m1&&PL.lv===1)||(dy>0&&!m2&&PL.lv===1)){const nx=Math.floor((PL.x+dx*10)/16),c=tileAt(ERA,nx,fy);if(level(c)===0&&!SOLIDT.includes(c)&&S.glider&&Hd('b')&&!PL.exh){startGlide(dx,dy);}}
  if(PL.lv===1&&PL.mode==='walk'&&((dx&&!m1)||(dy&&!m2))&&PL.blk==='L'){const nx=Math.floor((PL.x+dx*12)/16),ny=Math.floor((PL.y-2+dy*12)/16),c=tileAt(ERA,nx,ny);if(level(c)===0&&!SOLIDT.includes(c)&&c!=='w'){PL.hopT=(PL.hopT||0)+dt;if(PL.hopT>.15){hopDown(dx,dy);PL.hopT=0;}}}
  if(PL.blk&&PL.blk.d&&PL.blk.d.push&&ERA==='past'&&PL.roll<=0)tryPush(PL.blk,dx,dy,dt);else PL.pushT=0;
  if(ERA==='now'&&feetTile()==='w'){PL.x=ox0;PL.y=oy0;if(!PL.coldT){popText(T('p_cold'),PL.x,PL.y-26,'#cfe6f6');PL.coldT=2;}}
 }else PL.fr=-1;
 if(PL.coldT)PL.coldT=Math.max(0,PL.coldT-dt);
 // seviye
 const ft=feetTile();if(ft==='h')PL.lv=1;else if(ft!=='s'&&level(ft)===0)PL.lv=0;
 if('w'===ft&&PL.lv===0){PL.mode='swim';SFX.splash();burst(PL.x,PL.y,'#cfe6f6',10,50);}
 // saldiri ve yay
 if(P('a')&&PL.atk<=0&&PL.atkCd<=0){if(!tryInteract())attack();}
 if(PL.atk>0){PL.atk-=dt;}
 if(P('q')||P('e'))cycleItem(P('q')?-1:1);
 const it=curItem();
 if(it==='bow'){if(Hd('x')&&S.arrows>0){PL.bowT=Math.min(1,PL.bowT+dt*2.2);}if(Rl('x')&&PL.bowT>0){if(PL.bowT>.25&&S.arrows>0){shoot();}PL.bowT=0;}}
 else if(P('x')){if(it==='hook')fireHook();else if(it==='echo')markEcho();}
 // cukur
 if(feetTile()==='O'&&PL.mode==='walk'){pitFall();}
}
function startDrop(){PL.mode='fall';PL.fy=PL.y;let y=PL.y;while(level(tileAt(ERA,Math.floor(PL.x/16),Math.floor((y+2)/16)))===2)y+=4;PL.ty=y+10;PL.vz=0;PL.dir=0;SFX.swing();if(S.glider&&Hd('b')&&!PL.exh)startGlide(0,1);else SFX.jump();}
function hopDown(dx,dy){const d=Math.hypot(dx,dy)||1;PL.mode='fall';PL.hx=dx/d;PL.hy=dy/d;PL.ht=0;PL.ty=null;SFX.jump();}
function fallUpd(dt){if(PL.ty==null){PL.ht+=dt;PL.x+=PL.hx*80*dt;PL.y+=PL.hy*80*dt;PL.z=Math.sin(Math.min(1,PL.ht/.3)*Math.PI)*10;if(PL.ht>=.3){PL.z=0;PL.mode='walk';PL.lv=level(feetTile())===1?1:0;shake(1,.1);burst(PL.x,PL.y,'#d8c48a',6,40);if(feetTile()==='w')PL.mode='swim';}return;}PL.y+=dt*170;if(PL.y>=PL.ty){PL.y=PL.ty;PL.mode='walk';PL.lv=0;shake(1.5,.12);burst(PL.x,PL.y,'#d8c48a',6,40);if(tileAt(ERA,Math.floor(PL.x/16),Math.floor(PL.y/16))==='w')PL.mode='swim';}}
function climbUpd(dt,ix,iy){PL.dir=1;const sp=PL.exh?0:34;
 if(iy||ix){stamUse(14*dt);PL.ft+=dt*7;PL.fr=(PL.ft|0)%4;}else{stamUse(3*dt);PL.fr=-1;}
 if(!PL.exh){PL.y+=iy*sp*dt;PL.x+=ix*sp*.6*dt;}
 const tx=Math.floor(PL.x/16),c=tileAt(ERA,tx,Math.floor((PL.y-6)/16));
 if(level(tileAt(ERA,tx,Math.floor(PL.y/16)))!==2&&!(level(tileAt(ERA,tx,Math.floor((PL.y+8)/16)))===2)){}
 if(c==='h'){PL.mode='walk';PL.lv=1;PL.y-=8;SFX.ok();return;}
 if(level(tileAt(ERA,tx,Math.floor(PL.y/16)))===0&&iy>0){PL.mode='walk';PL.lv=0;return;}
 if(level(tileAt(ERA,tx,Math.floor((PL.y-2)/16)))!==2&&level(tileAt(ERA,tx,Math.floor((PL.y-8)/16)))!==2){PL.mode='walk';PL.lv=0;return;}
 if(PL.exh||S.stam<=0){startDrop();hurt(1,PL.x,PL.y-20);popText(T('p_fell'),PL.x,PL.y-20,'#ff8080');}}
function swimUpd(dt,ix,iy){const fast=Hd('b')&&!PL.exh&&(ix||iy);const sp=fast?62:38;
 if(ix||iy){const d=Math.hypot(ix,iy);PL.dir=Math.abs(ix)>Math.abs(iy)?(ix<0?2:3):(iy<0?1:0);tryMove(ix/d*sp*dt,0,0);tryMove(0,iy/d*sp*dt,0);PL.ft+=dt*5;PL.fr=(PL.ft|0)%4;}
 stamUse((fast?26:9)*dt);
 const ft=feetTile();if(ft!=='w'){PL.mode='walk';return;}
 if(S.stam<=0){SFX.splash();hurt(2,PL.x,PL.y-10);PL.x=PL.safe.x;PL.y=PL.safe.y;PL.mode='walk';popText(T('p_sank'),PL.x,PL.y-20,'#8fd0ff');}}
function startGlide(dx,dy){PL.mode='glide';PL.z=PL.lv===1?30:14;PL.gx=dx||DIRV[PL.dir][0];PL.gy=dy||DIRV[PL.dir][1];SFX.glide();PL.lv=0;}
function glideUpd(dt,ix,iy){if(ix||iy){const d=Math.hypot(ix,iy);PL.gx+=(ix/d-PL.gx)*dt*3;PL.gy+=(iy/d-PL.gy)*dt*3;}const d=Math.hypot(PL.gx,PL.gy)||1;
 PL.x=Math.max(16,Math.min(MW*16-16,PL.x+PL.gx/d*76*dt));PL.y=Math.max(16,Math.min(MH*16-16,PL.y+PL.gy/d*76*dt));PL.dir=Math.abs(PL.gx)>Math.abs(PL.gy)?(PL.gx<0?2:3):(PL.gy<0?1:0);
 PL.z-=dt*(Hd('b')?3.2:12);stamUse(9*dt);
 if(PL.z<=0||S.stam<=0||!Hd('b')&&PL.z<4){PL.z=0;const c=feetTile();
  if(c==='w'){PL.mode='swim';SFX.splash();return;}
  if(solidAt(ERA,pbox(),level(c)===1?1:0,false)){ // carpisma: yakin bos noktaya kay
   for(let r=4;r<80;r+=4){let ok=false;for(const [ox,oy] of [[0,r],[0,-r],[r,0],[-r,0]]){const b=pbox(PL.x+ox,PL.y+oy);const t=tileAt(ERA,Math.floor((PL.x+ox)/16),Math.floor((PL.y+oy-1)/16));if(!solidAt(ERA,b,level(t)===1?1:0)){PL.x+=ox;PL.y+=oy;ok=true;break;}}if(ok)break;}}
  PL.lv=level(feetTile())===1?1:0;PL.mode='walk';shake(1,.1);}}
/* --- etkilesim --- */
function frontPoint(r){const [dx,dy]=DIRV[PL.dir];return {x:PL.x+dx*(r||14),y:PL.y-3+dy*(r||14)};}
function tryInteract(){const f=frontPoint(14);
 for(const n of NPCS){if(n.era!==ERA)continue;if(Math.hypot(n.x-f.x,n.y-f.y)<16){talkNPC(n);return true;}}
 for(const o of OBJS){if(!objHere(o,ERA))continue;const fr=footRect(o);if(!fr)continue;const r={x:fr.x-6,y:fr.y-6,w:fr.w+12,h:fr.h+12};if(f.x>r.x&&f.x<r.x+r.w&&f.y>r.y&&f.y<r.y+r.h){if(o.d.chest&&!S.f['c_'+o.id]){openChest(o);return true;}if(o.d.talk){talkObj(o);return true;}if(o.t==='cistdoor'){talkObj(o);return true;}}}
 let tx=Math.floor(f.x/16),ty=Math.floor(f.y/16),c=tileAt(ERA,tx,ty);if(c!=='m'&&feetTile()==='m'){c='m';}
 if(c==='m'&&ERA==='past'){if(S.acorn&&!S.f.oak){S.f.oak=1;S.acorn=0;SFX.item();burst(f.x,f.y,'#74a334',12,40);say(null,['plant_ok']);rebuildGround();}else say(null,[S.f.oak?'plant_done':'plant_need']);return true;}
 if(c==='G'){say(null,['gate_locked']);return true;}if(c==='B'){say(null,['bridge_closed']);return true;}if(c==='C'){say(null,['scaffold']);return true;}
 return false;}
function attack(){PL.atk=.24;PL.atkCd=.3;SFX.swing();const f=frontPoint(14),box={x:f.x-11,y:f.y-11,w:22,h:22};let hitAny=false;
 for(const e of ENEMIES){if(e.dead||e.era!==ERA||e.inv>0)continue;if(rectHit(box,{x:e.x-7,y:e.y-12,w:14,h:14})){dmgEnemy(e,S.sword);hitAny=true;}}
 for(const o of OBJS){if(!objHere(o,ERA)||!o.d.hit)continue;const fr=footRect(o)||{x:o.x+o.d.hb[0],y:o.y+o.d.hb[1],w:o.d.hb[2],h:o.d.hb[3]};if(rectHit(box,fr)){hitObj(o);if(o.d.hit!=='grass')hitAny=true;}}
 if(trollHitBySword(box))hitAny=true;
 if(hitAny)hitstop(.06);}
function hitObj(o){if(o.d.hit==='grass'){if(o.d.marble&&!S.f['m_'+o.id]){S.f['m_'+o.id]=1;DROPS.push({x:o.x+8,y:o.y+10,k:'kugle',t:60});SFX.coin();}S.gone[o.id]=1;SFX.swing();const im=IMG.particle_grass;for(let i=0;i<6;i++)PARTS.push({x:o.x+8,y:o.y+8,vx:(Math.random()-.5)*80,vy:-30-Math.random()*50,t:.5,c:Math.random()<.5?'#8fb44a':'#5e8c3a'});
  const r=Math.random();if(r<.12)DROPS.push({x:o.x+8,y:o.y+10,k:'heart',t:10});else if(r<.2)DROPS.push({x:o.x+8,y:o.y+10,k:'fjer',t:10});const id=o.id;setTimeout(()=>{delete S.gone[id];},45000);return;}S.hp_o=S.hp_o||{};const h=(S.hp_o[o.id]==null?o.d.hp:S.hp_o[o.id])-1;S.hp_o[o.id]=h;SFX.chop();shake(1,.08);const fr=footRect(o);
 burst(fr.x+fr.w/2,fr.y+fr.h/2,o.d.hit==='rock'?'#a8a29a':o.d.hit==='log'?'#a8754e':'#74a334',8,50);
 if(o.d.hit==='rock'){gain('sten',1);if(Math.random()<.45)gain('jern',1);}
 if(o.d.hit==='log'&&h<=0)gain('trae',3);
 if(o.d.hit==='bush'){if(Math.random()<.3)S.hp=Math.min(S.max,S.hp+2);if(Math.random()<.3)gain('trae',1);S.gone[o.id]=1;setTimeout(()=>{delete S.gone[o.id];},20000);return;}
 if(h<=0)S.gone[o.id]=1;}
function gain(k,n){S.inv[k]=(S.inv[k]||0)+n;popText('+'+n+' '+T('it_'+k),PL.x,PL.y-26,'#ffe36e');SFX.sel();dcFlash(k);}
function shoot(){S.arrows--;SFX.bow();const [dx,dy]=DIRV[PL.dir];SHOTS.push({x:PL.x+dx*8,y:PL.y-6+dy*8,vx:dx*230,vy:dy*230,t:1.2,own:'p',dmg:1});}
function dmgEnemy(e,d){e.hp-=d;e.inv=.35;SFX.hit();rumble(60);const dd=Math.hypot(e.x-PL.x,e.y-PL.y)||1;e.kx=(e.x-PL.x)/dd*180;e.ky=(e.y-PL.y)/dd*180;burst(e.x,e.y-6,'#fff',6,60);
 if(e.hp<=0){e.dead=true;hitstop(.1);shake(2,.2);burst(e.x,e.y-6,e.t==='echo'?'#c86aff':'#e8e2d2',16,90);S.gone[e.id]=1;if(e.t==='draugr'){S.f.draugr=(S.f.draugr||0)+1;if(S.f.draugr>=3){popText(T('p_key_appear'),e.x,e.y-30,'#ffe36e');SFX.item();}}
  const r=Math.random();if(r<.4)DROPS.push({x:e.x,y:e.y,k:'heart',t:12});else if(r<.6)DROPS.push({x:e.x,y:e.y,k:e.t==='boar'?'trae':'jern',t:12});else if(r<.75)DROPS.push({x:e.x,y:e.y,k:'fjer',t:12});}}
let DROPS=[];
/* --- dusmanlar --- */
function enemyUpd(dt){for(const e of ENEMIES){if(e.dead||e.era!==ERA)continue;e.inv=Math.max(0,e.inv-dt);e.t0-=dt;
  if(Math.abs(e.kx||0)+Math.abs(e.ky||0)>1){moveE(e,e.kx*dt,e.ky*dt);e.kx*=.85;e.ky*=.85;continue;}
  const dx=PL.x-e.x,dy=PL.y-e.y,d=Math.hypot(dx,dy)||1;const see=d<120&&PL.mode!=='glide';
  if(e.t==='boar'){if(e.st==='charge'){moveE(e,e.cx*125*dt,e.cy*125*dt);e.ft+=dt*12;if(e.t0<=0){e.st='rest';e.t0=1;}}
   else if(e.st==='rest'){if(e.t0<=0)e.st='idle';}
   else if(see&&d<95&&e.t0<=0){e.st='windup';e.t0=.45;e.cx=dx/d;e.cy=dy/d;}
   else if(e.st==='windup'){if(e.t0<=0){e.st='charge';e.t0=.8;}}
   else{if(e.t0<=0){e.wx=Math.random()*2-1;e.wy=Math.random()*2-1;e.t0=1+Math.random()*2;}moveE(e,e.wx*18*dt,e.wy*18*dt);e.ft+=dt*4;}
   e.dir=(e.cx||e.wx||0)<0?2:3;}
  else if(e.t==='draugr'){if(e.st==='swing'){if(e.t0<=0){e.st='idle';e.t0=.7;}}
   else if(e.st==='windup'){if(e.t0<=0){e.st='swing';e.t0=.25;SFX.swing();if(d<26)hurt(4,e.x,e.y);}}
   else if(see&&d<24&&e.t0<=0){e.st='windup';e.t0=.45;}
   else if(see){moveE(e,dx/d*36*dt,dy/d*36*dt);e.ft+=dt*6;e.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);}
   else{const hx=e.hx-e.x,hy=e.hy-e.y,hd=Math.hypot(hx,hy);if(hd>4){moveE(e,hx/hd*20*dt,hy/hd*20*dt);e.ft+=dt*4;}}}
  else if(e.t==='bat'){e.ft+=dt*10;if(see||e.awake){e.awake=1;e.ph=(e.ph||0)+dt*3;const tx=PL.x+Math.cos(e.ph)*26,ty=PL.y-8+Math.sin(e.ph*1.3)*20;e.x+=(tx-e.x)*dt*1.6;e.y+=(ty-e.y)*dt*1.6;e.dir=dx<0?2:3;if(d<10)hurt(1,e.x,e.y);}continue;}
  else if(e.t==='echo'){if(!S.f.key&&AREA==='frb'){continue;}e.ft+=dt*6;if(e.t0<=0&&d<200){if(Math.random()<.5){const a=Math.random()*6.28;e.x=PL.x+Math.cos(a)*70;e.y=PL.y+Math.sin(a)*50;burst(e.x,e.y-8,'#c86aff',10,50);}else{SHOTS.push({x:e.x,y:e.y-8,vx:dx/d*90,vy:dy/d*90,t:2.5,own:'e',dmg:2});SFX.bow();}e.t0=1.6+Math.random();}}
  if(d<11&&e.st!=='windup'&&e.t!=='echo')hurt(e.t==='boar'?2:2,e.x,e.y);}}
function moveE(e,dx,dy){const lv=level(tileAt(ERA,Math.floor(e.x/16),Math.floor(e.y/16)))===1?1:0;
 const bx={x:e.x+dx-5,y:e.y-4,w:10,h:6};if(!solidAt(ERA,bx,lv)&&tileAt(ERA,Math.floor((e.x+dx)/16),Math.floor(e.y/16))!=='w')e.x+=dx;
 const by={x:e.x-5,y:e.y+dy-4,w:10,h:6};if(!solidAt(ERA,by,lv)&&tileAt(ERA,Math.floor(e.x/16),Math.floor((e.y+dy)/16))!=='w')e.y+=dy;}
function shotsUpd(dt){for(const s of SHOTS){s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const c=tileAt(ERA,Math.floor(s.x/16),Math.floor(s.y/16));if(SOLIDT.includes(c)){s.t=0;continue;}
  if(s.own==='p'){for(const e of ENEMIES){if(!e.dead&&e.era===ERA&&Math.hypot(e.x-s.x,e.y-8-s.y)<10){dmgEnemy(e,s.dmg);s.t=0;break;}}}
  else if(Math.hypot(PL.x-s.x,PL.y-8-s.y)<9){hurt(s.dmg,s.x,s.y);s.t=0;}}
 SHOTS=SHOTS.filter(s=>s.t>0);
 for(const d of DROPS){d.t-=dt;if(Math.hypot(PL.x-d.x,PL.y-d.y)<12){d.t=0;if(d.k==='heart'){S.hp=Math.min(S.max,S.hp+4);SFX.ok();popText('+♥',d.x,d.y-12,'#ff6a7a');}else if(d.k==='container'){S.max+=4;S.hp=S.max;SFX.item();hitstop(.2);say(null,['hc_get'],()=>{S.q=9;state='end';END.t=0;END.part=2;save();});}else gain(d.k,1);}}DROPS=DROPS.filter(d=>d.t>0);
 for(const o of OBJS){if(o.d.pick&&objHere(o,ERA)&&Math.hypot(PL.x-o.x-5,PL.y-o.y-4)<12){if(o.d.pick==='heartpiece'){getHeartPiece(o);continue;}S.gone[o.id]=1;gain(o.d.pick,1);}}
 for(const p of PARTS){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;}PARTS=PARTS.filter(p=>p.t>0);
 for(const p of POPS){p.t-=dt;p.y-=18*dt;}POPS=POPS.filter(p=>p.t>0);}
/* --- ekran sarsintisi ve vurus durmasi --- */
let SHK={m:0,t:0},HSTOP=0;function shake(m,t){SHK.m=Math.max(SHK.m,m);SHK.t=Math.max(SHK.t,t);}function hitstop(t){HSTOP=Math.max(HSTOP,t);}
