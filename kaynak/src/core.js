/* ===== Echoes of Sjaelland - cekirdek: ekran, giris, dil, ses, kayit ===== */
const ASSETS=/*ASSETS*/;const FONT=/*FONT*/;const MUSIC=/*MUSIC*/;const SFXDATA=/*SFX*/;const MAPDATA=/*MAP*/;const LANGS={da:/*LANG_DA*/,en:/*LANG_EN*/,tr:/*LANG_TR*/};
const TS=16,VH=270;let VW=480;
const cv=document.getElementById('g'),g=cv.getContext('2d');const ui=document.getElementById('u'),u=ui.getContext('2d');
let US=4; // UI olcegi (oyun birimi -> gercek piksel)
function resize(){const iw=innerWidth,ih=innerHeight;VW=Math.max(400,Math.min(680,Math.round(VH*iw/ih)));cv.width=VW;cv.height=VH;
 const dpr=window.devicePixelRatio||1;ui.width=Math.round(iw*dpr);ui.height=Math.round(ih*dpr);US=ui.height/VH;g.imageSmoothingEnabled=false;u.imageSmoothingEnabled=false;}
addEventListener('resize',resize);resize();
/* --- yerel depolama --- */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
/* --- dil --- */
const LANGL=['da','en','tr'];let LANG=LS.get('eos_lang','da');if(!LANGS[LANG])LANG='da';
const T=(k,...a)=>{let s=(LANGS[LANG][k]!=null?LANGS[LANG][k]:(LANGS.en[k]!=null?LANGS.en[k]:k));a.forEach((v,i)=>{s=s.replace('{'+i+'}',v);});return s;};
function setLang(l){LANG=l;LS.set('eos_lang',l);document.documentElement.lang=l;}
/* --- gorseller --- */
const IMG={};let imgLeft=0;
for(const k in ASSETS.img){imgLeft++;const im=new Image();im.onload=()=>{imgLeft--;};im.src=ASSETS.img[k];IMG[k]=im;}
/* --- giris: klavye, kol, TV kumandasi (Android kopru), dokunmatik --- */
const KEYS={arrowup:'u',w:'u',arrowdown:'d',s:'d',arrowleft:'l',a:'l',arrowright:'r',d:'r',j:'a',z:'a',' ':'a',enter:'a',k:'b',x:'b',shift:'b',l:'y',c:'y',i:'x',v:'x',escape:'st',p:'st',tab:'se',m:'se',q:'q',e:'e'};
const held={},pressed={},rel={};
function kd(k){if(!held[k]){pressed[k]=1;}held[k]=1;}function ku(k){if(held[k])rel[k]=1;held[k]=0;}
addEventListener('keydown',e=>{const k=KEYS[e.key.toLowerCase()];if(k){kd(k);e.preventDefault();audioInit();}});
addEventListener('keyup',e=>{const k=KEYS[e.key.toLowerCase()];if(k){ku(k);e.preventDefault();}});
const P=k=>pressed[k],Hd=k=>held[k],Rl=k=>rel[k];
function eat(){for(const k in pressed)delete pressed[k];for(const k in rel)delete rel[k];}
window.HHpad={kd:k=>{kd(k);document.body.classList.add('gp');audioInit();},ku:ku};
const PADMAP={0:'a',1:'b',2:'x',3:'y',9:'st',8:'se',4:'q',5:'e',12:'u',13:'d',14:'l',15:'r'};let padPrev={},PADON=false;
function padPoll(){const ps=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const p of ps)if(p&&p.connected){gp=p;break;}if(!gp)return;
 if(!PADON){PADON=true;document.body.classList.add('gp');}
 const st={};for(const i in PADMAP){const b=gp.buttons[i];if(b&&(b.pressed||b.value>.5))st[PADMAP[i]]=1;}
 const ax=gp.axes||[];if(ax[0]<-.45)st.l=1;if(ax[0]>.45)st.r=1;if(ax[1]<-.45)st.u=1;if(ax[1]>.45)st.d=1;
 for(const k of ['a','b','x','y','st','se','u','d','l','r']){if(st[k]&&!padPrev[k])kd(k);if(!st[k]&&padPrev[k])ku(k);}padPrev=st;}
/* dokunmatik: sol yarida analog, sagda dort tus */
let TOUCH=null;
(function(){const pad=document.getElementById('tp');if(!pad)return;
 const stick={id:null,x:0,y:0},btn={};
 function upd(e){for(const t of e.changedTouches){const el=document.elementFromPoint(t.clientX,t.clientY);}
 }
 pad.addEventListener('touchstart',e=>{audioInit();document.body.classList.add('touch');for(const t of e.changedTouches){const b=t.target.dataset&&t.target.dataset.k;if(b){btn[t.identifier]=b;kd(b);t.target.classList.add('on');}else if(t.clientX<innerWidth/2){stick.id=t.identifier;stick.x=t.clientX;stick.y=t.clientY;}}e.preventDefault();},{passive:false});
 pad.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===stick.id){const dx=t.clientX-stick.x,dy=t.clientY-stick.y,dz=24;
   for(const [k,c] of [['l',dx<-dz],['r',dx>dz],['u',dy<-dz],['d',dy>dz]]){if(c)kd(k);else ku(k);}TOUCH={x:stick.x,y:stick.y,dx,dy};}}e.preventDefault();},{passive:false});
 const end=e=>{for(const t of e.changedTouches){if(t.identifier===stick.id){stick.id=null;['l','r','u','d'].forEach(ku);TOUCH=null;}if(btn[t.identifier]){ku(btn[t.identifier]);document.querySelectorAll('#tp .on').forEach(n=>n.classList.remove('on'));delete btn[t.identifier];}}e.preventDefault();};
 pad.addEventListener('touchend',end,{passive:false});pad.addEventListener('touchcancel',end,{passive:false});})();
