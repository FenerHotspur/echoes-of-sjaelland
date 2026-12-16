/* ===== dunya: iki cag haritasi, karo onbellegi, carpisma, objeler, isik ve hava ===== */
let AREA='frb',AD,MW,MH,PLAT,BASE;const GCACHE={};
function setAreaData(id){AREA=id;AD=MAPDATA.areas[id];MW=AD.w;MH=AD.h;PLAT=AD.plat;BASE={now:AD.now.map(r=>r.split('')),past:AD.past.map(r=>r.split(''))};GROUND=GCACHE[id]||(GCACHE[id]={});}
let ERA='now';let S; // oyun durumu (main.js)
const TBL=ASSETS.table;
function tileAt(era,x,y){if(x<0||y<0||x>=MW||y>=MH)return AD&&AD.dungeon?'#':'E';let c=BASE[era][y][x];
 if(era==='now'&&S&&AREA==='frb'){if(S.f.dam&&c==='w'&&x>=28&&x<=38&&y>=27&&y<=36)c='f';if(S.f.dam&&c==='B')c='b';if(S.f.oak&&x>=66&&x<=67&&y>=21&&y<=23)c='c';}
 if(c==='O'&&era==='now'&&S&&S.echo&&S.echo.area===AREA){const p=echoPos();if(p&&p.tx===x&&p.ty===y)c=',';}
 return c;}
const WATERS='wbBf',SOLIDT='EFCGBM#T';
function level(c){return c==='h'?1:(c==='c'||c==='C')?2:0;}
/* --- karo cizimi (onbellek tuvali) --- */
let GROUND={};
function rnd(x,y,k){let h=(x*374761393+y*668265263+(k||0)*2147483647)|0;h=(h^(h>>>13))*1274126177;return ((h^(h>>>16))>>>0)/4294967295;}
function blob(img,ctx,px,py,mask){const t=TBL[mask];ctx.drawImage(img,t[0]*16,t[1]*16,16,16,px,py,16,16);}
function maskOf(era,x,y,set){const D=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];let m=0;D.forEach(([dx,dy],i)=>{const c=tileAt(era,x+dx,y+dy);if(set.includes(c)||c==='E')m|=1<<i;});return m;}
function grassTile(ctx,era,x,y,px,py){const im=IMG[era==='now'?'t_now_path':'t_past_path'];const r=rnd(x,y,1);
 const v=r<.82?[0,5]:r<.88?[1,5]:r<.92?[2,5]:r<.95?[3,5]:r<.98?[4,5]:[2,4];ctx.drawImage(im,v[0]*16,v[1]*16,16,16,px,py,16,16);
 const c=BASE[era][y][x];if(c!=='.'&&c!=='h')return;const r2=rnd(x,y,7);const nearP=['p','k','r'].some(t=>tileAt(era,x+1,y)===t||tileAt(era,x-1,y)===t||tileAt(era,x,y+1)===t||tileAt(era,x,y-1)===t);
 const fl=era==='now'?['n_f0','n_f1','n_f2','n_f3','n_f6','n_f7']:['n_f2','n_f6','n_f7','n_f2'];
 if(r2<(era==='now'?(nearP?.16:.035):.03)){ctx.drawImage(IMG[fl[(rnd(x,y,8)*fl.length)|0]],px+((rnd(x,y,9)*4)|0)-2,py+((rnd(x,y,10)*4)|0)-2);}}
