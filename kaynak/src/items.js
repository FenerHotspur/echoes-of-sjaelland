/* ===== Bolum 2: esyalar (kanca, yanki), itilen bloklar, cukurlar, alan gecisleri, Tas Troll, oyun hissi ===== */
/* --- esya secimi --- */
function ownedItems(){const a=[];if(S.bow)a.push('bow');if(S.hook)a.push('hook');if(S.echoRune)a.push('echo');return a;}
function curItem(){const a=ownedItems();if(!a.length)return null;S.eq=((S.eq||0)%a.length+a.length)%a.length;return a[S.eq];}
function cycleItem(d){const a=ownedItems();if(a.length<2)return;S.eq=((S.eq||0)+d+a.length)%a.length;SFX.sel();popText(T('i_'+curItem()),PL.x,PL.y-28,'#cfe6f6');}
/* --- kanca --- */
let HOOK=null;const HOOK_R=160;
function fireHook(){if(HOOK||PL.mode!=='walk')return;const [dx,dy]=DIRV[PL.dir];HOOK={x:PL.x,y:PL.y-6,dx,dy,d:0,st:'out'};SFX.bow();}
function hookSolid(x,y){const c=tileAt(ERA,Math.floor(x/16),Math.floor(y/16));return '#EFCGMT'.includes(c)||(c==='c'&&PL.lv===0&&false)||c==='h'&&PL.lv===0&&false;}
function hookUpd(dt){if(!HOOK)return;const h=HOOK;
 if(h.st==='out'){const st=Math.min(dt*380,HOOK_R-h.d);h.d+=st;h.x+=h.dx*st;h.y+=h.dy*st;
  // troll sirti
  if(TROLL&&TROLL.st==='stun'&&ERA==='past'&&Math.hypot(h.x-TROLL.x,h.y-(TROLL.y-30))<22){h.st='pull';h.tgt={x:TROLL.x,y:TROLL.y-2,troll:true};SFX.chop();return;}
  if(h.d>14)for(const o of OBJS){if(!o.d.hook||!objHere(o,ERA))continue;const r=footRect(o)||{x:o.x,y:o.y,w:16,h:16};const px=h.dx?3:7,py=h.dy?3:9;if(h.x>r.x-px&&h.x<r.x+r.w+px&&h.y>r.y-10-py&&h.y<r.y+r.h+py){h.st='pull';SFX.chop();shake(1,.1);
    const cx=r.x+r.w/2,cy=r.y+r.h-2;h.tgt={x:cx-h.dx*(r.w/2+7),y:cy-h.dy*(r.h/2+9)+(h.dy<0?4:0)};return;}}
  for(const e of ENEMIES){if(e.dead||e.era!==ERA)continue;if(Math.hypot(e.x-h.x,e.y-8-h.y)<10){if(e.t==='bat')dmgEnemy(e,1);else{e.st='idle';e.t0=1.5;e.stun=1.5;SFX.hit();}h.st='back';return;}}
  for(const d of DROPS){if(Math.hypot(d.x-h.x,d.y-6-h.y)<10){d.x=PL.x;d.y=PL.y;}}
  for(const o of OBJS){if(o.d.pick&&objHere(o,ERA)&&Math.hypot(o.x+6-h.x,o.y+6-h.y)<12){o.x=PL.x-6;o.y=PL.y-8;}}
  if(hookSolid(h.x,h.y)){h.st='back';SFX.hit();burst(h.x,h.y,'#c8c8c8',4,40);return;}
  if(h.d>=HOOK_R)h.st='back';}
 else if(h.st==='back'){h.d-=dt*480;h.x=PL.x+h.dx*Math.max(0,h.d);h.y=PL.y-6+h.dy*Math.max(0,h.d);if(h.d<=0)HOOK=null;}
 else if(h.st==='pull'&&PL.mode!=='hook'){PL.mode='hook';PL.z=0;}}
function hookPull(dt){const h=HOOK;if(!h||!h.tgt){PL.mode='walk';return;}const t=h.tgt,dx=t.x-PL.x,dy=t.y-PL.y,d=Math.hypot(dx,dy);
 const st=Math.min(d,dt*300);PL.x+=dx/(d||1)*st;PL.y+=dy/(d||1)*st;h.x=t.x+h.dx*8;h.y=t.y-6+h.dy*8;PL.ft+=dt*10;
 if(d<2){HOOK=null;if(t.troll&&TROLL&&TROLL.st==='stun'){PL.mode='ride';TROLL.ride=1.6;SFX.ok();tip('tip_ride',2.5);return;}
  PL.mode='walk';const ft=feetTile();PL.lv=ft==='h'?1:0;if(ft==='O')pitFall();}}
