/* ===== ana dongu: durum, gorevler, NPC'ler, zaman kaymasi, cizim ===== */
let state='title';
let NPCS=[];
function freshState(){return {v:1,hp:12,max:12,stam:100,stamMax:100,inv:{},arrows:0,bow:0,sword:1,glider:0,acorn:0,compass:0,q:0,f:{},gone:{},hp_o:{},time:150,wx:{now:'clear',past:'clear'},wxT:70,era:'now',area:'frb',pos:{},echo:null,eq:0,hpc:0,opt:{shake:1,flash:1}};}
S=freshState();
function initNPCs(){NPCS=AD.npcs.map(n=>({id:n.id,era:n.era,x:n.x*16+8,y:n.y*16+8,hx:n.x*16+8,hy:n.y*16+8,dir:0,ft:0,t0:Math.random()*3,wx:0,wy:0}));}
function newGame(){S=freshState();ERA='now';setAreaData('frb');if(!GROUND.now)rebuildGround();musEra='now';PL.x=MAPDATA.start[0]*16+8;PL.y=MAPDATA.start[1]*16+8;PL.dir=1;PL.mode='walk';PL.lv=0;PL.safe={x:PL.x,y:PL.y,era:'now'};
 initObjs();initEnemies();initNPCs();rebuildGround();state='play';LS.set('eos_save',null);QFLASH=2;CAM.init=false;}
function save(){if(state==='title')return;S.era=ERA;S.px=PL.safe.x;S.py=PL.safe.y;S.pera=PL.safe.era;S.area=PL.safe.area||AREA;LS.set('eos_save',S);}
function load(){const s=LS.get('eos_save',null);if(!s){newGame();return;}S=Object.assign(freshState(),s);if(S.q===5)S.q=6;setAreaData(S.area||'frb');if(!GROUND.now)rebuildGround();ERA=S.pera||'now';musEra=ERA;PL.x=S.px;PL.y=S.py;PL.mode='walk';PL.lv=level(tileAt(ERA,Math.floor(PL.x/16),Math.floor(PL.y/16)))===1?1:0;PL.safe={x:PL.x,y:PL.y,era:ERA};
 initObjs();initEnemies();ENEMIES.forEach(e=>{if(S.gone[e.id])e.dead=true;});initNPCs();rebuildGround();state='play';PL.safe.area=AREA;CAM.init=false;}
function dcFlash(){}
/* --- NPC davranisi: kucuk dolasma --- */
function npcUpd(dt){for(const n of NPCS){if(n.era!==ERA)continue;n.t0-=dt;const d=Math.hypot(PL.x-n.x,PL.y-n.y);
  if(d<30){n.dir=Math.abs(PL.x-n.x)>Math.abs(PL.y-n.y)?(PL.x<n.x?2:3):(PL.y<n.y?1:0);n.ft=0;continue;}
  if(n.t0<=0){if(Math.random()<.5){n.wx=0;n.wy=0;}else{const a=Math.random()*6.28;n.wx=Math.cos(a);n.wy=Math.sin(a);}n.t0=1.5+Math.random()*2.5;}
  if(n.wx||n.wy){const nx=n.x+n.wx*20*dt,ny=n.y+n.wy*20*dt;const lv=level(tileAt(ERA,Math.floor(n.x/16),Math.floor(n.y/16)))===1?1:0;
   if(Math.hypot(nx-n.hx,ny-n.hy)<40&&!solidAt(ERA,{x:nx-5,y:ny-4,w:10,h:6},lv)&&tileAt(ERA,Math.floor(nx/16),Math.floor(ny/16))!=='w'){n.x=nx;n.y=ny;n.ft+=dt*6;n.dir=Math.abs(n.wx)>Math.abs(n.wy)?(n.wx<0?2:3):(n.wy<0?1:0);}else{n.wx=-n.wx;n.wy=-n.wy;}}}}