function R2(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function drawTile(ctx,era,x,y){const c=tileAt(era,x,y),px=x*16,py=y*16;
 if('.hmpFE'.includes(c)&&!(AD.dungeon)){grassTile(ctx,era,x,y,px,py);}
 if(c==='p')blob(IMG[era==='now'?'t_now_path':'t_past_path'],ctx,px,py,maskOf(era,x,y,'psxG'));
 if(WATERS.includes(c)){grassTile(ctx,era,x,y,px,py);blob(IMG[era==='now'?'t_now_water':'t_past_water'],ctx,px,py,maskOf(era,x,y,WATERS));}
 if(c==='h'){ // plato kenar golgesi
  const rk=era==='now'?['#6e7a6a','#4e5a4e','#8a9686']:['#a0664a','#7a4a36','#c0846a'];
  if(level(tileAt(era,x-1,y))===0){R2(ctx,px,py,5,16,rk[0]);R2(ctx,px+1,py,1,16,rk[2]);R2(ctx,px+3,py+3,1,4,rk[1]);R2(ctx,px+2,py+10,1,4,rk[1]);R2(ctx,px+5,py,1,16,'#141b1b');R2(ctx,px+6,py,1,16,'rgba(20,27,27,.25)');}
  if(level(tileAt(era,x+1,y))===0){R2(ctx,px+11,py,5,16,rk[0]);R2(ctx,px+14,py,1,16,rk[1]);R2(ctx,px+12,py+5,1,4,rk[1]);R2(ctx,px+10,py,1,16,'#141b1b');}
  if(level(tileAt(era,x,y-1))===0){R2(ctx,px,py,16,4,rk[0]);R2(ctx,px,py+1,16,1,rk[2]);R2(ctx,px,py+4,16,1,'#141b1b');R2(ctx,px,py+5,16,1,'rgba(20,27,27,.25)');}}
 if(c==='c'||c==='C'){const top=level(tileAt(era,x,y-1))!==2,bot=level(tileAt(era,x,y+1))!==2;
  const isTrunk=era==='now'&&S&&S.f.oak&&x>=66&&x<=67;
  if(isTrunk){R2(ctx,px,py,16,16,'#966646');for(let i=2;i<16;i+=5)R2(ctx,px+2,py+i,12,2,'#5f372e');R2(ctx,px,py,2,16,'#5f372e');}
  else{const lf=level(tileAt(era,x-1,y))!==2,rt=level(tileAt(era,x+1,y))!==2;const col=lf?0:rt?2:1,row=top?0:bot?2:1;
   ctx.drawImage(IMG[era==='now'?'r_face_now':'r_face_past'],col*16,row*16,16,16,px,py,16,16);if(bot)R2(ctx,px,py+15,16,1,'rgba(20,27,27,.35)');
   if(c==='C'){R2(ctx,px+2,py,2,16,'#c0c4cc');R2(ctx,px+12,py,2,16,'#c0c4cc');R2(ctx,px,py+6,16,2,'#c0c4cc');ctx.fillStyle='rgba(236,240,246,.55)';ctx.fillRect(px+4,py+1,8,13);if(x%4===0&&top){R2(ctx,px+3,py+2,10,5,'#e03a4c');R2(ctx,px+4,py+3,8,3,'#fff');}}}}
 if(c==='r'||c==='x'){R2(ctx,px,py,16,16,'#4a4e58');for(let i=0;i<5;i++)R2(ctx,px+rnd(x,y,i)*15|0,py+rnd(x,y,i+9)*15|0,1,1,'#5c606a');
  if(c==='x'){for(let i=0;i<16;i+=4)R2(ctx,px+i,py+1,2,14,'#e8e8e8');}else if(y===2&&x%3===0)R2(ctx,px,py+15,8,1,'#e8d27a');}
 if(c==='k'){R2(ctx,px,py,16,16,'#b8b4ac');R2(ctx,px,py+7,16,1,'#9a968e');R2(ctx,px+7,py,1,7,'#9a968e');R2(ctx,px+3,py+8,1,8,'#9a968e');R2(ctx,px+11,py+8,1,8,'#9a968e');}
 if(c==='b'||c==='B'){R2(ctx,px,py,16,16,'#8a6238');const vert=WATERS.includes(tileAt(era,x,y-1))||'bB'.includes(tileAt(era,x,y-1));
  for(let i=0;i<16;i+=4){if(vert)R2(ctx,px,py+i,16,1,'#5f3d24');else R2(ctx,px+i,py,1,16,'#5f3d24');}
  if(vert){R2(ctx,px,py,2,16,'#4a2e1a');R2(ctx,px+14,py,2,16,'#4a2e1a');}else{R2(ctx,px,py,16,2,'#4a2e1a');R2(ctx,px,py+14,16,2,'#4a2e1a');}
  if(c==='B'){for(let i=0;i<16;i+=8){R2(ctx,px+i,py+5,4,4,'#e03a4c');R2(ctx,px+i+4,py+5,4,4,'#f2f2f2');}R2(ctx,px,py+4,16,1,'#141b1b');R2(ctx,px,py+9,16,1,'#141b1b');}}
 if(c==='f'){blob(IMG[era==='now'?'t_now_water':'t_past_water'],ctx,px,py,255);for(let i=0;i<3;i++){const sx=px+2+rnd(x,y,i)*10,sy=py+2+rnd(x,y,i+5)*10;R2(ctx,sx,sy,5,4,'#a8a29a');R2(ctx,sx,sy,5,1,'#d0ccc4');R2(ctx,sx,sy+4,5,1,'#141b1b');}}
 if(c==='s'||c==='G'){R2(ctx,px,py,16,16,'#a8a49c');for(let i=0;i<16;i+=4){R2(ctx,px,py+i,16,1,'#d6d2ca');R2(ctx,px,py+i+3,16,1,'#77736c');}
  if(c==='G'){for(let i=1;i<16;i+=3)R2(ctx,px+i,py,1,16,'#2a2e36');R2(ctx,px,py+2,16,2,'#2a2e36');R2(ctx,px,py+12,16,2,'#2a2e36');R2(ctx,px+6,py+5,4,5,'#d8a040');}}
 if(c==='m'){R2(ctx,px+1,py+2,14,12,'#6e4a30');for(let i=3;i<14;i+=3)R2(ctx,px+1,py+i,14,1,'#55361f');}
 if(c==='F'){const dk=era==='now'?['#4f8a3a','#3a6e2e','#6aa848']:['#3e6e34','#2e5428','#5a8e40'];R2(ctx,px,py+2,16,14,dk[1]);for(let i=0;i<4;i++){ctx.fillStyle=dk[i%2?0:2];ctx.beginPath();ctx.arc(px+2+i*4,py+5+(i%2)*2,4,0,7);ctx.fill();}R2(ctx,px,py+15,16,1,'#141b1b');}
 if(c==='O'){const cave=AD.dungeon;R2(ctx,px,py,16,16,cave?'#08070c':'#14110e');const up=tileAt(era,x,y-1)!=='O';
  if(up){R2(ctx,px,py,16,6,cave?(era==='now'?'#5a5650':'#6a4a36'):'#7a6650');R2(ctx,px,py+6,16,2,'#141b1b');for(let i=0;i<16;i+=5)R2(ctx,px+i,py+2,2,1,'rgba(0,0,0,.3)');}
  if(tileAt(era,x-1,y)!=='O')R2(ctx,px,py,2,16,'rgba(60,50,40,.8)');if(tileAt(era,x+1,y)!=='O')R2(ctx,px+14,py,2,16,'rgba(60,50,40,.8)');}
 if(c===','||c==='X'||c==='='){if(era==='now'){R2(ctx,px,py,16,16,'#6a625a');R2(ctx,px,py+7,16,1,'#55504a');R2(ctx,px,py+15,16,1,'#55504a');R2(ctx,px+(y%2?4:11),py,1,7,'#55504a');R2(ctx,px+(y%2?11:4),py+8,1,7,'#55504a');}
  else{R2(ctx,px,py,16,16,'#5a4436');for(let i=0;i<5;i++)R2(ctx,px+(rnd(x,y,i)*14|0),py+(rnd(x,y,i+5)*14|0),2,1,i%2?'#6e5444':'#4a372c');}
  if(c==='='){R2(ctx,px,py,16,16,'#8a5a40');for(let i=0;i<16;i+=4)R2(ctx,px,py+i,16,1,'#6a4230');R2(ctx,px,py,2,16,'#4a2e1a');R2(ctx,px+14,py,2,16,'#4a2e1a');}
  if(c==='X'){ctx.fillStyle='rgba(255,240,200,.25)';ctx.fillRect(px,py,16,16);}}
 if(c==='#'){const open=t=>t!=='#';const s1=open(tileAt(era,x,y+1));const col=era==='now'?['#6e6a64','#8e8a84','#bcb8b0']:['#6a4e3c','#8a6a52','#b89070'];
  R2(ctx,px,py,16,16,'#1a1614');if(s1){R2(ctx,px,py,16,16,col[1]);for(let i=4;i<16;i+=4){R2(ctx,px,py+i,16,1,col[0]);const o=((i/4+x)%2)*8;R2(ctx,px+o,py+i-4,1,4,col[0]);}R2(ctx,px,py,16,3,col[2]);R2(ctx,px,py+3,16,1,col[0]);R2(ctx,px,py+15,16,1,'#141b1b');R2(ctx,px,py+14,16,1,'rgba(0,0,0,.35)');}
  else if(open(tileAt(era,x,y-1))||open(tileAt(era,x-1,y))||open(tileAt(era,x+1,y))){R2(ctx,px,py,16,16,col[2]);R2(ctx,px+2,py+2,12,12,col[1]);R2(ctx,px+2,py+2,12,1,col[2]);if(open(tileAt(era,x,y-1)))R2(ctx,px,py,16,2,'#141b1b');}}
 if(c==='M'){R2(ctx,px,py,16,16,'#141010');const top=tileAt(era,x,y-1)!=='M';if(top){R2(ctx,px,py,16,4,era==='now'?'#8a8680':'#6a4a36');R2(ctx,px,py+4,16,1,'#141b1b');}
  if(era==='now'){for(let i=2;i<16;i+=4)R2(ctx,px,py+i,16,1,'#2a2420');}}
 if(c==='D'){R2(ctx,px,py,16,16,'#141010');R2(ctx,px,py+12,16,4,'#3a2a20');}
 if(c==='T'){R2(ctx,px,py,16,16,'#6a5e52');for(let i=0;i<16;i+=4)R2(ctx,px+i,py+2,2,12,'#4a3a2e');R2(ctx,px,py+4,16,2,'#a8a8b0');R2(ctx,px,py+10,16,2,'#a8a8b0');}
 if(c==='E'){R2(ctx,px,py,16,16,era==='now'?'#2e5428':'#22401e');ctx.fillStyle=era==='now'?'#3a6e2e':'#2c5226';ctx.beginPath();ctx.arc(px+8,py+8,7,0,7);ctx.fill();}}
function buildGround(era){const c=document.createElement('canvas');c.width=MW*16;c.height=MH*16;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)drawTile(ctx,era,x,y);GROUND[era]=c;}
function rebuildGround(){buildGround('now');buildGround('past');}
/* --- objeler --- */
const ODEF={palace:{img:'p_palace',foot:[8,56,176,58],light:[[96,108,40]]},pavilion:{img:'p_pavilion',foot:[8,48,48,16]},pyramid:{img:'p_pyramid',foot:[2,10,30,15]},
 cistdoor:{img:null,w:32,h:20,foot:[0,4,32,16]},statue:{img:'p_statue',foot:[2,28,16,12]},lamp:{img:'p_lamp',foot:[2,28,6,6],light:[[5,4,46]]},bench:{img:'p_bench',foot:[1,6,26,8]},
 sign:{img:'p_sign',foot:[6,12,8,10],talk:'sign'},chest_glider:{img:'p_chest',foot:[1,2,14,12],chest:'glider'},chest_shard:{img:'p_chest',foot:[1,2,14,12],chest:'shard'},
 mound:{img:'p_mound',foot:[4,6,88,34]},longhouse:{img:'p_longhouse',foot:[6,30,124,36],light:[[68,60,34]]},farm:{img:'p_farm_y',foot:[6,34,108,40],light:[[64,64,30]]},
 mill:{img:'p_mill',foot:[10,78,28,14]},rune:{img:'p_rune',foot:[2,14,14,13],talk:'rune'},well:{img:'p_well',foot:[2,14,20,13]},hay:{img:'p_hay',foot:[2,8,20,13]},
 bench_w:{img:'p_bench_w',foot:[1,8,30,13],talk:'bench'},anvil:{img:'p_anvil',foot:[1,6,24,15],light:[[13,6,30]]},dam:{img:'p_dam0',foot:[0,4,48,18],talk:'dam'},
 acorn_tree:{img:'s_tree_big',foot:[12,34,40,12],talk:'acorn'},tree:{img:'s_tree',foot:[8,22,16,10]},tree_past:{img:'s_tree_past',foot:[8,22,16,10]},
 rock:{img:'s_rock',foot:[2,12,28,18],hit:'rock',hp:3},log:{img:'s_log',foot:[2,8,12,22],hit:'log',hp:3},bush:{img:'s_bush',foot:[1,4,14,11],hit:'bush',hp:1},
 pine:{img:'n_pine',foot:[8,22,16,10]},bigpine:{img:'n_bigpine',foot:[8,34,48,12]},bigrnd:{img:'n_bigrnd',foot:[8,34,48,12]},cherry:{img:'n_cherry',foot:[16,36,16,10]},oak48:{img:'n_oak48',foot:[16,36,16,10]},autumn:{img:'n_autumn',foot:[16,36,16,10]},
 stump:{img:'n_stump',foot:[4,8,24,14],hit:'log',hp:4},rbs:{img:'n_rbs',foot:[2,8,44,15],hit:'rock',hp:5},rgs:{img:'n_rgs',foot:[2,8,44,15],hit:'rock',hp:5},
 tuft:{img:'n_g4',hb:[2,6,12,10],hit:'grass',hp:1},tuft2:{img:'n_g8',hb:[2,6,12,10],hit:'grass',hp:1},tuft3:{img:'n_g5',hb:[2,6,12,10],hit:'grass',hp:1},
 feather:{img:null,w:10,h:8,pick:'fjer'},oak:{img:'p_oak',foot:[30,72,12,14]},sprout:{img:'p_sprout',foot:[5,10,6,5]},keychest:{img:'p_chest',foot:[1,2,14,12],chest:'key'},
 station:{lm:'station',foot:[0,24,112,56],light:[[56,76,46]]},bld:{foot:[0,0,1,1],bld:true},post:{lm:'post',foot:[3,8,10,8],hook:1},heartpiece:{lm:'hpiece',pick:'heartpiece'},
 marbletuft:{img:'n_g4',hb:[2,6,12,10],hit:'grass',hp:1,marble:1},block:{img:'d_block',foot:[0,0,16,16],push:1,hook:0},plate:{img:'d_plate'},door:{lm:'door',foot:[0,0,32,16]},
 bossdoor:{lm:'bossdoor',foot:[0,0,32,16],talk:'bossdoor'},torch:{img:'d_brazier',foot:[2,6,12,9],light:[[8,4,64]]},chest_hook:{img:'p_chest',foot:[1,2,14,12],chest:'hook',hook:1},
 chest_echo:{img:'p_chest',foot:[1,2,14,12],chest:'echo',hook:1},chest_bosskey:{img:'p_chest',foot:[1,2,14,12],chest:'bosskey',hook:1},mark:{lm:'mark'},trollstatue:{lm:'tstatue',foot:[6,30,40,18]},troll:{}};