function hookDraw(cx,cy){if(!HOOK)return;const h=HOOK;const sx=PL.x-cx,sy=PL.y-6-cy,ex=h.x-cx,ey=h.y-cy;const n=Math.max(1,Math.floor(Math.hypot(ex-sx,ey-sy)/5));
 g.fillStyle='#8a8a96';for(let i=0;i<=n;i++){g.fillRect(Math.round(sx+(ex-sx)*i/n)-1,Math.round(sy+(ey-sy)*i/n)-1,2,2);}
 g.fillStyle='#141b1b';g.fillRect(Math.round(ex)-3,Math.round(ey)-3,7,7);g.fillStyle='#c8c8d4';g.fillRect(Math.round(ex)-2,Math.round(ey)-2,5,5);g.fillStyle='#fff';g.fillRect(Math.round(ex)-1,Math.round(ey)-2,1,1);}
/* --- yanki --- */
function markEcho(){if(ERA!=='past'){SFX.no();popText(T('p_echo_now'),PL.x,PL.y-28,'#c8a0ff');return;}const f=frontPoint(14);
 for(const o of OBJS){if(o.t!=='block'||!objHere(o,'past'))continue;if(f.x>o.x-4&&f.x<o.x+20&&f.y>o.y-4&&f.y<o.y+20){S.echo={area:AREA,id:o.id};SFX.shift();burst(o.x+8,o.y+8,'#c86aff',16,50);popText(T('p_echo'),o.x+8,o.y-6,'#c8a0ff');save();return;}}
 SFX.no();popText(T('p_echo_none'),PL.x,PL.y-28,'#c8a0ff');}
/* --- itilen blok --- */
let MOVING=[];
function tryPush(o,dx,dy,dt){if((dx&&dy)||o.mv)return;PL.pushT=(PL.pushT||0)+dt;if(PL.pushT<.35)return;PL.pushT=0;
 const tx=Math.round(o.x/16)+Math.sign(dx),ty=Math.round(o.y/16)+Math.sign(dy);const c=tileAt('past',tx,ty);
 if(!',.p='.includes(c)){SFX.no();return;}
 for(const q of OBJS){if(q!==o&&q.d.foot&&objHere(q,'past')&&q.t!=='plate'){const r=footRect(q);if(rectHit({x:tx*16+1,y:ty*16+1,w:14,h:14},r)){SFX.no();return;}}}
 o.mv={fx:o.x,fy:o.y,tx:tx*16,ty:ty*16,t:0};MOVING.push(o);noise(.2,.12,300);shake(.6,.1);}
function movingUpd(dt){for(const o of MOVING){o.mv.t=Math.min(1,o.mv.t+dt*5);o.x=o.mv.fx+(o.mv.tx-o.mv.fx)*o.mv.t;o.y=o.mv.fy+(o.mv.ty-o.mv.fy)*o.mv.t;if(o.mv.t>=1){o.mv=null;S.pos=S.pos||{};S.pos[AREA+o.pid]=[o.x,o.y];}}MOVING=MOVING.filter(o=>o.mv);}
function platesUpd(){for(const o of OBJS){if(o.t!=='plate'||S.f[o.flag])continue;if(plateDown(o)){S.f[o.flag]=1;SFX.door();shake(2,.25);rumble(150);popText(T('p_click'),PL.x,PL.y-30,'#ffe36e');save();}}}
/* --- cukur --- */
function nearPit(){for(const [ox,oy] of [[-8,0],[8,0],[0,-8],[0,6]]){if(tileAt(ERA,Math.floor((PL.x+ox)/16),Math.floor((PL.y-1+oy)/16))==='O')return true;}return false;}
function pitFall(){if(PL.mode==='pit')return;PL.mode='pit';PL.pitT=0;SFX.jump();}
function pitUpd(dt){PL.pitT+=dt;if(PL.pitT>.5){PL.mode='walk';PL.x=PL.safe.x;PL.y=PL.safe.y;PL.lv=feetTile()==='h'?1:0;PL.inv=0;hurt(2,PL.x,PL.y+1);PL.kx=PL.ky=0;}}
/* --- kalp parcalari --- */
function getHeartPiece(o){S.gone[o.id]=1;if(o.flag)S.f[o.flag]=1;S.hpc=(S.hpc||0)+1;SFX.item();hitstop(.08);
 if(S.hpc%4===0){S.max+=4;S.hp=S.max;say(null,['hp_full']);}else{say(null,['hp_piece']);tip(null,0);popText((S.hpc%4)+'/4 ♥',PL.x,PL.y-30,'#ff8a9a');}save();}
