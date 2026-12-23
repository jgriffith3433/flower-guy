'use strict';
/* Flower Guy: starts everything, listens to thumbs, keys and game pads, and runs the clock. */

/* ================= going to a scene ================= */
function go(i,cur){
  if(!['play','win','results','pause'].includes(mode))L=null;UI.close();UI.reset();Dir.hush();Snd.track(null,0,.7);Snd.place({});acts=[];mode='card';if(!cur&&save.cur?.i==i)save.cur=null;
  const jobs=[()=>{for(let k=0;k<PLACE.length;k++)if(k!=i)dropScene(k)},...(cache.get('bg'+i+'painted')?[]:sceneJobs(i)),()=>loadScene(i,cur)];
  Dir.ready(i);Snd.music(i==4?'morning':SCENES[i].track);card={i,age:0,done:0,n:0,jobs,take:cur?.takes||(lvs(i).done||lvs(i).takes?lvs(i).takes+2:1)};if(!cur)card.fresh=card.take;
}
function stepCard(dt){
  const c=card;if(c.out!=null){if(t-c.out>.5)card=null;return}
  c.age+=dt;if(c.age<.4)return;const till=performance.now()+12;while(c.n<c.jobs.length&&performance.now()<till)c.jobs[c.n++]();c.done+=(c.n/c.jobs.length-c.done)*.3;
  if(c.n>=c.jobs.length&&c.age>1.9){Snd.fx.slate();c.out=t;c.done=1;mode='play';Snd.music(...L.zones.map(z=>ELSE[z.k].track),...({4:['studio','boss'],5:['chase'],6:['bloom']}[c.i]||[]));if(c.fresh)Run.takes=1;letGo();React.saidIdle=0;if(!Snd.name)Snd.track(SCENES[c.i].track,.12,.1);Snd.place(SCENES[c.i].amb);if(!save.cur)saveMark(1)}
}

/* ================= listening ================= */
/* keys, thumbs and game pads each keep their own list; a control is on if any of them says so */
const kb={},pad={},gp={};let stickX=0,padX=0;
function sync(){for(const k in keys){const on=kb[k]||pad[k]||gp[k]?1:0;if(keys[k]!=on)press(k,on)}axis=stickX||padX}
function letGo(){for(const o of[kb,pad,gp])for(const k in o)o[k]=0;stickX=padX=0;stick=null;fingers.clear();for(const k in keys)keys[k]=0;axis=0;jbuf=0;Wheel.close();paint()}
const MAP={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',' ':'jump',z:'jump',k:'jump',ArrowUp:'up',w:'up',x:'up',l:'up',ArrowDown:'down',s:'down',c:'down'};
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;wakeUp(e);const k=e.key.length==1?e.key.toLowerCase():e.key;
  if(k=='Escape'||k=='p'){if(mode=='play'){e.preventDefault();UI.pause()}else if(mode=='pause'){e.preventDefault();UI.resume()}return}
  if(mode=='prologue'&&(k==' '||k=='Enter')){e.preventDefault();if(!e.repeat)poke(innerWidth/2,innerHeight*.66);return}
  if(mode=='book'){if(k==' '||k=='Enter'||k=='ArrowRight'){e.preventDefault();if(!e.repeat)Book.tap()}else if(k=='Escape')Book.end();return}
  if(UI.shown&&/^Arrow/.test(k)){const b=[...$('pop').querySelectorAll('button:not([disabled]),input')],i=b.indexOf(document.activeElement);if(document.activeElement?.type=='range'&&/Left|Right/.test(k))return;e.preventDefault();b[(i+(/Right|Down/.test(k)?1:-1)+b.length)%b.length]?.focus();return}
  if(mode=='win'&&Portal.on&&Portal.w>1.7&&(k==' '||k=='Enter')&&!e.repeat){e.preventDefault();UI.results();return}
  if(mode!='play')return;
  /* E, or Shift, holds the wheel open. The arrows point at a petal, and letting go dances it. The number keys are a short cut */
  if((k=='e'||k=='Shift')&&!e.repeat){e.preventDefault();document.body.classList.remove('touch');if(Wheel.on){Wheel.release();if(Wheel.on)Wheel.close()}else Wheel.open('keys');return}
  if(Wheel.on){e.preventDefault();const m=MAP[k];if(m=='jump'||k=='Enter'){if(Wheel.sel)Wheel.release()}else if(m&&/^Arrow|^[wasd]$/.test(k)){wk[m]=1;Wheel.lean((wk.right||0)-(wk.left||0),(wk.down||0)-(wk.up||0),.5)}return}
  if(/^[1-7]$/.test(k)&&!e.repeat){dance(HUES[k-1]);return}
  const m=MAP[k];if(m){e.preventDefault();document.body.classList.remove('touch');if(!e.repeat){kb[m]=1;sync()}}
});
const wk={};
addEventListener('keyup',e=>{const q=e.key.length==1?e.key.toLowerCase():e.key;if((q=='e'||q=='Shift')&&Wheel.on){for(const k in wk)wk[k]=0;Wheel.release();return}if(wk[MAP[q]])wk[MAP[q]]=0;const m=MAP[e.key.length==1?e.key.toLowerCase():e.key];if(m&&kb[m]){kb[m]=0;sync()}});