const BCOL={yellow:['#e8c060','#c89a40'],red:['#c8563c','#a04030'],white:['#eae4d4','#c8c0ac'],brick:['#a85a44','#844436'],ochre:['#d89a48','#b07a36'],green:['#6aa070','#4e8056'],blue:['#5a8ac0','#456c9a'],grey:['#9a9a96','#7a7a76']};
const ROOF={red:['#a8483a','#7e3228','#c25a48'],slate:['#4a5266','#353c4c','#5e6880'],copper:['#5fa08a','#468070','#7cbca4']};
const BIMG={};
function paintBld(b,night){const key=b.w+'_'+b.h+'_'+b.s+'_'+b.roof+'_'+(night?1:0)+'_'+(b.seed||0);if(BIMG[key])return BIMG[key];
 const W=b.w*16,Hh=b.h*16,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');const col=BCOL[b.s]||BCOL.yellow,rf=ROOF[b.roof]||ROOF.red;
 const fh=Math.min(26,Hh-14),rh=Hh-fh; // cati yuksekligi, cephe yuksekligi
 // cati
 x.fillStyle=rf[0];x.fillRect(0,0,W,rh);for(let yy=2;yy<rh;yy+=4){x.fillStyle=rf[1];x.fillRect(0,yy,W,1);}x.fillStyle=rf[2];x.fillRect(0,0,W,2);x.fillStyle=rf[1];x.fillRect(0,(rh/2)|0,W,1);
 for(let i=8;i<W-6;i+=26){x.fillStyle='#5a4a44';x.fillRect(i,3,4,6);x.fillStyle='#3a2e2a';x.fillRect(i,3,4,1);}
 if(b.roof==='copper'&&W>48){x.fillStyle=rf[2];x.fillRect((W/2|0)-6,rh-10,12,8);x.fillStyle=rf[1];x.fillRect((W/2|0)-6,rh-3,12,1);}
 // cephe
 x.fillStyle=col[0];x.fillRect(0,rh,W,fh);x.fillStyle=col[1];x.fillRect(0,rh,W,2);x.fillRect(0,Hh-2,W,2);
 // panjurlu pencereler
 const n=Math.max(1,Math.floor((W-6)/12));const gap=(W-n*8)/(n+1);const door=b.w>=3?Math.floor(n/2):-1;
 for(let i=0;i<n;i++){const wx=Math.round(gap+i*(8+gap));for(let row=0;row<(fh>20?2:1);row++){const wy=rh+4+row*11;if(i===door&&row===(fh>20?1:0))continue;
   x.fillStyle='#2a2a34';x.fillRect(wx,wy,8,8);x.fillStyle=night?(rnd(b.x+i,b.y+row,3)<.6?'#ffd77a':'#3a4458'):'#7fb0d8';x.fillRect(wx+1,wy+1,6,6);x.fillStyle=night?'rgba(255,240,180,.6)':'#c8e0f0';x.fillRect(wx+1,wy+1,2,2);x.fillStyle='#2a2a34';x.fillRect(wx+3,wy+1,1,6);x.fillRect(wx+1,wy+4,6,1);x.fillStyle=col[1];x.fillRect(wx-1,wy+8,10,1);}}
 if(door>=0){const dx=Math.round(gap+door*(8+gap));x.fillStyle='#5a3a26';x.fillRect(dx,Hh-14,8,12);x.fillStyle='#7a5236';x.fillRect(dx+1,Hh-13,6,11);x.fillStyle='#e8c060';x.fillRect(dx+5,Hh-8,1,1);}
 x.fillStyle='#141b1b';x.fillRect(0,0,W,1);x.fillRect(0,0,1,Hh);x.fillRect(W-1,0,1,Hh);x.fillRect(0,rh-1,W,1);
 BIMG[key]=c;return c;}