function npcMark(n){const q=S.q;if(n.id==='sigrid'&&q<=8&&!S.f.sig0)return '!';if(n.id==='esben'&&!S.f.esb)return '?';if(n.id==='guide'&&q===6)return '!';if(n.id==='guide'&&q===0)return '!';if(n.id==='ragnhild'&&q===2)return '!';if(n.id==='ulf'&&!S.bow&&q>=2)return '!';if(n.id==='miller'&&!S.f.m0)return '?';return null;}
function setQ(q){if(q>S.q){S.q=q;QFLASH=1.5;SFX.ok();save();}}
function talkNPC(n){const id=n.id;n.dir=Math.abs(PL.x-n.x)>Math.abs(PL.y-n.y)?(PL.x<n.x?2:3):(PL.y<n.y?1:0);
 if(id==='esben'){if(S.f.esb){say('esben',['es_done']);return;}if((S.inv.kugle||0)>=3){S.inv.kugle-=3;S.f.esb=1;say('esben',['es_thx'],()=>getHeartPiece({id:'esben_hp',flag:'hp_v3'}));}else say('esben',['es_0']);return;}
 if(id==='stationmaster'){say('stationmaster',[S.q>=8?'sm1':'sm0']);return;}
 if(id==='sigrid'){S.f.sig0=1;say('sigrid',S.hook?['sg2']:['sg0','sg1']);return;}
 if(id==='guide'&&S.q>=6&&S.q<9){say('guide',['g5']);return;}
 if(id==='guide'){if(S.q===0){say('guide',['g0a','g0b'],()=>{S.compass=1;SFX.item();popText(T('i_compass'),PL.x,PL.y-28,'#ffe36e');setQ(1);tip('tip_shift',5);});}else if(S.q>=4&&S.q<5)say('guide',['g4']);else say('guide',['g1']);}
 else if(id==='inge')say('inge',[S.f.dam?'i1':'i0']);
 else if(id==='kid')say('kid',[S.f.oak?'k1':'k0']);
 else if(id==='jogger')say('jogger',['j0']);
 else if(id==='ragnhild'){if(S.q<=2)say('ragnhild',['r0a','r0b','r0c'],()=>setQ(3));else say('ragnhild',['r1']);}
 else if(id==='ulf'){if(!S.bow)say('ulf',['u0'],()=>{S.bow=1;S.arrows+=10;SFX.item();popText(T('i_bow'),PL.x,PL.y-28,'#ffe36e');save();});else say('ulf',['u1'],()=>{state='craft';CR.i=0;});}
 else if(id==='miller'){S.f.m0=1;say('miller',[S.f.dam?'m1':'m0']);}}
function talkObj(o){const t=o.t;
 if(t==='sign')say(null,[o.txt||(o.y<20*16?'sign_0':'sign_1')]);
 else if(t==='bossdoor'){if(S.f.bosskey){S.f.bossOpen=1;SFX.door();shake(3,.4);say(null,['bd_open']);save();}else say(null,['bd_locked']);}
 else if(t==='rune')say(null,['rune']);
 else if(t==='bench_w')say('ulf',['u1'],()=>{state='craft';CR.i=0;});
 else if(t==='acorn_tree'){if(!S.acorn&&!S.f.oak&&S.q>=3){S.acorn=1;SFX.item();say(null,['acorn_get']);}else say(null,['acorn_none']);}
 else if(t==='dam'){if(S.f.dam)say(null,['dam_done']);else if((S.inv.planke||0)>0){S.inv.planke--;S.f.dam=1;SFX.item();shake(2,.3);burst(o.x+24,o.y+12,'#cfe6f6',20,60);rebuildGround();say(null,['dam_fix']);save();}else say(null,['dam_broken']);}
 else if(t==='cistdoor'){if(S.f.key&&S.q<5){SFX.door();say(null,['cist_open'],()=>{state='end';END.t=0;});}else if(S.q>=5)say(null,['end2']);else say(null,['cist_locked']);}}
function openChest(o){S.f['c_'+o.id]=1;SFX.item();shake(1,.15);const c=o.d.chest;const fr=footRect(o);burst(fr.x+8,fr.y,'#ffe36e',14,60);
 if(c==='glider'){S.glider=1;say(null,['chest_glider']);}else if(c==='shard'){S.stamMax+=50;S.stam=S.stamMax;say(null,['chest_shard']);}else if(c==='key'){S.f.key=1;say(null,['chest_key'],()=>setQ(4));}
 else if(c==='hook'){S.hook=1;S.eq=ownedItems().indexOf('hook');say(null,['chest_hook']);}else if(c==='echo'){S.echoRune=1;S.eq=ownedItems().indexOf('echo');say(null,['chest_echo']);}else if(c==='bosskey'){S.f.bosskey=1;say(null,['chest_bosskey']);}save();}