/* ---------- thumbs ----------
   One side of the screen is an analog stick that appears wherever the thumb lands and follows it.
   Push it up to stretch. The whole of the other side is a button: near Stretch it stretches,
   anywhere else it jumps, so there is nothing to miss. */
let stick=null;const fingers=new Map(),taps=new Map();
const REACH=46,DEAD=7;
const upper=()=>innerHeight*(innerHeight>innerWidth?.36:.15);              // above this line, touching is only pointing
const stickSide=x=>save.set.swap?x>innerWidth*.54:x<innerWidth*.46;
let spots=null;function measure(){const f=id=>{const r=$(id).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,r:r.width/2}};spots=touchy()?{j:f('aj'),s:f('as'),d:f('ad')}:null}
addEventListener('resize',()=>{spots=null;measureSoon()});const measureSoon=()=>setTimeout(()=>{spots=null;paint()},120);
function steer(e){
  const s=stick;let dx=e.clientX-s.x,dy=e.clientY-s.y;
  /* the base trails along behind the thumb, so turning round is instant */
  if(Math.abs(dx)>REACH)s.x=e.clientX-Math.sign(dx)*REACH;if(dy>REACH*.9)s.y=e.clientY-REACH*.9;if(dy<-REACH*1.5)s.y=e.clientY+REACH*1.5;
  dx=e.clientX-s.x;dy=e.clientY-s.y;s.dx=dx;s.dy=dy;const m=Math.max(0,Math.abs(dx)-DEAD)/(REACH-DEAD);stickX=m?Math.sign(dx)*Math.min(1,m**.75):0;
  pad.up1=pad.up1?dy<-17:dy<-29&&-dy>Math.abs(dx)*.55;
  pad.down1=pad.down1?dy>16:dy>28&&dy>Math.abs(dx)*1.15;                    // straight down, on purpose
}
function aim(e,f){
  if(!spots?.j?.r)measure();const S=spots,dj=Math.hypot(e.clientX-S.j.x,e.clientY-S.j.y),ds=Math.hypot(e.clientX-S.s.x,e.clientY-S.s.y);
  if(f.k=='dance'){Wheel.lean(mx(e.clientX)-mx(f.x),e.clientY-f.y);return}
  if(!f.k){const dd=S.d?.r?Math.hypot(e.clientX-S.d.x,e.clientY-S.d.y):1e9;f.x=e.clientX;if(dd<S.d?.r*1.12&&dd<dj&&dd<ds){f.k='dance';f.y=e.clientY;Wheel.open(e.pointerId,e.clientX,e.clientY);return}
    f.k=ds<S.s.r*1.42&&ds<dj?'up':'jump';f.y=e.clientY;f[f.k]=1;return}
  /* sliding up from Jump stretches as well; sliding from Stretch onto Jump jumps as well */
  if(f.k=='jump'){f.up=e.clientY<f.y-42||ds<S.s.r*1.1;f.down=e.clientY>f.y+40}else if(dj<S.j.r)f.jump=1;
}
function thumbs(){pad.jump=0;let up=pad.up1,down=pad.down1;for(const f of fingers.values()){if(f.jump)pad.jump=1;if(f.up)up=1;if(f.down)down=1}pad.up=up?1:0;pad.down=down?1:0;sync();paint()}
function paint(){
  const e=$('stick');if(!touchy())return;const x=stick?stick.x:save.set.swap?innerWidth-92:92,y=stick?stick.y:innerHeight-(innerHeight>innerWidth?98:86);e.classList.toggle('on',!!stick);e.style.left=x+'px';e.style.top=y+'px';
  e.firstChild.style.transform=stick?'translate('+cl(stick.dx||0,-REACH,REACH)+'px,'+cl(stick.dy||0,-REACH,REACH*.9)+'px)':'';$('aj').classList.toggle('on',!!pad.jump);$('as').classList.toggle('on',!!pad.up);
}
const mx=x=>flipped()?innerWidth-x:x;                                       // where a touch lands in the mirrored picture
const point=e=>{pointer.x=mx(e.clientX)/innerWidth;pointer.y=e.clientY/innerHeight;pointer.at=t};
addEventListener('pointerdown',e=>{
  if(e.pointerType!='mouse'&&!touchy()){document.body.classList.add('touch');measureSoon()}
  wakeUp(e);point(e);if(e.target.closest?.('button,input,#load,.contract')||e.target.closest?.('#pop')&&e.target.id!='pop')return;e.preventDefault();taps.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),far:0,free:e.pointerType=='mouse'||e.clientY<upper()});if(e.pointerType=='mouse'||e.clientY<upper())pointer.look=t;
  if(L?.hold&&mode=='play'){STORY[6].pressed();return}
  if(Wheel.on&&mode=='play'&&(Wheel.stay||e.pointerType=='mouse')){Wheel.touch(e.clientX,e.clientY);return}
  if(mode=='win'&&Portal.on&&Portal.w>1.7){UI.results();return}
  if(mode!='play'||e.pointerType=='mouse')return;if(cine){hurry();return}
  if(e.clientY<upper())return;
  if(stickSide(e.clientX)){if(!stick){stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};steer(e)}}
  else{const f={};fingers.set(e.pointerId,f);aim(e,f);if(f.jump)navigator.vibrate?.(8)}
  thumbs();
},{passive:false});
addEventListener('pointermove',e=>{
  point(e);const p=taps.get(e.pointerId);if(e.pointerType=='mouse'||p?.free)pointer.look=t;if(p)p.far=Math.max(p.far,Math.hypot(e.clientX-p.x,e.clientY-p.y));
  if(Run?.i==1&&L?.lens&&(e.pointerType!='mouse'||e.buttons&1))STORY[1].wipe(mx(e.clientX),e.clientY);
  if(stick?.id==e.pointerId){steer(e);thumbs()}else if(fingers.has(e.pointerId)){aim(e,fingers.get(e.pointerId));thumbs()}
});
const lift=e=>{
  const p=taps.get(e.pointerId);taps.delete(e.pointerId);if(fingers.get(e.pointerId)?.k=='dance'){fingers.delete(e.pointerId);if(e.type=='pointercancel')Wheel.close();else Wheel.release();thumbs();return}if(stick?.id==e.pointerId){stick=null;stickX=0;pad.up1=pad.down1=0;thumbs()}if(fingers.delete(e.pointerId))thumbs();
  if(p&&e.type=='pointerup'&&p.far<14&&performance.now()-p.t<420)poke(mx(e.clientX),e.clientY,p.free);
};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
for(const x of['contextmenu','dblclick','gesturestart'])addEventListener(x,e=>e.preventDefault());
addEventListener('touchmove',e=>{if(!e.target.closest?.('.scroll,.pots,.done,.tabs,.contract,#pop.credits,input'))e.preventDefault()},{passive:false});