function mk(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,(a,b,cw,ch,col)=>{x.fillStyle=col;x.fillRect(a,b,cw,ch);});return c;}
const LM={};
function landmarks(){
 LM.station=mk(112,80,(x,r)=>{r(0,24,112,56,'#a85a44');for(let i=0;i<112;i+=6)r(i,24,1,56,'#844436');r(0,14,112,12,'#4a5266');r(40,40,32,40,'#2a2a34');r(42,42,28,38,'#7fb0d8');r(8,40,20,16,'#7fb0d8');r(84,40,20,16,'#7fb0d8');
  x.fillStyle='#c8102e';x.beginPath();x.arc(56,12,11,0,7);x.fill();x.fillStyle='#fff';x.font='bold 15px monospace';x.textAlign='center';x.fillText('S',56,17);r(0,78,112,2,'#141b1b');});

 LM.post=mk(16,18,(x,r)=>{r(5,2,6,16,'#6a4628');r(6,2,2,16,'#8a6238');r(3,0,10,4,'#5a5a62');r(4,0,8,1,'#9a9aa6');r(6,6,4,2,'#c8a040');r(5,16,6,2,'#141b1b');});
 LM.hpiece=mk(12,12,(x,r)=>{x.fillStyle='#141b1b';x.beginPath();x.moveTo(6,11);x.lineTo(0,5);x.arc(3,3.5,3.2,Math.PI,0);x.lineTo(6,5);x.fill();x.fillStyle='#ff5a6a';x.beginPath();x.moveTo(6,10);x.lineTo(1,5);x.arc(3,3.6,2.3,Math.PI,0);x.lineTo(6,5);x.fill();r(2,2,2,1,'#ffc0c8');x.fillStyle='rgba(255,255,255,.35)';x.fillRect(6,2,5,8);});
 LM.door=mk(32,16,(x,r)=>{r(0,0,32,16,'#2a2420');for(let i=2;i<32;i+=5)r(i,0,2,16,'#8a8680');r(0,3,32,2,'#6a6660');r(0,11,32,2,'#6a6660');r(0,15,32,1,'#141b1b');});
 LM.bossdoor=mk(32,16,(x,r)=>{r(0,0,32,16,'#3a2a22');r(1,1,30,14,'#6a3a2a');for(let i=4;i<32;i+=8)r(i,1,1,14,'#4a2a1e');r(12,3,8,10,'#c8a040');r(14,5,4,4,'#141b1b');r(15,9,2,3,'#141b1b');r(0,15,32,1,'#141b1b');});
 LM.tstatue=mk(52,50,(x,r)=>{});
 LM.mark=mk(16,16,(x,r)=>{x.strokeStyle='rgba(200,106,255,.55)';x.lineWidth=1;x.beginPath();x.arc(8,8,6,0,7);x.stroke();x.fillStyle='rgba(200,106,255,.5)';x.fillRect(7,3,2,10);x.fillRect(4,7,8,2);});}