/* --- zaman kaymasi --- */
let SHIFT=null;const SNAP=document.createElement('canvas'),snap=SNAP.getContext('2d');
function chronoShift(){if(!S.compass)return;if(S.bossOn&&TROLL&&TROLL.st!=='dead'){SFX.no();popText(T('p_boss_noshift'),PL.x,PL.y-30,'#ff9a9a');return;}if(PL.mode!=='walk'&&PL.mode!=='swim'){SFX.no();return;}const other=ERA==='now'?'past':'now';
 const b=pbox();const ft=tileAt(other,Math.floor(PL.x/16),Math.floor((PL.y-1)/16));const lv=level(ft)===1?1:(ft==='s'?PL.lv:0);
 if(solidAt(other,b,lv)||(other==='now'&&ft==='w')){SFX.no();popText(T('p_shift_block'),PL.x,PL.y-30,'#ff9a9a');shake(1,.1);return;}
 SNAP.width=VW;SNAP.height=VH;snap.drawImage(cv,0,0);SHIFT={t:0};ERA=other;musEra=ERA;PL.lv=lv;SFX.shift();rumble(80);
 if(ft==='w'){PL.mode='swim';}else if(PL.mode==='swim')PL.mode='walk';
 if(ERA==='past'&&S.q===1)setQ(2);}
/* --- hava --- */
function weatherUpd(dt){S.wxT-=dt;if(S.wxT<=0){S.wxT=60+Math.random()*60;const r=Math.random();S.wx.now=r<.55?'clear':r<.8?'rain':'fog';const r2=Math.random();S.wx.past=r2<.5?'clear':r2<.8?'fog':'rain';}}
/* --- guncelleme --- */
let saveT=0;
function update(dt){S.time+=dt;
 if(state==='title'){titleUpd(dt);return;}
 if(state==='dlg'){dlgUpd(dt);return;}if(state==='pause'){pauseUpd();return;}if(state==='map'){mapUpd();return;}if(state==='craft'){craftUpd(dt);return;}if(state==='end'){endUpd(dt);return;}if(state==='dead'){deadUpd(dt);return;}
 if(P('st')){state='pause';PM.i=0;SFX.sel();return;}if(P('se')){state='map';SFX.sel();return;}
 if(TRANS){transUpd(dt);return;}
 if(HSTOP>0){HSTOP-=dt;return;}
 if(SHIFT){SHIFT.t+=dt;if(SHIFT.t>.55)SHIFT=null;}
 if(P('y')&&!SHIFT)chronoShift();
 playerUpd(dt);itemsUpd(dt);enemyUpd(dt);npcUpd(dt);shotsUpd(dt);weatherUpd(dt);
 if(S.q===3&&S.f.key)setQ(4);
 saveT+=dt;if(saveT>12){saveT=0;save();}}