/* touching things that aren't buttons */
function poke(x,y,free){
  if(mode=='prologue'){tapSeed();return}
  if(mode=='book'){Book.tap();return}
  if(mode=='shed'){const s=Shed.spot;if(s&&Math.hypot(x-s[0],y-s[1])<s[2]+14){Shed.tap=t;Snd.fx.shut();React.from('notforsale',0,{gap:.2,p:2})}return}
  if(mode=='title'){const f=faceLook.at;if(f&&Math.hypot(x-innerWidth*f[0],y-innerHeight*f[1])<innerHeight*f[2]){faceLook.poke=t;Snd.fx.heart(Math.random()*8|0);React.on('poke')}return}
  if(mode!='play'||!P)return;
  if(spotAt&&Math.hypot(x-spotAt.x,y-spotAt.y)<spotAt.r&&L.found==null){L.found=t;Run.spot=1;bank();friend('director');Snd.fx.shut();const w=[(x/Z)+cam.x,(y/Z)+sceneV.top+cam.y];say(w[0],w[1]-60,Run.i==5?'!':'Found the Director!',LEM,1.8);ev('spot');return}
  const wx=x/Z+cam.x,wy=y/Z+sceneV.top+cam.y;if(Math.hypot(wx-P.x,wy-(P.y-80-P.n))<58){P.happy=1;P.sq=.25;puff(P.x,P.y-100,PINK,5,150,1);Snd.fx.heart(4);ev('poke');return}
  for(const n of L.npcs)if(n.k=='gary'&&Math.hypot(wx-n.x,wy-n.y+20)<60){friend('gary');ev('pokegary');say(n.x,n.y-60,'...');return}
  /* a flower will open for a finger too */
  let near_=null,far=44;for(const f of L.decor){const d=Math.hypot(wx-f.x,wy-f.y+FL[f.k].h*f.s*.8);if(d<far){far=d;near_=f}}
  if(near_){near_.push=(wx<near_.x?1:-1)*14;if(near_.on)Snd.fx.heart(3);else{openFlower(near_);ev('fingerbloom')}return}
  /* and the sky turns out to be an instrument: higher up is higher */
  if(free){Snd.fx.heart(Math.round(cl(1-y/innerHeight,0,1)*10));puff(wx,wy,pick([PINK,GOLD,LEM]),5,150,1);ev('sky')}
}