/* --- alan gecisleri --- */
let TRANS=null;
function exitsUpd(){if(TRANS||!AD.exits)return;const tx=Math.floor(PL.x/16),ty=Math.floor((PL.y-1)/16);
 for(const e of AD.exits){if(e.era&&e.era!==ERA)continue;if(tx>=e.x0&&tx<=e.x1&&ty>=e.y0&&ty<=e.y1){TRANS={t:0,e};SFX.door();return;}}}
function transUpd(dt){TRANS.t+=dt;if(TRANS.t>=.3&&!TRANS.done){TRANS.done=1;const e=TRANS.e;gotoArea(e.to,e.tx,e.ty);}if(TRANS.t>=.6)TRANS=null;}
function gotoArea(id,tx,ty,keep){save();setAreaData(id);if(!GROUND.now)rebuildGround();HOOK=null;MOVING=[];SHOTS=[];DROPS=[];TROLL=null;
 initObjs();initEnemies();ENEMIES.forEach(e=>{if(S.gone[e.id])e.dead=true;});initNPCs();S.area=id;
 if(tx!=null){PL.x=tx*16+8;PL.y=ty*16+8;PL.mode='walk';PL.lv=tileAt(ERA,tx,ty)==='h'?1:0;PL.safe={x:PL.x,y:PL.y,era:ERA,area:id};}
 CAM.init=false;if(id==='valby'&&S.q===6)setQ(7);if(id==='bakke'&&S.q<=7&&S.q>=6)setQ(8);save();}
/* --- Tas Troll --- */
let TROLL=null;
function spawnTroll(x,y){if(S.f.troll)return;TROLL={x:x+8,y:y+30,hx:x+8,hy:y+30,hp:4,st:'sleep',t:0,ft:0,dir:0,cx:0,cy:0,rocks:[],inv:0,ride:0};}
function arenaHas(px,py){return AD.dungeon&&px>AD.rw*16&&px<AD.rw*32&&py<AD.rh*16;}
function trollUpd(dt){const T0=TROLL;if(!T0||AREA!=='bakke')return;T0.ft+=dt;T0.inv=Math.max(0,T0.inv-dt);
 for(const r of T0.rocks){r.t-=dt;if(r.t<=0&&!r.hit){r.hit=1;shake(2,.2);burst(r.x,r.y,'#9a948a',10,60);noise(.15,.15,200);if(ERA==='past'&&Math.hypot(PL.x-r.x,PL.y-r.y)<14&&PL.mode!=='ride')hurt(2,r.x,r.y-10);}}T0.rocks=T0.rocks.filter(r=>r.t>-.3);
 if(ERA!=='past')return;
 const inA=arenaHas(PL.x,PL.y);if(T0.st==='sleep'){if(inA&&PL.y<AD.rh*16-40){T0.st='roar';T0.t=1.2;S.bossOn=1;shake(4,.8);SFX.door();say('troll',['b_troll1']);}return;}
 if(T0.st==='dead'){T0.t-=dt;if(T0.t<=0&&!T0.gone){T0.gone=1;DROPS.push({x:T0.x,y:T0.y,k:'container',t:999});}return;}
 const dx=PL.x-T0.x,dy=PL.y-T0.y,d=Math.hypot(dx,dy)||1;T0.t-=dt;
 if(PL.mode==='ride'){T0.ride-=dt;PL.x=T0.x;PL.y=T0.y-2;PL.z=26;if(P('a')&&T0.inv<=0){T0.hp--;T0.inv=.45;hitstop(.18);shake(5,.35);rumble(250);SFX.hit();burst(T0.x,T0.y-34,'#ffe36e',14,80);flash(.25);
   if(T0.hp<=0){T0.st='dead';T0.t=1.6;PL.mode='walk';PL.z=0;PL.y=T0.y+24;S.f.troll=1;S.bossOn=0;SFX.goal&&SFX.goal();hitstop(.35);shake(6,.8);burst(T0.x,T0.y-20,'#9a948a',40,120);save();return;}}
  if(T0.ride<=0){PL.mode='walk';PL.z=0;PL.x=T0.x+(PL.x<T0.x?-30:30);PL.y=T0.y+26;PL.kx=0;PL.ky=120;T0.st='idle';T0.t=.8;SFX.jump();}return;}
 if(T0.st==='roar'||T0.st==='idle'){if(T0.t<=0){if(d>100||Math.random()<.5){T0.st='windup';T0.t=.7;T0.cx=dx/d;T0.cy=dy/d;}else{T0.st='stomp';T0.t=.5;}}}
 else if(T0.st==='windup'){T0.cx=dx/d;T0.cy=dy/d;if(T0.t<=0){T0.st='charge';T0.t=2.2;SFX.glide();}}
 else if(T0.st==='charge'){const sp=170;const nx=T0.x+T0.cx*sp*dt,ny=T0.y+T0.cy*sp*dt;T0.ft+=dt*2;
  const blocked=solidAt('past',{x:nx-18,y:ny-10,w:36,h:14},0,true);if(blocked||T0.t<=0){T0.st='stun';T0.t=3.2;shake(5,.5);rumble(250);SFX.hit();burst(T0.x+T0.cx*20,T0.y-10,'#c8c2b4',20,90);if(!S.f.trollTip){S.f.trollTip=1;tip('tip_troll',4);}}
  else{T0.x=nx;T0.y=ny;}if(d<24)hurt(4,T0.x,T0.y);}
 else if(T0.st==='stomp'){if(T0.t<=0){shake(4,.4);SFX.hit();for(let i=0;i<4;i++)T0.rocks.push({x:PL.x+(Math.random()-.5)*90,y:PL.y+(Math.random()-.5)*60,t:1+i*.2});T0.rocks.push({x:PL.x,y:PL.y,t:1.1});T0.st='idle';T0.t=1.6;}}
 else if(T0.st==='stun'){if(T0.t<=0){T0.st='idle';T0.t=.6;}}
 T0.dir=dx<0?2:3;if(T0.st!=='charge'&&T0.st!=='stun'&&d<26)hurt(2,T0.x,T0.y);}