/* --- cizim --- */
let CAM={x:0,y:0,init:false};
function sprite(img,col,row,x,y,flip){if(!img||!img.height)return;row=row%Math.max(1,(img.height/16)|0);if(flip){g.save();g.translate(x+16,y);g.scale(-1,1);g.drawImage(img,col*16,row*16,16,16,0,0,16,16);g.restore();}else g.drawImage(img,col*16,row*16,16,16,x,y,16,16);}
function shadowAt(x,y,w){const s=IMG.shadow;g.globalAlpha=.55;g.drawImage(s,Math.round(x-(w||12)/2),Math.round(y-3),w||12,(w||12)*2/3);g.globalAlpha=1;}
function render(dt){const k=US;u.clearRect(0,0,ui.width,ui.height);
 if(state==='title'){const t=S.time;const gx=(Math.sin(t*.05)*.5+.5)*(MW*16-VW),gy=300+Math.sin(t*.07)*120;g.drawImage(GROUND.now||GROUND.past,gx|0,gy|0,VW,VH,0,0,VW,VH);
  for(const o of OBJS){if(o.era==='past')continue;const im=objImg(o);if(im&&o.x+im.width>gx&&o.x<gx+VW&&o.y+im.height>gy&&o.y<gy+VH)g.drawImage(im,Math.round(o.x-gx),Math.round(o.y-gy));}
  g.fillStyle='rgba(20,16,40,.45)';g.fillRect(0,0,VW,VH);titleDraw();return;}
 // kamera
 let tx0=PL.x-VW/2,ty0=PL.y-PL.z-VH/2;tx0=Math.max(0,Math.min(MW*16-VW,tx0));ty0=Math.max(0,Math.min(MH*16-VH,ty0));
 if(AD.dungeon){const rw=AD.rw*16,rh=AD.rh*16,rx=Math.floor(PL.x/rw),ry=Math.floor(PL.y/rh);tx0=VW<=rw?Math.max(rx*rw,Math.min(rx*rw+rw-VW,PL.x-VW/2)):rx*rw+rw/2-VW/2;ty0=VH<=rh?Math.max(ry*rh,Math.min(ry*rh+rh-VH,PL.y-VH/2)):ry*rh+rh/2-VH/2;}
 if(!CAM.init||Math.abs(CAM.x-tx0)>200||Math.abs(CAM.y-ty0)>200){CAM.x=tx0;CAM.y=ty0;CAM.init=true;}CAM.x+=(tx0-CAM.x)*Math.min(1,dt*10);CAM.y+=(ty0-CAM.y)*Math.min(1,dt*10);
 const [sx,sy]=shakeOffset(dt);
 const cx=Math.round(CAM.x+sx),cy=Math.round(CAM.y+sy);
 if(AD.dungeon){g.fillStyle='#0a0808';g.fillRect(0,0,VW,VH);}
 g.drawImage(GROUND[ERA],cx,cy,VW,VH,0,0,VW,VH);
 // su parlamasi
 g.fillStyle='rgba(255,255,255,.7)';for(let ty=Math.floor(cy/16);ty<=Math.floor((cy+VH)/16);ty++)for(let tx1=Math.floor(cx/16);tx1<=Math.floor((cx+VW)/16);tx1++){if(tileAt(ERA,tx1,ty)==='w'&&rnd(tx1,ty,3)<.18){const ph=(S.time*1.5+rnd(tx1,ty,4)*6)%3;if(ph<1.2){const w=ph<.6?3:2;g.fillRect(tx1*16-cx+4+(rnd(tx1,ty,5)*8|0),ty*16-cy+5+(rnd(tx1,ty,6)*8|0),w,1);}}}
 // y-siralama
 const L=[];
 for(const o of OBJS){if(!objHere(o,ERA))continue;if(o.x>cx+VW+16||o.y>cy+VH+16||o.x<cx-220||o.y<cy-140)continue;const im=objImg(o);const f=footRect(o);const base=f?f.y+f.h:o.y+8;
  if(o.t==='feather'){L.push([o.y+8,()=>{const bob=Math.sin(S.time*3+o.x)*1.5;g.fillStyle='#f4f1e8';g.fillRect(o.x-cx+2,o.y-cy+2+bob,6,2);g.fillStyle='#c8c2b4';g.fillRect(o.x-cx+3,o.y-cy+4+bob,5,1);}]);continue;}
  if(o.t==='cistdoor'){L.push([o.y+2,()=>{const x=o.x-cx,y=o.y-cy;g.fillStyle='#55585e';g.fillRect(x-2,y-14,36,24);g.fillStyle='#3a3c40';g.fillRect(x,y-12,32,20);g.fillStyle=S.f.key?'#c86aff':'#6a6c70';g.fillRect(x+13,y-6,6,8);g.fillStyle='#141b1b';g.fillRect(x+15,y-4,2,4);
   if(S.f.key){g.globalAlpha=.3+Math.sin(S.time*4)*.2;g.fillStyle='#c86aff';g.fillRect(x-2,y-14,36,24);g.globalAlpha=1;}}]);continue;}
  if(!im)continue;const ox=o.x,oy=o.y;
  if(o.t==='mill'){L.push([base,()=>{g.drawImage(im,Math.round(ox-cx),Math.round(oy-cy));const sa=IMG.p_sails_anim;const f2=((S.time*5)|0)%4;g.drawImage(sa,f2*64,0,64,64,Math.round(ox-cx-8),Math.round(oy-cy-14),64,64);}]);continue;}
  const sway=['tree','tree_past','pine','cherry','oak48','autumn','bigpine','bigrnd'].includes(o.t)?Math.sin(S.time*1.3+o.x*.05)*.5:0;
  L.push([base,()=>g.drawImage(im,Math.round(ox-cx+sway),Math.round(oy-cy))]);}
 for(const n of NPCS){if(n.era!==ERA)continue;const im=IMG['c_'+n.id];const f=(n.ft|0)%4;L.push([n.y,()=>{shadowAt(n.x-cx,n.y-cy+1);sprite(im,n.dir,(n.wx||n.wy)&&Math.hypot(PL.x-n.x,PL.y-n.y)>=30?f:0,Math.round(n.x-cx-8),Math.round(n.y-cy-15));}]);}
 for(const e of ENEMIES){if(e.dead||e.era!==ERA)continue;if(e.t==='echo'&&!S.f.key&&AREA==='frb')continue;L.push([e.y,()=>drawEnemy(e,cx,cy)]);}
 for(const d of DROPS){L.push([d.y,()=>{const bob=Math.sin(S.time*5)*1.5;if(d.k==='heart')g.drawImage(IMG.heart,64,0,16,16,Math.round(d.x-cx-6),Math.round(d.y-cy-12+bob),12,12);else if(d.k==='container'){g.globalAlpha=.4+Math.sin(S.time*6)*.3;g.fillStyle='#ffe36e';g.beginPath();g.arc(d.x-cx,d.y-cy-10,12,0,7);g.fill();g.globalAlpha=1;g.drawImage(IMG.heart,64,0,16,16,Math.round(d.x-cx-10),Math.round(d.y-cy-20+bob),20,20);}else if(d.k==='kugle'){g.fillStyle='#141b1b';g.beginPath();g.arc(d.x-cx,d.y-cy-4+bob,3.5,0,7);g.fill();g.fillStyle='#5ab0ff';g.beginPath();g.arc(d.x-cx,d.y-cy-4+bob,2.5,0,7);g.fill();g.fillStyle='#fff';g.fillRect(Math.round(d.x-cx-1),Math.round(d.y-cy-6+bob),1,1);}else{g.fillStyle={trae:'#a8754e',jern:'#9aa4b4',fjer:'#f4f1e8',sten:'#a8a29a'}[d.k]||'#fff';g.fillRect(Math.round(d.x-cx-3),Math.round(d.y-cy-6+bob),6,5);g.fillStyle='#141b1b';g.fillRect(Math.round(d.x-cx-3),Math.round(d.y-cy-1+bob),6,1);}}]);}
 L.push([PL.y+.5,()=>drawPlayer(cx,cy)]);if(TROLL&&AREA==='bakke')L.push([TROLL.y,()=>trollDraw(cx,cy)]);
 if(ERA==='past'){const e=S.echo&&S.echo.area===AREA?OBJS.find(q=>q.id===S.echo.id):null;if(e)L.push([e.y+17,()=>{g.strokeStyle=`rgba(200,106,255,${.5+Math.sin(S.time*5)*.4})`;g.lineWidth=1;g.strokeRect(e.x-cx+.5,e.y-cy+.5,15,15);}]);}
 L.sort((a,b)=>a[0]-b[0]);for(const [,f] of L)f();
 hookDraw(cx,cy);
 // mermiler, parcaciklar
 for(const s of SHOTS){if(s.own==='p'){g.fillStyle='#e8dcc0';const ang=Math.atan2(s.vy,s.vx);g.save();g.translate(s.x-cx,s.y-cy);g.rotate(ang);g.fillRect(-6,-1,10,2);g.fillStyle='#9aa4b4';g.fillRect(4,-1.5,3,3);g.restore();}else{g.fillStyle='#c86aff';g.beginPath();g.arc(s.x-cx,s.y-cy,3.5,0,7);g.fill();g.fillStyle='#fff';g.fillRect(s.x-cx-1,s.y-cy-1,2,2);}}
 for(const p of PARTS){g.fillStyle=p.c;g.fillRect(Math.round(p.x-cx),Math.round(p.y-cy),2,2);}
 // gecmisin sicak tonu
 if(ERA==='past'){g.fillStyle='rgba(255,170,90,.07)';g.fillRect(0,0,VW,VH);}
 drawLights(cx,cy);weatherDraw(dt,cx,cy);
 // zaman kaymasi: eski cag goruntusu genisleyen bir daireyle silinir
 if(SHIFT){const t=SHIFT.t/.55,r=Math.pow(t,1.6)*Math.hypot(VW,VH);const px=PL.x-cx,py=PL.y-cy-8;
  snap.globalCompositeOperation='destination-out';snap.beginPath();snap.arc(px,py,r,0,7);snap.fill();snap.globalCompositeOperation='source-over';g.drawImage(SNAP,0,0);
  g.strokeStyle=`rgba(200,106,255,${1-t})`;g.lineWidth=4;g.beginPath();g.arc(px,py,r,0,7);g.stroke();g.strokeStyle=`rgba(255,255,255,${.8*(1-t)})`;g.lineWidth=1.5;g.beginPath();g.arc(px,py,Math.max(0,r-5),0,7);g.stroke();
  g.fillStyle=`rgba(255,255,255,${Math.max(0,.35-t)})`;g.fillRect(0,0,VW,VH);
  const sp=IMG.fx_spark;const f=Math.min(5,(t*6)|0);g.drawImage(sp,f*32,0,32,32,Math.round(px-16),Math.round(py-16),32,32);}
 // hasar kirmizisi
 if(PL.inv>.7){g.fillStyle=`rgba(255,40,40,${(PL.inv-.7)*.6*(S.opt&&S.opt.flash===0?.3:1)})`;g.fillRect(0,0,VW,VH);}
 if(FLASH>0){g.fillStyle=`rgba(255,255,255,${FLASH})`;g.fillRect(0,0,VW,VH);FLASH=Math.max(0,FLASH-dt*2);}
 if(TRANS){const a=TRANS.t<.3?TRANS.t/.3:1-(TRANS.t-.3)/.3;g.fillStyle=`rgba(0,0,0,${a})`;g.fillRect(0,0,VW,VH);}
 worldUi(cx,cy,dt);hudDraw(dt);itemHud();trollHud();
 if(state==='dlg')dlgDraw();else if(state==='pause')pauseDraw();else if(state==='map')mapDraw();else if(state==='craft')craftDraw();else if(state==='end')endDraw();else if(state==='dead')deadDraw();}