/* he notices a few things about the machine as well */
let others=0;
try{const ch=new BroadcastChannel('flower-guy');ch.onmessage=e=>{if(e.data=='hello'){ch.postMessage('me too');others=1}else others=1};setTimeout(()=>ch.postMessage('hello'),1500)}catch{}
let power=null;navigator.getBattery?.().then(b=>power=b).catch(()=>{});
addEventListener('offline',()=>React.from('offline',0,{gap:0,p:2}));
let sizes=[];addEventListener('resize',()=>{if(touchy()||mode!='play')return;sizes.push(t);sizes=sizes.filter(x=>t-x<3);if(sizes.length>9)React.from('squash',0,{gap:.3})});
addEventListener('contextmenu',()=>{if(mode=='play'&&!touchy())React.from('rightclick',0,{gap:.3})});

/* game pads */
function readPad(){
  const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p)return;const b=i=>p.buttons[i]?.pressed?1:0,a=p.axes[0]||0;padX=Math.abs(a)>.2?a:b(15)-b(14);
  gp.jump=b(0)||b(1);gp.down=b(13)||(p.axes[1]||0)>.65?1:0;gp.up=b(2)||b(3)||b(12)||(p.axes[1]||0)<-.6?1:0;const wh=b(4)||b(5);if(wh&&!gp.wh)Wheel.open('pad');if(wh&&Wheel.on){Wheel.lean(p.axes[0]||0,p.axes[1]||0,.45);gp.jump=gp.up=gp.down=0;padX=0}if(!wh&&gp.wh&&Wheel.id=='pad'){Wheel.release();Wheel.close()}gp.wh=wh;const st=b(9);if(st&&!gp.st){if(mode=='play')UI.pause();else if(mode=='pause')UI.resume()}gp.st=st;if(UI.shown&&gp.jump&&!gp.jw)document.activeElement?.click?.();gp.jw=gp.jump;if(mode=='play')sync();
}

/* going away and coming back */
let awayT=0,hidAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hidAt=Date.now();if(mode=='play'){save.stats.away++;UI.pause()}else if(Snd.phone&&['prologue','book','win'].includes(mode))cover();persist(1);Snd.sleep(true)}
  else{Snd.sleep(false);if(mode=='pause'&&hidAt)awayT=(Date.now()-hidAt)/1e3;hidAt=0;last=0;UI.returned()}
});
addEventListener('pageshow',e=>{if(e.persisted)Snd.sleep(false)});
/* On a phone, a story that's being told waits for a touch after somebody comes back. That touch is also what lets the phone make sound again */
let veil=null;
function cover(){if(veil)return;Dir.hold();veil=document.createElement('button');veil.id='veil';veil.innerHTML='<span>Tap to carry on</span>';veil.onclick=()=>{veil?.remove();veil=null;last=0;Dir.carry()};document.body.append(veil)}
addEventListener('pagehide',()=>{if(Run&&mode=='play')UI.saveNow();persist(1)});
let dimAt=0;addEventListener('blur',()=>{letGo();dimAt=performance.now()});addEventListener('focus',()=>{if(Snd.phone&&dimAt&&performance.now()-dimAt>300)Snd.dull();dimAt=0});
let tall=innerHeight>innerWidth;addEventListener('resize',()=>{const n=innerHeight>innerWidth;if(n!=tall&&mode=='play'&&touchy())setTimeout(()=>React.from('rotate',0,{gap:0,p:2}),700);tall=n});
$('pz').onclick=()=>UI.pause();
/* a browser only lets a page make sound after somebody touches it */
let awake=0,spoke=0;
const FIRM=e=>e?.type=='touchend'||e?.type=='click'||e?.type=='keydown'||e?.type=='pointerdown'&&e.pointerType=='mouse';      // what a phone counts as a real touch
function wakeUp(e){if(e&&!FIRM(e))return;Snd.start(null,1);if(!awake){awake=1;for(const k of['music','sfx','vox'])Snd.volume(k,save.set[k])}if(!spoke){spoke=1;Dir.wake()}}
/* phones only count a finished tap, so listen for those too (this also brings the sound back after a phone call) */
for(const x of['touchend','click'])addEventListener(x,wakeUp,{capture:true,passive:true});
/* a thumb that lands on the very edge of the screen should steer, not turn the page back */
addEventListener('touchstart',e=>{if(mode=='play'&&e.cancelable&&!e.target.closest?.('button,input,#pop'))e.preventDefault()},{passive:false});