function trollHitBySword(box){if(!TROLL||TROLL.st==='dead'||ERA!=='past')return false;if(rectHit(box,{x:TROLL.x-20,y:TROLL.y-40,w:40,h:40})){SFX.no();burst(box.x+11,box.y+11,'#fff',4,40);if(!S.f.trollTip2){S.f.trollTip2=1;tip('tip_troll',4);}return true;}return false;}
function trollDraw(cx,cy){const T0=TROLL;if(!T0||AREA!=='bakke')return;
 for(const r of T0.rocks){const fx=r.x-cx,fy=r.y-cy;if(r.t>0){g.globalAlpha=.5;g.fillStyle='#000';g.beginPath();g.ellipse(fx,fy,8*(1.2-r.t*.3),4*(1.2-r.t*.3),0,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#7a746a';g.fillRect(fx-5,fy-6-r.t*160,10,9);g.fillStyle='#9a948a';g.fillRect(fx-4,fy-6-r.t*160,6,3);}}
 if(ERA!=='past'||T0.gone)return;const x=Math.round(T0.x-cx),y=Math.round(T0.y-cy);
 g.globalAlpha=.5;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,20,6,0,0,7);g.fill();g.globalAlpha=1;
 let im=IMG.troll_idle,n=5,f=((T0.ft*6)|0)%5;if(T0.st==='charge'||T0.st==='windup'){im=IMG.troll_walk;n=6;f=((T0.ft*(T0.st==='charge'?12:4))|0)%6;}if(T0.inv>0||T0.st==='dead'){im=IMG.troll_hit;n=3;f=((T0.ft*10)|0)%3;}
 const wob=T0.st==='windup'?Math.sin(S.time*50)*1.5:0;if(T0.st==='dead')g.globalAlpha=Math.max(0,T0.t/1.6);
 g.save();g.translate(x+wob,y-46);if(T0.dir===2){g.scale(-1,1);g.translate(-50,0);g.drawImage(im,f*50,0,50,50,-25+50-25,0,50,50);}else g.drawImage(im,f*50,0,50,50,-25,0,50,50);g.restore();g.globalAlpha=1;
 if(T0.st==='stun'){for(let i=0;i<3;i++){const a=S.time*4+i*2.1;g.fillStyle='#ffe36e';g.fillRect(Math.round(x+Math.cos(a)*14)-1,Math.round(y-52+Math.sin(a)*4)-1,3,3);}
  const gl=.5+Math.sin(S.time*10)*.5;g.fillStyle=`rgba(255,227,110,${gl})`;g.beginPath();g.arc(x,y-30,6,0,7);g.fill();g.strokeStyle='#141b1b';g.lineWidth=1.5;g.beginPath();g.arc(x,y-30,4,0,7);g.stroke();}
 if(S.bossOn){const k=US;}}
function trollHud(){if(!TROLL||!S.bossOn||ERA!=='past'||TROLL.st==='dead')return;const k=US,W=ui.width;FS=Math.max(1,Math.round(k));const w=160*k,x=W/2-w/2,y=ui.height-30*k;
 tx(T('nm_troll'),W/2,y-12*k,{al:'c',c:'#e8dcc0'});u.fillStyle='#141b1b';u.fillRect(x,y,w,7*k);u.fillStyle='#c84a3a';u.fillRect(x+k,y+k,(w-2*k)*TROLL.hp/4,5*k);}
/* --- oyun hissi: travma tabanli sarsinti, flas --- */
function shake(m,t){SHK.tr=Math.min(1,(SHK.tr||0)+m*.12);}
function shakeOffset(dt){SHK.tr=Math.max(0,(SHK.tr||0)-dt*1.4);const a=(S&&S.opt?S.opt.shake:1)*SHK.tr*SHK.tr*7;const t=performance.now()/1000;return [a*(Math.sin(t*47)*.6+Math.sin(t*23.3)*.4),a*(Math.sin(t*41.7)*.6+Math.sin(t*29.1)*.4)];}
let FLASH=0;function flash(v){FLASH=Math.max(FLASH,v*(S&&S.opt&&S.opt.flash===0?.3:1));}
/* --- esya HUD'u --- */
function itemHud(){const it=curItem();if(!it)return;const k=US,H=ui.height;FS=Math.max(1,Math.round(k));const x=8*k,y=H-50*k;
 panel(x,y,26*k,24*k,{edge:'#e8dcc0'});u.save();u.translate(x+13*k,y+12*k);
 if(it==='bow'){u.strokeStyle='#c8a060';u.lineWidth=2*k;u.beginPath();u.arc(-2*k,0,8*k,-1.2,1.2);u.stroke();u.fillStyle='#e8dcc0';u.fillRect(-8*k,-k*.5,14*k,k);}
 if(it==='hook'){u.fillStyle='#c8c8d4';u.fillRect(-8*k,-1*k,12*k,2*k);u.fillRect(4*k,-4*k,3*k,8*k);u.fillStyle='#8a8a96';for(let i=-8;i<4;i+=3)u.fillRect(i*k,-2*k,1*k,4*k);}
 if(it==='echo'){u.fillStyle='#c86aff';u.beginPath();u.arc(0,0,7*k,0,7);u.fill();u.fillStyle='#f4e8ff';u.fillRect(-1*k,-5*k,2*k,10*k);u.fillRect(-4*k,-2*k,8*k,2*k);}
 u.restore();tx(T('i_'+it)+(it==='bow'?' '+S.arrows:''),x+30*k,y+8*k,{c:'#e8dcc0'});
 if(ownedItems().length>1)tx('Q/E · L1/R1',x+30*k,y+18*k,{c:'#7a7468'});}
let ROOMID=null;
function roomReset(){if(!AD.dungeon)return;const r=Math.floor(PL.x/(AD.rw*16))+'_'+Math.floor(PL.y/(AD.rh*16));if(ROOMID&&r!==ROOMID){const [rx,ry]=ROOMID.split('_').map(Number);
  for(const o of OBJS){if(!o.pid||o.mv||(o.forf&&S.f[o.forf]))continue;if(Math.floor(o.ox/(AD.rw*16))===rx&&Math.floor(o.oy/(AD.rh*16))===ry&&(o.x!==o.ox||o.y!==o.oy)){o.x=o.ox;o.y=o.oy;if(S.pos)delete S.pos[AREA+o.pid];}}}ROOMID=r;}
function itemsUpd(dt){roomReset();hookUpd(dt);movingUpd(dt);platesUpd();trollUpd(dt);exitsUpd();if(PL.mode==='pit')pitUpd(dt);}