function drawEnemy(e,cx,cy){const x=Math.round(e.x-cx),y=Math.round(e.y-cy);const fl=e.inv>0&&((e.inv*30)|0)%2;
 if(e.t==='boar'){shadowAt(x,y+1,16);const im=IMG.c_boar;const f=((e.ft||0)|0)%2;const wob=e.st==='windup'?Math.sin(S.time*60)*1:0;
  if(fl)g.globalAlpha=.4;if(e.dir===2){g.save();g.translate(x+9+wob,y-14);g.scale(-1,1);g.drawImage(im,f*17,0,17,16,0,0,17,16);g.restore();}else g.drawImage(im,f*17,0,17,16,x-8+wob,y-14,17,16);g.globalAlpha=1;
  if(e.st==='windup'){g.fillStyle='#ffe36e';g.fillRect(x-1,y-22,2,5);g.fillRect(x-1,y-16,2,1);}return;}
 const im=IMG['c_'+e.t];shadowAt(x,y+1);const row=e.st==='swing'?4:((e.ft||0)|0)%4;if(fl)g.globalAlpha=.4;
 if(e.t==='echo'){g.globalAlpha=(fl?.3:.75)+Math.sin(S.time*5)*.15;}sprite(im,e.dir,row,x-8,y-15-(e.t==='echo'?3+Math.sin(S.time*3)*2:0));g.globalAlpha=1;
 if(e.st==='windup'){g.fillStyle='#ff5040';g.fillRect(x-1,y-25,2,5);g.fillRect(x-1,y-19,2,1);}
 if(e.hp<e.max){g.fillStyle='#141b1b';g.fillRect(x-7,y-21,14,3);g.fillStyle='#e0523f';g.fillRect(x-6,y-20,12*e.hp/e.max,1);}}