function tapSeed(){if(seed.n>=4){Dir.skip();return}if(!seed.ask)return;seed.n++;seed.wait=null;seed.tap=t;Snd.fx.heart(seed.n*2);Snd.fx.drip()}

/* ================= the clock ================= */
let last=0,acc=0,slowT=0,ticks=0;
function frame(n){
  requestAnimationFrame(frame);
  const ms=last?Math.min(250,n-last):16;last=n;const dt=Math.min(.1,ms/1000);
  /* on a slow phone, trade a little sharpness for smoothness */
  if(mode=='play'&&ms<200){slowT=slowT*.97+ms*.03;if(slowT>23&&sharp>1){sharp-=.25;slowT=14}}
  Wheel.tick();
  if(veil){Snd.tick();draw()}else if(!window.manual){
    readPad();
    if((mode=='play'||mode=='win')&&!card?.jobs||clapper||(card&&card.out!=null&&mode=='play')){acc=Math.min(.1,acc+dt*slowmo);while(acc>=1/120){step(1/120);acc-=1/120}}
    else{t+=dt;if(mode!='pause'&&mode!='card')stepActs(dt)}
    if(card)stepCard(dt);Dir.step(dt);React.step(dt);Snd.tick();
    /* the music grows with the garden */
    if(mode=='play'&&!lock&&!cine&&!L.fin&&!L.er&&(ticks++%30==0)&&!(L.boss?.on==1))Snd.grow(cl(.1+.3*P.x/L.w+.4*Run.blooms/Math.max(1,L.decor.length),0,.72));
    if(!(card&&card.out==null&&card.age>.34&&card.jobs))draw();else{base();g.textAlign='center';drawCard(g,sceneV,card)}
    UI.hud();if(mode=='play'&&!cine&&ticks%30==1)noteTick();
  }
}

/* ================= loading ================= */
const lastSeen=save.stats.last||0;
(async function boot(){
  save.stats.visits++;document.body.classList.toggle('swap',!!save.set.swap);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
  titleI=titlePlace();const jobs=[...Snd.jobs(),...sceneJobs(save.intro?titleI:0),()=>{for(const k in FL)bloomSpr(k)},()=>{for(const k of KINDS[0])bloomSpr(k);petalSpr(save.fit,'#fff')}];
  const ff=$('ff'),sheet=new Promise(r=>{if(!ff||ff.ok)r();else{ff.addEventListener('load',r);ff.addEventListener('error',r)}});
  const fonts=Promise.race([sheet.then(()=>Promise.all(['20px "Lilita One"','800 20px Nunito','700 20px "Courier Prime"'].map(f=>document.fonts?.load(f)))).catch(()=>0),new Promise(r=>setTimeout(r,3000))]);
  let t0=performance.now();
  try{for(let i=0;i<jobs.length;i++){jobs[i]();if(performance.now()-t0>14||i==jobs.length-1){LOAD.set(.3+.66*(i+1)/jobs.length,LOADING[Math.min(LOADING.length-1,Math.floor(i/jobs.length*LOADING.length))]);await new Promise(r=>requestAnimationFrame(r));t0=performance.now()}}}
  catch(e){console.error(e);LOAD.fail();return}
  await fonts;LOAD.set(1,'');requestAnimationFrame(frame);
  const l=$('load');LOAD.ok=1;l.classList.add('ready');$('lp').textContent=touchy()?'Tap to begin':'Click to begin';$('lt').textContent=save.intro?'He kept your place.':'Turn the sound on, if you can.';l.setAttribute('aria-label','Begin');l.focus({preventScroll:true});
  const begin=()=>{if(l.gone)return;l.gone=1;wakeUp();Snd.fx.power();l.classList.add('gone');setTimeout(()=>l.remove(),600);let re=0;try{re=+sessionStorage.getItem('again');sessionStorage.removeItem('again')}catch{}
    if(re>0&&re<8)go(re-1,save.cur?.i==re-1?save.cur:undefined);else if(save.intro){UI.title();setTimeout(UI.returned,1200)}else prologue()};l.onclick=begin;l.onkeydown=e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();begin()}};
  if('serviceWorker'in navigator&&/github\.io|localhost|127\.0\.0\.1/.test(location.host))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