try{if(window.HHAndroid&&HHAndroid.isTV&&HHAndroid.isTV())document.body.classList.add('gp');}catch(e){}
function rumble(ms){try{const ps=navigator.getGamepads?navigator.getGamepads():[];for(const p of ps)if(p&&p.vibrationActuator)p.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:.6,weakMagnitude:.4});if(window.HHAndroid&&HHAndroid.vibrate)HHAndroid.vibrate(ms);}catch(e){}}
/* --- ses: muzik + efektler (Ninja Adventure, CC0) --- */
let AC=null,SB={},AMB={};const MUS={title:null,now:null,past:null,vol:LS.get('eos_mus',0.6)};let SFXV=LS.get('eos_sfx',0.8);
function b64buf(u){const s=atob(u.split(',')[1]);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer;}
function audioInit(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}
 for(const k in MUSIC){const a=new Audio(MUSIC[k]);a.loop=true;a.volume=0;MUS[k]=a;}
 if(AC)for(const k in SFXDATA){AC.decodeAudioData(b64buf(SFXDATA[k]),b=>{SB[k]=b;if(k==='rain'||k==='wind')ambStart(k);},()=>{});}}
function ambStart(k){const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=SB[k];s.loop=true;gn.gain.value=0;s.connect(gn).connect(AC.destination);s.start();AMB[k]=gn;}
let musEra='now';function musTick(dt){const playing=state==='play'||state==='dlg'||state==='craft'||state==='pause'||state==='map';
 const want=(typeof AD!=='undefined'&&AD&&AD.dungeon)?(S&&S.bossOn?'boss':'cave'):(musEra==='now'&&typeof AREA!=='undefined'&&AREA==='valby')?'valby':musEra;
 for(const k in MUSIC){const a=MUS[k];if(!a)continue;let tgt=0;if(state==='title'||state==='end')tgt=k==='title'?MUS.vol*.6:0;else if(playing&&k===want)tgt=MUS.vol*(state==='pause'?.25:.55);
  a.volume=Math.max(0,Math.min(1,a.volume+(tgt-a.volume)*Math.min(1,dt*1.5)));if(tgt>0&&a.paused)a.play().catch(()=>{});if(tgt===0&&a.volume<.01&&!a.paused)a.pause();}
 if(AC&&S){const w=S.wx[ERA];for(const k in AMB){const tg=playing&&((k==='rain'&&w==='rain')||(k==='wind'&&w==='fog'))?.35*SFXV:0;AMB[k].gain.value+=(tg-AMB[k].gain.value)*Math.min(1,dt);}}}
function play(k,v,rate){if(!AC||!SFXV||!SB[k])return false;const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=SB[k];s.playbackRate.value=rate||1;gn.gain.value=(v||1)*SFXV;s.connect(gn).connect(AC.destination);s.start();return true;}
function tone(f,d,type,v,slide){if(!AC||!SFXV)return;const o=AC.createOscillator(),gn=AC.createGain(),t=AC.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);gn.gain.setValueAtTime((v||.08)*SFXV,t);gn.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(gn).connect(AC.destination);o.start(t);o.stop(t+d);}
function noise(d,v,hp){if(!AC||!SFXV)return;const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=AC.createBufferSource(),gn=AC.createGain(),fl=AC.createBiquadFilter();fl.type='highpass';fl.frequency.value=hp||800;s.buffer=b;gn.gain.value=(v||.15)*SFXV;s.connect(fl).connect(gn).connect(AC.destination);s.start();}
const SFX={swing:()=>play('swing',.5,.9+Math.random()*.2),hit:()=>play('hit',.8),hurt:()=>play('hurt',.9),sel:()=>play('sel',.5),ok:()=>play('ok',.6),no:()=>play('no',.6),
 shift:()=>play('shift',.9),item:()=>play('item',.7),step:()=>noise(.03,.025,4000),splash:()=>play('splash',.6),bow:()=>play('bow',.6),chop:()=>play('chop',.6,.9+Math.random()*.2),
 glide:()=>play('glide',.5),txt:()=>tone(1100,.015,'square',.015),coin:()=>play('coin',.5),heal:()=>play('heal',.6),jump:()=>play('jump',.5),door:()=>play('door',.8)};