function drawPlayer(cx,cy){const im=IMG.c_hero;const x=Math.round(PL.x-cx),y=Math.round(PL.y-cy);if(PL.inv>0&&((PL.inv*20)|0)%2&&PL.mode!=='swim')return;
 if(PL.mode==='glide'){shadowAt(x,y+1,10);const z=Math.round(PL.z);sprite(im,PL.dir,0,x-8,y-15-z-4);
  g.fillStyle='#141b1b';g.fillRect(x-14,y-z-31,28,5);g.fillStyle='#e03a4c';g.fillRect(x-13,y-z-30,26,3);g.fillStyle='#f4f1e8';g.fillRect(x-2,y-z-30,4,3);g.fillStyle='#8a6238';g.fillRect(x-1,y-z-27,2,8);return;}
 if(PL.mode==='swim'){const f=((PL.ft||0)|0)%4;g.save();g.beginPath();g.rect(x-10,y-20,20,14);g.clip();sprite(im,PL.dir,f,x-8,y-13);g.restore();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1;const rr=6+Math.sin(S.time*6)*1.5;g.beginPath();g.ellipse(x,y-7,rr,rr*.4,0,0,7);g.stroke();return;}
 if(PL.mode==='pit'){const s=Math.max(0,1-PL.pitT*2);g.save();g.translate(x,y-6);g.scale(s,s);g.rotate(PL.pitT*8);sprite(im,PL.dir,0,-8,-9);g.restore();return;}
 if(PL.mode==='ride'){sprite(im,PL.dir,4,x-8,y-15-26);return;}
 shadowAt(x,y+1);
 if(PL.mode==='climb'){const f=PL.fr<0?0:PL.fr;sprite(im,1,f,x-8,y-15);return;}
 if(PL.mode==='hook'){sprite(im,PL.dir,0,x-8,y-15);return;}
 let row=PL.fr<0?0:PL.fr;if(PL.atk>0)row=4;if(PL.roll>0)row=((PL.roll*20)|0)%4;
 sprite(im,PL.dir,row,x-8,y-15-(PL.mode==='fall'?2:0));
 if(PL.atk>0){const sl=IMG.fx_slash;const f=Math.min(3,((.24-PL.atk)/.24*4)|0);const [dx,dy]=DIRV[PL.dir];g.save();g.translate(x+dx*12,y-6+dy*12);g.rotate([Math.PI/2,-Math.PI/2,Math.PI,0][PL.dir]);g.drawImage(sl,f*32,0,32,32,-16,-16,32,32);g.restore();
  if(S.sword>1){g.globalAlpha=.4;g.fillStyle='#cfe6f6';g.fillRect(x+dx*14-3,y-9+dy*14,6,6);g.globalAlpha=1;}}
 if(PL.bowT>0){const [dx,dy]=DIRV[PL.dir];g.strokeStyle='#8a6238';g.lineWidth=1.5;g.beginPath();g.arc(x+dx*7,y-7+dy*7,5,Math.atan2(dy,dx)-1.1,Math.atan2(dy,dx)+1.1);g.stroke();
  g.fillStyle=PL.bowT>=1?'#ffe36e':'#e8dcc0';g.fillRect(x+dx*(7-PL.bowT*3)-1,y-8+dy*(7-PL.bowT*3),2,2);}}
/* --- dongu --- */
let last=performance.now();let booted=false;
function boot(){if(imgLeft>0||!FIMG.complete){requestAnimationFrame(boot);return;}setAreaData('frb');landmarks();makeStatue();initObjs();initEnemies();initNPCs();S=freshState();rebuildGround();booted=true;last=performance.now();requestAnimationFrame(loop);}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;try{padPoll();update(dt);render(dt);musTick(dt);}catch(e){console.error(e);}eat();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();for(const k in MUS)if(MUS[k]&&MUS[k].pause)MUS[k].pause();}});
addEventListener('pointerdown',()=>audioInit());
window.__eos={get S(){return S},set S(v){S=v},PL,get state(){return state},set state(v){state=v},get ERA(){return ERA},set ERA(v){ERA=v},chronoShift,newGame,load,save,rebuildGround,ENEMIES:()=>ENEMIES,OBJS:()=>OBJS,gotoArea,get AREA(){return AREA},get TROLL(){return TROLL},get HOOK(){return HOOK},NPCS:()=>NPCS,tileAt,kd,ku,say};
boot();