function makeStatue(){const im=IMG.troll_idle;if(!im)return;const c=LM.tstatue.getContext('2d');c.drawImage(im,0,0,50,50,1,0,50,50);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(110,120,110,.75)';c.fillRect(0,0,52,50);c.globalCompositeOperation='source-over';}
let OBJS=[];
function initObjs(){OBJS=[];let i=0;const pre=AREA==='frb'?'':AREA+'_';
 for(const [t,x,y,era,ex] of AD.objs){const d=ODEF[t];if(!d){i++;continue;}const o=Object.assign({t,id:pre+t+'_'+(i++),x:x*16,y:y*16,era,d},ex||{});
  if(t==='bld')o.b={x,y,w:ex.w,h:ex.h,s:ex.s,roof:ex.roof};if(t==='bld'||t==='station')o.y-=0;
  if(t==='door'||t==='bossdoor'){o.cond=()=>!(t==='door'?S.f[o.flag]:S.f.bossOpen);}
  if(t==='heartpiece')o.cond=()=>!S.f[o.flag];
  if(t==='troll'){spawnTroll(o.x,o.y);continue;}
  if(o.pid){o.ox=o.x;o.oy=o.y;}
  if(o.pid&&S.pos&&S.pos[AREA+o.pid]){o.x=S.pos[AREA+o.pid][0];o.y=S.pos[AREA+o.pid][1];}
  OBJS.push(o);}
 if(AREA!=='frb')return;
 OBJS.push({t:'oak',id:'oak',x:66*16-28,y:25*16-88,era:'now',d:ODEF.oak,cond:()=>S.f.oak});
 OBJS.push({t:'sprout',id:'sprout',x:66*16+8,y:24*16,era:'past',d:ODEF.sprout,cond:()=>S.f.oak});
 OBJS.push({t:'keychest',id:'keychest',x:73*16,y:9*16,era:'past',d:ODEF.keychest,cond:()=>S.f.draugr>=3});}
function objImg(o){if(o.t==='bld')return paintBld(o.b,darkness()>.32);if(o.d.lm)return LM[o.d.lm];if(o.t==='block'&&ERA==='now')return IMG.d_block_moss;if(o.t==='plate')return IMG[plateDown(o)?'d_plate_dn':'d_plate'];if(o.t==='tree'&&o.era==='both')return IMG[ERA==='past'?'s_tree_past':'s_tree'];if(o.t==='bush')return IMG[ERA==='past'?'s_bush_past':'s_bush'];
 if(o.t==='dam')return IMG[S.f.dam?'p_dam1':'p_dam0'];if(o.d.chest)return IMG[S.f['c_'+o.id]?'p_chest_o':'p_chest'];if(o.t==='tree'&&o.era==='past')return IMG.s_tree_past;return o.d.img?IMG[o.d.img]:null;}
function objHere(o,era){if(o.t==='block'&&era==='now'){const e=S.echo;return !!(e&&e.area===AREA&&e.id===o.id);}return (o.era==='both'||o.era===era)&&!S.gone[o.id]&&(!o.cond||o.cond());}
/* --- yanki: gecmiste isaretlenen blok gunumuzde yosunlu haliyle durur --- */
function echoPos(){const e=S.echo;if(!e||e.area!==AREA)return null;const o=OBJS.find(q=>q.id===e.id);if(!o)return null;return {x:o.x,y:o.y,tx:Math.round(o.x/16),ty:Math.round(o.y/16),o};}
function plateDown(p){const tx=Math.round(p.x/16),ty=Math.round(p.y/16);
 if(p.era==='past'||p.era==='both'){for(const o of OBJS)if(o.t==='block'&&o.era!=='now'&&Math.round(o.x/16)===tx&&Math.round(o.y/16)===ty)return true;}
 if(p.era==='now'||p.era==='both'){const e=echoPos();if(e&&e.tx===tx&&e.ty===ty)return true;}return false;}
function footRect(o){if(o.t==='bld')return {x:o.x,y:o.y+8,w:o.b.w*16,h:o.b.h*16-8};const f=o.d.foot;return f?{x:o.x+f[0],y:o.y+f[1],w:f[2],h:f[3]}:null;}
/* --- carpisma --- */
function rectHit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function solidAt(era,box,lv,ignoreObj){ // box: oyuncu ayak kutusu; lv: oyuncunun seviyesi
 for(let ty=Math.floor(box.y/16);ty<=Math.floor((box.y+box.h-1)/16);ty++)for(let tx=Math.floor(box.x/16);tx<=Math.floor((box.x+box.w-1)/16);tx++){const c=tileAt(era,tx,ty);
  if(SOLIDT.includes(c))return c;if(c==='c')return 'c';const l=level(c);if(c!=='s'&&l!==lv&&!(lv===1&&c==='s'))return 'L';}
 if(!ignoreObj)for(const o of OBJS){if(o.x>box.x+16||o.y>box.y+16||o.x<box.x-200||o.y<box.y-130)continue;if(!o.d.foot||!objHere(o,era)||o.d.pick)continue;const f=footRect(o);if(f&&rectHit(box,f))return o;}
 return null;}
/* --- isik ve hava --- */
const LC=document.createElement('canvas'),lc=LC.getContext('2d');
function darkness(){if(AD&&AD.dungeon)return .42;if(ERA==='past')return .18+.12*Math.max(0,Math.sin(S.time/60));const t=(S.time%480)/480;const n=Math.max(0,Math.cos((t-.75)*Math.PI*2));return Math.min(.62,n*.62);}
function drawLights(cx,cy){const dk=darkness();if(dk<.03)return;LC.width=VW;LC.height=VH;lc.fillStyle=ERA==='past'?`rgba(40,24,60,${dk})`:`rgba(12,18,48,${dk})`;lc.fillRect(0,0,VW,VH);
 lc.globalCompositeOperation='destination-out';const lit=[];
 for(const o of OBJS){if(!objHere(o,ERA)||!o.d.light)continue;for(const [lx,ly,r] of o.d.light)lit.push([o.x+lx,o.y+ly,r]);}
 if(ERA==='past')for(const o of OBJS){if(objHere(o,'past')&&(o.t==='longhouse'))lit.push([o.x+68,o.y+70,60]);}
 lit.push([PL.x,PL.y-4,ERA==='past'?70:56]);
 for(const [x,y,r0] of lit){const r=r0*(1+Math.sin(S.time*7+x)*.03);const gr=lc.createRadialGradient(x-cx,y-cy,1,x-cx,y-cy,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');lc.fillStyle=gr;lc.fillRect(x-cx-r,y-cy-r,r*2,r*2);}
 lc.globalCompositeOperation='source-over';g.drawImage(LC,0,0);
 g.globalCompositeOperation='lighter';for(const [x,y,r] of lit){if(r>40&&r!==56&&r!==70){const gr=g.createRadialGradient(x-cx,y-cy,1,x-cx,y-cy,r*.6);gr.addColorStop(0,`rgba(255,180,90,${.22*dk})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-cx-r,y-cy-r,r*2,r*2);}}g.globalCompositeOperation='source-over';}
const RAIN=[],LEAVES=[];for(let i=0;i<140;i++)RAIN.push({x:Math.random()*700,y:Math.random()*300,s:180+Math.random()*80});for(let i=0;i<22;i++)LEAVES.push({x:Math.random()*700,y:Math.random()*300,p:Math.random()*7,f:(Math.random()*8)|0});
function weatherDraw(dt,cx,cy){if(AD.dungeon)return;const w=S.wx[ERA];
 if(w==='rain'){g.fillStyle='rgba(180,200,230,.55)';for(const r of RAIN){r.y+=r.s*dt;r.x-=r.s*.25*dt;if(r.y>VH){r.y-=VH+20;r.x=Math.random()*(VW+60);}if(r.x<-10)r.x+=VW+40;g.fillRect(r.x|0,r.y|0,1,4);}g.fillStyle='rgba(30,40,70,.12)';g.fillRect(0,0,VW,VH);}
 if(w==='fog'){const im=IMG.fx_fog;g.globalAlpha=.35;const ox=-((S.time*6+cx*.5)%im.width),oy=-((cy*.5)%im.height);for(let x=ox;x<VW;x+=im.width)for(let y=oy;y<VH;y+=im.height)g.drawImage(im,x|0,y|0);g.globalAlpha=1;}
 if(w!=='rain'){const im=IMG.fx_leaf;for(const l of LEAVES){l.y+=14*dt;l.x+=Math.sin(S.time+l.p)*12*dt+6*dt;if(l.y>VH){l.y=-8;l.x=Math.random()*VW;}if(l.x>VW)l.x=-8;const f=((S.time*6+l.p)|0)%8;g.drawImage(im,f*9,0,9,7,l.x|0,l.y|0,9,7);}}
 // bulut golgeleri
 const cl=IMG.fx_cloud;g.globalAlpha=.1;g.drawImage(cl,((S.time*8-cx*.8)%(VW+300))-150|0,(40-cy*.3)%VH|0,cl.width*2,cl.height*2);g.globalAlpha=1;}
