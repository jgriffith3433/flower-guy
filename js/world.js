'use strict';
/* Flower Guy: how the world behaves. Movement, enemies, platforms, collecting, checkpoints. */

let t=0,mode='load';                 // the clock, and what is on the screen
let L=null,P=null,Run=null,St={};    // the scene, the player, this attempt, and what has happened in the story
const cam={x:0,y:0,base:0,look:0};
const keys={left:0,right:0,jump:0,up:0,down:0};
let axis=0,jbuf=0;                   // the analog stick (-1 to 1), and a jump pressed just before landing
let lock=0,cine=0,stop=0;            // controls off, widescreen bars on, a tiny freeze on impact
let bits=[],pops=[],shake=0,flash=0;
const START=3,G=2200,RUN=285,JUMP=830,FLING=1000,NECK=125;
let SIM=0;                           // set by the automated play tests while they think ahead
const ev=(name,data)=>{if(!SIM&&typeof React!='undefined')React.on(name,data)};
/* the mirror cut: the picture is shown the other way round, so his right is your left */
const flipped=()=>!!(save.set.mirror&&save.done&&L&&L.i!=7);
const dirNow=()=>lock?0:(axis||(keys.right?1:0)-(keys.left?1:0))*(flipped()?-1:1);
const jumpHeld=()=>!lock&&keys.jump,upHeld=()=>!lock&&keys.up,downHeld=()=>!lock&&keys.down;
function press(k,on){
  if(on&&!keys[k]){
    if(L?.hold)STORY[6].pressed();                       // the one time that pressing nothing is the point
    else if(cine&&k!='left'&&k!='right')hurry();                     // jump hurries a scene along
    else if(k=='jump'&&!lock)jbuf=.14;
    ev('press',k);
  }
  keys[k]=on?1:0;
}

/* ---------- the grid. ty counts down from the top of the base view and can be negative. ---------- */
const cell=(tx,ty)=>L.col[tx]?.[ROWS-1-ty]||0;
const solid=(tx,ty)=>{if(tx<0||tx>=L.x)return 1;const c=cell(tx,ty);return c&&c!=4&&c!=6&&!(c==5&&P?.smashed)&&!(c==8&&P?.hay)};
const setCell=(tx,y,v)=>{(L.col[tx]??=[])[y]=v};
const groundUnder=(x,y)=>{for(let ty=Math.floor(y/T);ty<ROWS+1;ty++)if(cell(Math.floor(x/T),ty))return ty*T;return null};

/* ================= starting a scene ================= */
function newPlayer(x,y){return{x,y,w:34,h:88,vx:0,vy:0,face:1,ground:0,coy:0,n:0,has:Array(12).fill(1),get pet(){return countPetals(this)},set pet(n){setPetals(this,n)},dance:null,fever:0,magnet:0,leap:0,shy:-9,grew:-9,inv:0,sq:0,step:0,glide:0,spin:0,sx:x,sy:y,ouch:0,happy:0,plat:null,fly:0,boost:0,hook:null,hookT:0,swim:0,air:0,still:0,drift:0,lx:0,ly:0,flings:0,fell:0,cut:0,combo:0,boosted:0,hops:3,fallD:0,lid:-1e9,plant:0,planted:0,downWas:0,sun:0,sunT:0,wall:0,wallT:0,wallS:0,force:null,carry:null,puppet:null,fit:save.fit}}
function loadScene(i,cur){
  dropWorld();Aud.clear();L=build(i);
  Run={i,mark:0,hearts:0,since:0,gold:[0,0,0],reel:0,spot:0,blooms:0,time:0,takes:1,cuts:0,hits:0,bops:0,chain:0,chainT:0,chainMax:0,flips:0,far:0,holes:{},said:{}};
  St={};
  if(cur&&cur.i==i){for(const k of['mark','hearts','since','gold','reel','spot','blooms','time','takes','cuts','hits','flips'])if(cur[k]!=null)Run[k]=cur[k];Run.gold=[...Run.gold];St={...cur.st};Run.said={...cur.said};
    /* a place that was saved before the scene was last changed: keep the mark, forget what was picked up on the way */
    if(cur.w!=L.x||cur.n!=L.hearts.length)cur={...cur,h:'',d:'',q:[]};
    [...(cur.h||'')].forEach((c,k)=>{if(c=='1'&&L.hearts[k])L.hearts[k].got=1});[...(cur.d||'')].forEach((c,k)=>{if(c=='1'&&L.decor[k]){L.decor[k].on=1;L.decor[k].b=1}});
    L.golds.forEach((g,k)=>{if(Run.gold[k])g.got=1});if(L.reel&&Run.reel)L.reel.got=1;
    (cur.q||[]).forEach(([x,y])=>{if(!L.col[x])return;L.col[x][y]=2;(L.used[x]??={})[y]=1})}
  Run.net=nets();L.nets=[];L.waves=[];L.loose=[];L.hoops=[];L.frozen=0;L.late=!!cur;L.odd=[];L.ripples=[];L.dream=0;Wheel.close();Portal.leave();Run.time=Run.time||0;Echo.load(i,!!cur);L.flags.forEach((f,k)=>{if(k<Run.mark)f.on=1});
  const m=markAt();P=newPlayer(m[0],m[1]);if(cur&&!cur.said)for(const c of L.cues)if(c.id&&c.x<P.x-T/2)Run.said[c.id]=1;/* dropped in halfway */trail.length=0;acts=[];lock=cine=0;stop=0;bits=[];pops=[];shake=flash=0;axis=0;for(const k in keys)keys[k]=0;
  Four.reset();STORY[i]?.begin?.(!!cur);
  cam.x=0;cam.y=0;cam.base=P.y;camera(9);
  /* what somebody's wings did last time is still up there */
  if(i<7&&i!=5)(save.odd||[]).slice(0,3).forEach((k,n)=>{const o=save.odd;strange(k,sceneV.w*(.3+n*.34));save.odd=o});for(const o of L.odd)o.t0=-9;
}
function dropWorld(){if(L)L=null}
const markAt=()=>{const f=L.flags[Run.mark-1];return f?[f.x,f.y]:L.start};
/* remember exactly where we are, so closing the page loses nothing */
function saveMark(quiet){
  if(Run.i==AUD)return;                                 // an audition is over quickly, and leaves everything else alone
  const q=[];for(const x in L.used)for(const y in L.used[x])q.push([+x,+y]);
  save.cur={i:Run.i,w:L.x,n:L.hearts.length,mark:Run.mark,hearts:Run.hearts,since:Run.since,gold:Run.gold,reel:Run.reel,spot:Run.spot,blooms:Run.blooms,time:Math.round(Run.time),takes:Run.takes,cuts:Run.cuts,hits:Run.hits,flips:Run.flips,st:{...St},said:{...Run.said},h:L.hearts.map(h=>h.got?1:0).join(''),d:L.decor.map(f=>f.on?1:0).join(''),q};
  persist();if(!quiet&&typeof UI!='undefined')UI.saved();
}

/* ================= small effects ================= */
function puff(x,y,c,n,sp=220,kind=0){if(SIM)return;n=Math.ceil(n*(L?.quietBits?.35:.55));for(let i=0;i<n;i++){const a=R(0,TAU),s=R(.3,1)*sp;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,l:R(.35,.8),c,r:R(5,10),a,k:kind,g:520})}if(bits.length>240)bits.splice(0,bits.length-240)}
const say=(x,y,s,c='#fff',l=1)=>{if(!SIM)pops.push({x,y,s,c,l})};
function gain(n,x,y){
  if(SIM)return;
  Run.hearts+=n;Run.since+=n;save.stats.hearts+=n;P.happy=.35;
  save.purse+=n;if(Run.since>=regrow()&&P.pet<maxPet()){Run.since=0;const h=growPetal();if(h)say(P.x,P.y-140,'Petal back!',TINT[h][1]);ev('regrow')}else if(P.pet>=maxPet())Run.since=0
}
const jolt=(n,s=.05)=>{if(SIM)return;if(save.set.shake)shake=Math.max(shake,n);stop=Math.max(stop,s)};

/* ================= being hurt, falling, and take two ================= */
function hurt(by,x){
  if(P.inv>0||mode!='play'||lock||P.fever>0||P.dance)return;
  if(SIM){P.bad=(P.bad||0)+1;P.inv=.8;P.vy=-480;P.vx=-P.face*270;P.ouch=.6;P.hook=null;return}
  if(Run.i==AUD){STORY[AUD].bump(x??P.x+P.face);return}
  Run.hits++;save.stats.hits++;P.inv=1.5;P.ouch=.6;P.hook=null;P.fly=0;P.vy=-480;P.vx=(x!=null?(P.x<x?-1:1):-P.face)*270;P.boost=0;P.plat=null;
  if(!save.set.perennial)P.pet--;
  jolt(.25,.07);puff(P.x,P.y-80,PINK,12);Snd.fx.hurt();navigator.vibrate?.(45);snapSoon('hit',by);
  if(P.pet<=0)cut(by);else ev('hurt',by);
}
/* fell off the bottom of the world */
function fell(){
  if(SIM){P.dead=1;return}
  if(P.fell||mode!='play')return;
  if((has('net')||Run.spare)&&Run.net>0&&!lock){caught();return}
  P.fell=1;save.stats.falls++;
  const k=Math.round(P.sx/T/3),same=Run.holes[k]=(Run.holes[k]||0)+1;
  if(!save.set.perennial)P.pet--;Snd.fx.lose();navigator.vibrate?.(60);
  if(P.pet<=0||L.hard){cut('fall');return}
  ev('fall',Run.holes[k]);slate(()=>{P.x=P.sx;P.y=P.sy;P.vx=P.vy=0;P.n=0;P.inv=1.5;P.fell=0;P.hook=null;P.swim=0;P.glide=0;P.plat=null;P.plant=P.sun=P.sunT=P.leap=P.fly=0;for(const m of L.plats)if(m.k=='ride')m.reset?.();for(const b of L.flies)b.off=0;STORY[Run.i]?.respawn?.();cam.base=P.y;if(same>=3)pity()},1)
}
/* the same hole, three times. Somebody can't watch any more, and draws a floor over it */
function pity(){
  const x0=Math.floor(P.x/T),h=ROWS-Math.round(P.y/T),top=x=>{const c=L.col[x]||[];for(let y=h+2;y>=Math.max(1,h-5);y--)if(c[y-1]&&c[y-1]!=6&&!c[y]&&!c[y+1])return y;return null};
  let a=x0;while(a<L.x&&top(a)!=null)a++;let b=a;while(b<L.x&&top(b)==null)b++;const ring=[L.ring,L.ring2].some(r=>r&&r[1]/T>a&&r[0]/T<b),end=L.leap&&b*T>L.leap[0];
  if(a-x0<9&&b<L.x&&b-a<=40&&!ring&&!end){for(let x=x0;x<a;x++)if(Math.abs(top(x)-h)>3)return standBy();
    act(function*(){yield .7;React.from('bridge',0,{gap:0,p:2});yield .5;const l=L;for(let x=a;x<b;x++){if(L!=l)return;if(!cell(x,ROWS-h))setCell(x,h-1,4);L.help={x:(x+1)*T,y:(ROWS-h)*T+4,t};Snd.fx.scratch();yield .045}yield .3;if(L==l)L.help=null;Snd.fx.spring()});return}
  standBy();
}
/* and where a floor wouldn't help, he stands underneath */
function standBy(){Run.spare=1;Run.net=Math.max(1,Run.net);React.from('spare',0,{gap:0,p:2})}
/* somebody draws a line under him, just in time, and it throws him back to where he last stood */
function caught(){
  Run.net--;const y=P.y-6,far=L.leap&&P.x>L.leap[0],x1=far?L.leap[1]:P.sx,y1=far?L.leap[2]:P.sy,rise=Math.max(3*T,y-y1+2.6*T),v=Math.sqrt(2*G*rise),air=v/G+Math.sqrt(2*2.6*T/G);
  L.nets.push({x:P.x,y,t:0});P.y=y;P.vy=-v;P.ground=0;P.plant=0;P.glide=0;P.boost=1;P.boosted=0;P.carry={x:x1,t:air};P.drift=air;P.inv=Math.max(P.inv,air);P.sq=-.4;P.air=.2;P.hx=P.x;if(far){P.sx=x1;P.sy=y1}
  Snd.fx.scratch();Snd.fx.spring();puff(P.x,y,'#3b4149',8,200);jolt(.12,.05);ev('caught')
}
/* out of petals: the clapperboard comes down and we go again from the last mark */
function cut(by){
  if(SIM){P.dead=1;return}
  if(P.cut)return;P.cut=1;Run.cuts++;Run.takes++;save.stats.takes++;lvs(Run.i).takes++;Snd.fx.lose();snapSoon('cut',by);
  slate(()=>{if(Run.takes>2&&!Run.sewn||Run.takes>4&&Run.sewn<2){Run.sewn=(Run.sewn||0)+1;React.from('sewn',0,{gap:0,p:2})}const m=markAt(),f=newPlayer(m[0],m[1]);f.fit=save.fit;Object.assign(P,f);P.inv=1.5;P.cut=0;Run.since=0;Run.net=nets();
    for(const e of L.foes)resetFoe(e);for(const m of L.plats)m.reset?.();trail.length=0;STORY[Run.i]?.respawn?.(1);Four.home();cam.base=P.y;saveMark(1);ev('take',Run.takes)});
}
/* the clapperboard: closes over the screen, does the work, opens again */
let clapper=null;
function slate(work,quick,words){clapper={t:0,work,quick,words}}
function stepClapper(dt){
  const c=clapper;c.t+=dt;const shut=c.quick?.3:.5,open=c.quick?.62:1.25;
  if(!c.done&&c.t>=shut){c.done=1;if(!c.quick)Snd.fx.slate();c.work();camera(9)}
  if(c.t>=open)clapper=null;
}

/* ================= the player ================= */
function jump(v){P.vy=-v;P.ground=0;P.coy=0;P.plat=null;P.sq=-.3;P.air=0;P.hx=P.x;P.boosted=0;P.plant=0}
/* about to land: then a press of the button is for the next jump, not for Four */
function landing(){
  if(P.vy<=0)return false;const far=P.vy*.11+8;if(cell(Math.floor(P.x/T),Math.floor((P.y+far)/T)))return true;
  return L.plats.some(m=>!m.off&&P.x>m.x-8&&P.x<m.x+m.w+8&&m.y>=P.y-6&&m.y<=P.y+far);
}
function stepPlayer(dt){
  if(P.puppet){P.inv-=dt;P.ouch-=dt;P.happy-=dt;P.puppet(dt);return}                 // somebody else is moving him, for a scene
  P.fever-=dt;P.magnet-=dt;if(P.dance){P.inv-=dt;P.spin+=dt*5;jbuf=0;stepDance(dt);return}
  P.inv-=dt;P.ouch-=dt;P.happy-=dt;P.coy-=dt;P.fly-=dt;P.hookT-=dt;P.wallT-=dt;P.planted-=dt;jbuf-=dt;
  const dz=L.zones.length?zoneAt(P.x):null,dreams=dz?.k=='dream',lo=dreams?.42:1,D=P.fallD=dreams&&inDrop()?1:0;
  const d=dirNow(),held=jumpHeld(),down=downHeld(),blank=L.leap&&!St.leapt&&P.x>L.leap[0]&&P.x<L.leap[1];      // past the end of the page nobody has drawn any air
  if(Math.abs(d)>.15&&!P.hook&&!(P.drift>0))P.face=sgn(d);
  if(P.hook){hanging(dt,d);return}
  /* golden hour: keep running, and he catches the light */
  if(has('sun')){
    const go=Math.abs(d)>.8&&Math.abs(P.vx)>RUN*.72&&sgn(d)==sgn(P.vx)&&!upHeld()&&!P.slick&&!P.plant;
    if(!go)P.sunT=Math.max(0,P.sunT-dt*(P.ground?5:2));else P.sunT=Math.min(1.2,P.sunT+dt*(P.ground?1:.5));
    const k=P.sunT>.85?1:0;if(k&&P.sun<.02)ev('sunrun');P.sun+=(k-P.sun)*Math.min(1,dt*(k?3:8));if(P.sun<.01&&!k)P.sun=0;
  }
  /* a wall is something to hold on to */
  P.wall=0;
  if(has('grip')&&!P.ground&&!P.swim&&!P.plant&&!(P.fly>0)&&!(P.drift>0)&&Math.abs(d)>.3&&P.vy>-240){
    const s1=sgn(d),tx=Math.floor((P.x+s1*(P.w/2+4))/T);
    if(tx>=0&&tx<L.x&&solid(tx,Math.floor((P.y-14)/T))&&solid(tx,Math.floor((P.y-P.h*.6)/T))){if(!(P.wallT>0))ev('wall');P.wall=P.wallS=s1;P.wallT=.13;P.boosted=0;P.vy=Math.min(P.vy,held?26:80)}
  }
  const top=runV()*(upHeld()&&P.ground?.58:1)*(P.swim?.55:1)*(1+.34*P.sun)*(P.fever>0?1.16:1)*(P.fly>0&&!P.ground?1.2:1);
  let wx=0,wy=null;
  for(const w of L.winds)if(P.x>w.x&&P.x<w.x+w.w&&P.y-40>w.y&&P.y-40<w.y+w.h){if(w.vx)wx=w.vx;if(w.vy)wy=w.vy}
  P.drift-=dt;if(P.ouch<.35&&!(P.drift>0)&&!P.plant)P.vx+=(d*top+(P.glide?wx:P.ground?wx*.12:wx*.4)-P.vx)*Math.min(1,dt*(P.ground?(P.slick?(d?3.2:1.5):14):9));
  /* on the way back to solid ground: steer round whatever is in between */
  if(P.carry){const c=P.carry;c.t-=dt;P.vx=cl((c.x-P.x)/Math.max(c.t,.14),-620,620);if(c.t<-.2||P.ground&&P.air==0&&c.t<.2)P.carry=null}
  if(jbuf>0){
    if(P.ground||P.coy>0||P.swim){
      const big=P.planted>0&&!P.swim;                       // straight out of planting himself: up like a frog
      /* in the water, and up against something that he can't hop over: the third time, there's a push from below. She isn't always hungry */
      const lift=P.swim&&d&&(P.dips=(P.dips||0)+1)>2&&solid(Math.floor((P.x+sgn(d)*(P.w/2+14))/T),Math.floor((L.water-T*1.9)/T));
      jbuf=0;if(!SIM)save.stats.jumps++;if(big){Snd.fx.croak();puff(P.x,P.y,GOLD,8,200)}else Snd.fx.jump();puff(P.x,P.y,'#ffffff',4,90);jump(lift?1260:P.swim?760:big?1190:jumpV());P.swim=0;if(big){P.boost=1;P.planted=0}if(lift){P.boost=1;P.dips=0;if(!SIM){L.carol={x:P.x,t:0,who:1};splash(P.x);friend('carol');P.happy=.8}}
      if(L.flips){L.side^=1;Run.flips++;Snd.fx.flip()}L.yes=1;ev('jump');
    }else if(P.wallT>0){
      jbuf=0;if(!SIM)save.stats.jumps++;jump(820);P.boost=1;P.vx=-P.wallS*230;P.drift=.12;P.wallT=0;P.wall=0;Snd.fx.jump();puff(P.x+P.wallS*16,P.y-20,'#8fd05a',6,120);ev('jump');ev('climb');
    }else if(dreams){jbuf=0;if(!D)airhop();
    }else if(has('boost')&&!blank&&!P.boosted&&!(P.fly>0)&&!P.plant&&P.air>.05&&!landing()){
      jbuf=0;P.boosted=1;P.vy=-pushV();P.boost=0;P.glide=0;P.sq=-.25;P.sx=P.sx;Snd.fx.boost();puff(P.x,P.y+8,GOLD,10,170);if(Four.b&&!SIM)Four.b.lift=.42;L.yes=1;ev('boost');
    }
  }
  /* plant himself: a small breath in, then straight down */
  if(down&&!P.downWas&&has('plant')&&!P.ground&&!P.swim&&!P.plant&&!(P.fly>0)){P.plant=.001;P.vy=-150;P.vx*=.25;P.boost=0;Snd.fx.dive()}
  P.downWas=down;if(P.plant){P.plant+=dt;P.vx*=Math.pow(.02,dt)}
  if(!held&&P.vy<-300&&!P.boost)P.vy+=4200*dt*lo;
  /* wings: hold to climb, let go to drift down. Every beat of them changes something */
  if(P.fly>0&&held&&!P.boost){P.vy+=((P.y<P.lid-T?270:P.y<P.lid?157:!SIM&&P.y<cam.y+2.4*T?0:-330)-P.vy)*Math.min(1,dt*7)-G*dt;P.ground=0;if((P.beatT=(P.beatT||0)-dt)<=0){P.beatT=.46;flap()}}else P.beatT=0;
  if(P.fly>0&&L.sky&&P.x>L.sky[0]&&P.x<L.sky[1])P.fly=Math.max(P.fly,1.7);
  P.glide=held&&!blank&&!P.plant&&!P.wall&&P.vy>(wy!=null?wy-30:-60)&&!P.ground&&!P.swim&&P.y<ROWS*T+20;
  if(P.glide&&wy!=null){P.vy+=(wy-P.vy)*Math.min(1,dt*5)-900*dt}
  const vyD=P.vy;if(P.swim){P.vy+=((L.water+34-P.y)*9-P.vy*3.2)*dt*3.2}
  else if(P.plant>.13)P.vy=1400;
  else P.vy=Math.min(P.vy+(P.glide?900:P.plant?600:P.fly>0?1100:G)*dt*lo,P.fly>0&&!P.plant?(P.glide?fallV():190):P.glide?fallV():dreams?520:900);
  /* in a dream there's no bottom to hit. Something soft throws him back */
  if(D){P.vy=vyD+((held?250:440)-vyD)*Math.min(1,dt*2.6);P.glide=0}
  if(dreams)dreamWalls(dz,D);
  if(P.vy>0)P.boost=0;if(P.glide)save.stats.float+=dt;
  P.flap=held;if(P.ground&&Math.abs(P.vx)<14&&!P.plant)P.spin+=(Math.round(P.spin/TAU)*TAU-P.spin)*Math.min(1,dt*5);else P.spin+=dt*(P.plant?34:P.glide?16:P.ground?Math.abs(P.vx)/200:1.5);
  const vy0=P.vy;move(dt);if(P.ground&&P.plant)planted();if(P.leap&&P.vy>0&&!P.ground)P.leap=2;if(P.ground&&P.leap){const big=P.leap>1;P.leap=0;if(big&&!SIM){planted();P.planted=0}}
  if(P.ground){
    P.carry=null;if(P.air>.9)ev('landed',{air:P.air,dist:Math.abs(P.x-(P.hx??P.x))/T});
    P.coy=.1;P.step+=Math.abs(P.vx)*dt/22;P.air=0;P.flings=0;P.boosted=0;
    if(P.slick&&Math.abs(P.vx)>120&&Math.random()<dt*14)puff(P.x,P.y,'#ffffff',1,60);
  }else P.air+=dt;
  if(Math.abs(P.vx)<12&&P.ground&&!held&&!upHeld()&&!lock)P.still+=dt;else P.still=0;
  P.sq+=(0-P.sq)*Math.min(1,dt*11);
  stretch(dt);water(dt,vy0);
  /* off the bottom of the world. If somebody is going to catch him, they do it while he can still be seen */
  if(dreams)return;
  if(P.y>ROWS*T+150||(P.y>P.sy+10*T&&P.vy>600&&groundUnder(P.x,P.y)==null&&!L.water)
    ||!SIM&&!lock&&Run.net>0&&(has('net')||Run.spare)&&!L.water&&P.vy>200&&P.y>P.sy+T*2.4&&P.y>cam.y+sceneV.top+sceneV.h-46&&groundUnder(P.x,P.y)==null)fell();
}
/* he has planted himself: everything near him opens, and anything that was in the way isn't */
function planted(){
  P.plant=0;P.planted=.32;P.vy=0;P.vx=0;P.sq=.5;if(SIM)return;
  jolt(.18,.05);Snd.fx.slam();navigator.vibrate?.(30);puff(P.x-16,P.y,'#e9dcc0',7,240);puff(P.x+16,P.y,'#e9dcc0',7,240);L.waves.push({x:P.x,y:P.y,t:0});let n=0;
  for(const f of L.decor){const dx=Math.abs(f.x-P.x);if(!f.on&&dx<T*6.6&&Math.abs(f.y-P.y)<T*2.6){openFlower(f);f.b=-dx/520;n++}}
  for(const f of L.foes)if(!f.dead&&!f.shell&&Math.abs(f.x-P.x)<T*2.5&&Math.abs(f.y-P.y+18)<T*1.3&&(f.kind=='beetle'||f.kind=='snail'||f.kind=='mole'&&f.up>.3))kill(f);
  if(n>2){const h=Math.ceil(n/3);gain(h,P.x,P.y-90);say(P.x,P.y-150,'+'+h,PINK)}ev('planted',n);
}
/* planks that are already cracked don't survive that */
function smash(tx,ty){
  const y=ROWS-1-ty;if(L.col[tx]?.[y]!=5)return;L.col[tx][y]=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])smash(tx+a,ty+b);            // the whole floor goes at once
  const X=(tx+.5)*T,Y=(ty+.5)*T;for(let i=0;i<9;i++)bits.push({x:X+R(-18,18),y:Y+R(-14,14),vx:R(-230,230),vy:R(-420,-60),l:R(.5,.9),c:pick(['#b98a58','#8a6238','#6b4a2c']),r:R(8,15),a:R(0,6),k:0,g:1500});Snd.fx.crack();jolt(.12,.02);
}
/* hay gives way to somebody who is a sunset */
function burst(tx,ty){
  const y=ROWS-1-ty;if(L.col[tx]?.[y]!=8)return;L.col[tx][y]=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])burst(tx+a,ty+b);
  const X=(tx+.5)*T,Y=(ty+.5)*T;for(let i=0;i<10;i++)bits.push({x:X+R(-20,20),y:Y+R(-18,18),vx:R(-120,320)*P.face,vy:R(-420,-40),l:R(.6,1.1),c:pick(['#f0cf6c','#d9a93f','#ffe9a0']),r:R(5,11),a:R(0,6),k:0,g:760});Snd.fx.comb();Snd.fx.dive();jolt(.14,.03);
}
/* the long neck: reaches up, collects, knocks on things, and bites bells */
function stretch(dt){
  const N=neckMax();let max=N,hit=null;const top=P.y-P.h;
  for(const cx of[P.x-18,P.x+18]){const tx=Math.floor(cx/T);for(let ty=Math.floor((top-1)/T);ty>=Math.floor((top-N)/T);ty--)if(solid(tx,ty)){const m=top-(ty+1)*T;if(m<max){max=Math.max(0,m);hit=[tx,ty]}break}}
  const want=upHeld()?N:0;P.n+=cl(want-P.n,-900*dt,760*dt);
  if(P.n>=max){P.n=max;if(upHeld()&&hit){bonk(...hit);bonk(Math.floor(P.x/T),hit[1])}}
  if(upHeld()&&P.n>6&&P.hookT<0){const hy=top-P.n+4;for(const h of L.hooks)if(Math.abs(h.x-P.x)<38&&h.y>hy-26&&h.y<top+20){P.hook=h;h.z=1;P.plant=0;P.boosted=0;P.vx*=.4;P.hookT=0;P.boost=0;P.glide=0;P.swim=0;P.plat=null;P.ground=0;save.stats.bites++;Snd.fx.bite();puff(h.x,h.y,'#fff3a8',6,160);jolt(0,.03);ev('bite');break}}
}
/* teeth in a bell: the neck pulls the rest of him up, then lets go */
function hanging(dt,d){
  const h=P.hook;P.hookT+=dt;P.x+=(h.x-P.x)*Math.min(1,dt*12);P.vy=-820;P.spin+=dt*6;
  P.y+=P.vy*dt;const ceil=solid(Math.floor(P.x/T),Math.floor((P.y-P.h)/T));
  P.n=Math.max(0,P.y-P.h-h.y);
  if(P.n<=2||!upHeld()||ceil||P.hookT>.6){
    P.hook=null;P.hookT=.35;P.n=Math.min(P.n,30);if(ceil){P.y=(Math.floor((P.y-P.h)/T)+1)*T+P.h;P.vy=60}
    else{P.vy=-FLING*(P.n<=30?1:.72);P.boost=1;P.vx=d*RUN;P.sq=-.35;P.flings++;Snd.fx.fling();puff(h.x,h.y,PINK,8,220);P.hx=P.x;P.air=.2;ev('fling',P.flings)}
  }
}
function water(dt,vy){
  if(!L.water)return;if(P.ground)P.dips=0;
  if(!P.swim&&P.y>L.water+20&&!P.ground&&P.vy>=0){if(L.mirror){splash(P.x);if(!STORY[Run.i].portal?.())fell();return}P.swim=1;P.swimT=0;P.vy*=.25;P.fly=0;P.plant=0;P.boosted=0;splash(P.x);ev('swim')}
  if(P.swim){P.swimT+=dt;if(P.ground){P.swim=0}else if(P.swimT>1.9){/* Carol */
    P.swim=0;P.inv=0;const c={x:P.x,t:0,who:1};L.carol=c;splash(P.x);jump(1120);P.boost=1;P.vx=0;P.ouch=.5;P.inv=1.2;P.vx=cl((P.sx-P.x)*.9,-420,420);
    if(!save.set.perennial)P.pet--;Snd.fx.hurt();jolt(.2);snapSoon('hit','carol');if(P.pet<=0)cut('carol');ev('carol')}}
}
const splash=(x,v=1)=>{if(SIM)return;if(v>.3)Snd.fx.splash(v);else Snd.fx.drip();for(let i=0;i<(v>.3?16:6);i++)bits.push({x:x+R(-18,18),y:L.water,vx:R(-150,150),vy:R(-420,-120),l:R(.4,.8),c:L.mirror?'#cfdcff':'#d8f0ee',r:R(4,9),a:0,k:2,g:1100});L.rings?.push({x,t:0})};
/* knock on a block with his head */
function bonk(tx,ty){
  if(SIM||cell(tx,ty)!=3)return;const y=ROWS-1-ty;L.col[tx][y]=2;(L.used[tx]??={})[y]=1;
  const X=(tx+.5)*T,Y=ty*T;gain(5,X,Y);say(X,Y-10,'+5',PINK);puff(X,Y,RED,9,300,1);Snd.fx.comb();jolt(.1);
}
function move(dt){
  const hw=P.w/2;P.x=Math.max(hw,P.x+P.vx*dt);
  const y1=Math.floor((P.y-P.h+2)/T),y2=Math.floor((P.y-3)/T),s=P.vx>=0?1:-1;
  for(const d of[s,-s]){const tx=Math.floor((P.x+d*hw)/T);for(let y=y1;y<=y2;y++)if(P.sun>.5&&cell(tx,y)==8){if(SIM)P.hay=1;else burst(tx,y)}else if(solid(tx,y)){P.x=d>0?tx*T-hw-.01:(tx+1)*T+hw+.01;if(d==s)P.vx=0;break}}
  const oy=P.y,was=P.ground,ovy=P.vy,op=P.plat;P.y+=P.vy*dt;P.ground=0;P.plat=null;
  const a=Math.floor((P.x-hw+3)/T),b=Math.floor((P.x+hw-3)/T);
  if(P.vy>=0){
    const ty=Math.floor(P.y/T);
    if(P.plant)for(let x=a;x<=b;x++)if(cell(x,ty)==5){if(SIM)P.smashed=1;else smash(x,ty)}
    for(let x=a;x<=b;x++){const c=cell(x,ty);if(c&&!(c==5&&P.plant)&&oy<=ty*T+((c==4||c==6)?1:14)){P.y=ty*T;P.vy=0;P.ground=1;P.slick=L.slick.some(([p,q])=>x>=p&&x<q);if(c==6)L.shown[x]=t}}
    if(!P.ground)for(const m of L.plats){if(m.off)continue;if(P.x>m.x-8&&P.x<m.x+m.w+8&&(oy<=m.y+7||op==m)&&P.y>=m.y-(op==m?9:0)){P.y=m.y;P.vy=0;P.ground=1;P.plat=m;P.slick=0;if(op!=m)m.land?.(m)}}
    if(P.ground&&!was&&ovy>200){P.sq=.3;puff(P.x,P.y,'#ffffff',3,80);Snd.fx.land()}
    if(P.ground&&!P.plat){const x=Math.floor(P.x/T);if([-1,0,1].every(i=>solid(x+i,ty)&&!solid(x+i,ty-1))&&!L.thorns.some(h=>Math.abs(h.x+T/2-P.x)<T*1.8)&&!L.nosafe?.(x)){P.sx=(x+.5)*T;P.sy=P.y}}
    /* flying over firm ground counts as well: that is where he'd be put back */
    if(!SIM&&!P.ground&&!P.swim&&!L.mirror&&Math.abs(P.x-P.sx)>T*6){const x=Math.floor(P.x/T),g=groundUnder(P.x,P.y-4),q=g/T;if(g!=null&&g-P.y<T*17&&!(L.water&&g>L.water)&&[-1,0,1].every(i=>solid(x+i,q)&&groundUnder((x+i+.5)*T,P.y-4)==g)&&!L.thorns.some(h=>Math.abs(h.x+T/2-P.x)<T*1.8)&&!L.nosafe?.(x)){P.sx=(x+.5)*T;P.sy=g}}
  }else{
    const ty=Math.floor((P.y-P.h)/T);
    for(let x=a;x<=b;x++)if(solid(x,ty)){bonk(x,ty);P.y=(ty+1)*T+P.h;P.vy=40;break}
  }
}

/* ================= things to stand on that move ================= */
function stepPlats(dt){
  for(const m of L.plats){
    const ox=m.x,oy=m.y,on=P.plat==m;
    if(m.k=='leaf'){const k=(1-Math.cos(t*1.25+m.ph))/2*m.d;m.x=m.x0+(m.vert?0:k);m.y=m.y0-(m.vert?k:0)}
    else if(m.k=='cloud'||m.k=='daisy'){m.z=Math.max(0,m.z-dt*2.2);m.y=m.y0+Math.sin(t*1.1+m.ph)*7+m.z*12}
    else if(m.k=='pad'){m.z=cl(m.z+(on?44:-52)*dt,0,62);m.y=m.y0+m.z+Math.sin(t*2+m.ph)*2;m.off=m.z>48;if(on&&m.z<3)L.rings?.push({x:m.x+m.w/2,t:0})}
    else if(m.k=='crumb'){if(on&&!m.f)m.f=.001;if(m.f){m.f+=dt;if(m.f>.62){m.v+=1100*dt;m.y+=m.v*dt;if(m.y>m.y0+14*T)m.off=1}if(m.f>3.4){m.f=0;m.v=0;m.y=m.y0;m.off=0;m.back=t}}}
    else if(m.k=='ride'){
      if(on&&!m.go){m.go=1;Snd.fx.ride();ev('ride',m.who)}
      if(m.go==1){m.u+=m.v*dt/m.len;if(m.u>=1){m.u=1;m.go=2;m.wait=0}}
      else if(m.go==2){m.wait+=dt;if(!on&&m.wait>1.6)m.go=3}
      else if(m.go==3){m.u-=m.v*1.6*dt/m.len;if(m.u<=0){m.u=0;m.go=0}}
      const p=m.at(m.u);m.x=p[0];m.y=p[1]}
    else if(m.k=='flip')m.off=L.side!=m.grp;
    m.step?.(m,dt,on);m.dx=m.x-ox;m.dy=m.y-oy;if(Math.abs(m.dx)>T*3||Math.abs(m.dy)>T*3)m.dx=m.dy=0;if(on&&!m.off){P.x+=m.dx;P.y+=m.dy}
  }
}

/* ================= enemies ================= */
function resetFoe(f){Object.assign(f,f.home);f.home={...f.home};delete f.dead;delete f.shell;delete f.calm;delete f.play;delete f.doom;delete f.fall;delete f.wait;delete f.down;delete f.shake;f.st=0;f.stT=0}
function kill(f,quiet){
  if(f.dead)return;f.dead=1;Run.bops++;save.stats.bops++;puff(f.x,f.y,'#fff3a8',7);puff(f.x,f.y,PINK,7);
  join(f);if(!quiet)spill(f.x,f.y-8,3);Snd.fx.stomp(Math.min(5,P.combo||0));jolt(.06,.05);ev('bop',f.kind);
}
function stepFoe(f,dt){
  switch(f.kind){
   case'wasp':
    if(!f.dive){f.y=f.y0+f.amp*Math.sin(t*1.9+f.ph);return}
    f.stT=(f.stT||0)+dt;
    if(!f.st){f.x+=(f.x0-f.x)*Math.min(1,dt*2);f.y+=(f.y0+f.amp*Math.sin(t*1.9+f.ph)-f.y)*Math.min(1,dt*3);if(f.stT>1.1&&Math.hypot(P.x-f.x,P.y-50-f.y)<290&&mode=='play'){f.st=1;f.stT=0;f.ax=P.x;f.ay=P.y-46}}
    else if(f.st==1){f.x+=Math.sin(t*70)*1.6;f.tilt=.4;if(f.stT>.45){f.st=2;f.stT=0;const d=Math.hypot(f.ax-f.x,f.ay-f.y)||1;f.vx=(f.ax-f.x)/d*430;f.vy=(f.ay-f.y)/d*430}}
    else{f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.stT>.75){f.st=0;f.stT=0;f.vx=0;f.tilt=0}}return;
   case'spider':f.y=f.y0+f.amp*Math.sin(t*1.7+f.ph);return;
   case'mole':{const c=(t+f.ph)%3.5;f.w=c<.7?Math.abs(Math.sin(t*22)):0;f.up=c<.7?0:c<.9?(c-.7)/.2:c<2.3?1:c<2.5?1-(c-2.3)/.2:0;if(c>=.7&&c<.72)puff(f.x,f.y+14,'#7a5c5c',5,150);return}
   /* under the water, up in the air, and under again. One small sound on the way out and one splash on the way back in */
   case'pike':{const c=((t+f.ph)%3.1)-1.5,u=c/1.35,by=Math.abs(f.x-P.x);f.bub=c>-.55&&c<0;
    if(u<0||u>=1){if(f.out&&by<500)splash(f.x,1-by/620);f.out=0;f.in=1;f.open=0;f.y=L.water+90;if(u<0&&c>-.03)f.sp=0}
    else{if(!f.out&&by<500)splash(f.x,.25);f.out=1;f.in=0;f.y=L.water+60-Math.sin(u*Math.PI)*f.amp;f.rot=-Math.PI/2+u*Math.PI;f.open=u<.55?1:0}return}
   case'bag':
    if(!f.down){f.y=f.y0;if(!f.shake&&Math.abs(P.x-f.x)<62&&P.y>f.y0&&mode=='play'){f.shake=.001;Snd.fx.tick()}if(f.shake){f.shake+=dt;if(f.shake>.42){f.down=1;f.vy=0}}}
    else if(f.down==1){f.vy+=2300*dt;f.y+=f.vy*dt;const g=groundUnder(f.x,f.y);if(g!=null&&f.y+21>=g){f.y=g-21;f.down=2;f.stT=0;Snd.fx.land();jolt(.1,0);puff(f.x,g,'#d8c8a8',8,140)}if(f.y>ROWS*T+200)f.down=2,f.stT=0}
    else{f.stT+=dt;if(f.stT>2.6){f.y+=(f.y0-f.y)*Math.min(1,dt*3);if(Math.abs(f.y-f.y0)<4){f.down=0;f.shake=0}}}return;
  }
  /* walkers: beetles and snails */
  if(f.shell){
    /* he tucks himself in, and plays the only record he's got */
    f.play-=dt;if(f.play<=0){f.shell=0;f.calm=1;f.vx=-28}return}
  f.x+=f.vx*dt;const s=sgn(f.vx),tx=Math.floor((f.x+s*20)/T),ty=Math.floor(f.y/T);if(solid(tx,ty)||!cell(tx,ty+1))f.vx*=-1;
}
function touchFoe(f){
  const dx=Math.abs(f.x-P.x),top=P.y-P.h;if(dx>70||L.frozen>0)return;
  /* the fever is catching */
  if(P.fever>0&&!f.dead&&dx<44&&f.y+20>top-P.n&&f.y-20<P.y+6&&f.kind!='bag'&&!(f.kind=='pike'&&f.in)&&!(f.kind=='mole'&&f.up<.6)){kill(f);if(!SIM)bits.push({x:f.x,y:f.y,vx:sgn(f.x-P.x||1)*R(220,420),vy:R(-560,-380),l:1.1,c:'#ff9b3d',r:15,a:0,k:0,g:1300});return}
  /* nobody stands in the way of a sunset */
  if(P.sun>.6&&(f.kind=='beetle'||f.kind=='snail')&&!f.dead&&dx<48&&f.y+20>top&&f.y-20<P.y+6){kill(f);if(!SIM){bits.push({x:f.x,y:f.y,vx:sgn(P.vx)*R(260,420),vy:R(-560,-380),l:1.1,c:'#2f7f8a',r:15,a:0,k:0,g:1300});ev('bowled')}return}
  if(P.plant&&dx<44&&f.y>P.y-70&&f.y<P.y+40&&f.kind!='bag'){kill(f);return}
  if(f.shell){if(P.vy>60&&dx<40&&P.y>f.y-22&&P.y<f.y+16){jump(jumpHeld()?jumpV():600);P.boost=0;f.hits=(f.hits||0)+1;f.play=Math.max(f.play,1.6);if(!SIM){if(f.hits<4)spill(f.x,f.y-12,3);Snd.fx.record?.(f.hits)}}return}
  if(f.calm)return;
  if(f.kind=='mole'&&f.up<.6)return;if(f.kind=='pike'&&(f.in||f.y>L.water+20))return;if(f.kind=='bag'&&f.down!=1)return;
  const r=f.kind=='pike'?30:f.kind=='mole'?22:17,ht=top-P.n;
  if(P.n>25&&dx<42&&Math.abs(f.y-(ht+18))<34&&f.kind!='bag'){kill(f);return}
  if(dx<r+17&&f.y+r-2>top&&f.y-r<P.y){
    if(P.vy>60&&P.y<f.y+12&&f.kind!='bag'){
      if(f.kind=='snail'){f.shell=1;f.vx=0;f.play=4.2;f.hits=0;if(!SIM){spill(f.x,f.y-10,3);Snd.fx.record?.(0);if(L.mob!=null)L.mob++}ev('bop','snail')}
      else if(f.kind=='pike'){Snd.fx.stomp();spill(f.x,f.y-20,3);ev('bop','pike');f.ph+=1.4}
      else kill(f);
      P.combo=(P.combo||0)+1;jump(jumpHeld()?jumpV():560);P.inv=Math.max(P.inv,.15)}
    else hurt(f.kind,f.x);
  }
}

/* ================= collecting and meeting ================= */
function take(h){
  /* one after another, without a pause, and each of them is worth more */
  h.got=1;Run.chain=Run.chainT>0?Run.chain+1:1;Run.chainT=1.1;Run.chainMax=Math.max(Run.chainMax,Run.chain);const x=chainX();gain(x,h.x,h.y);puff(h.x,h.y,RED,4,170,1);L.hoops.push({x:h.x,y:h.y,c:x>2?GOLD:x>1?PINK:'#fff',r:x>1?46:34,t:.45});Snd.fx.heart(Run.chain-1);
  if(Run.chain==10||Run.chain==25){say(P.x,P.y-P.h-P.n-40,'Hearts x'+x+'!',GOLD,1.3);Snd.fx.power()}if(Run.chain==15)ev('pitch');if(Run.chain==12)ev('chain');
}
const chainX=()=>Run.chain>=25?3:Run.chain>=10?2:1;
function pickups(dt){
  Run.chainT-=dt;if(Run.chainT<0)Run.chain=0;if(P.ground)P.combo=0;
  const ht=P.y-P.h-P.n,reach=(o,r)=>Math.hypot(o.x-P.x,o.y-cl(o.y,ht+10,P.y-8))<r;
  const far=P.magnet>0?T*13:260,pl=P.magnet>0?T*13:pull();
  for(const h of L.hearts){if(h.got||Math.abs(h.x-P.x)>far)continue;const cy=cl(h.y,ht+10,P.y-8),d=Math.hypot(h.x-P.x,h.y-cy);if(d<pl){const v=P.magnet>0?Math.min(1,(3-P.magnet)*.7+.2)*9:8;h.x+=(P.x-h.x)*dt*v;h.y+=(cy-h.y)*dt*v}if(d<36)take(h)}
  for(const b of L.bubs)if(!b.got&&reach({x:b.x,y:b.y+Math.sin(t*1.8+b.ph)*6},50))popBubble(b);
  L.golds.forEach((h,k)=>{if(!h.got&&reach(h,46)){h.got=1;Run.gold[k]=1;gain(10,h.x,h.y);say(h.x,h.y-26,'Golden heart!',GOLD,1.4);puff(h.x,h.y,GOLD,18,320,1);Snd.fx.gold();jolt(.08);bank();ev('gold')}});
  const r=L.reel;if(r&&!r.got&&reach(r,48)){r.got=1;Run.reel=1;say(r.x,r.y-30,'Deleted scene!',LEM,1.6);puff(r.x,r.y,LEM,16,300);Snd.fx.reel();bank();ev('reel')}
  const c=L.card;if(c&&!c.got&&reach(c,50)){c.got=1;const v=lvs(Run.i),had=v.card;v.card=1;puff(c.x,c.y,'#fffdf4',12,260);puff(c.x,c.y,RED,12,300,1);Snd.fx.paper();Snd.fx.gold();gain(had?5:30,c.x,c.y);persist(1);if(!had)delivered(Run.i)}
  for(const r of L.rooms){const inn=P.x>r.x*T-10&&P.x<(r.x+r.n)*T+10&&P.y>(ROWS-r.y-r.m)*T-10&&P.y<(ROWS-r.y)*T+10;if(inn&&!r.open){r.open=1;Snd.fx.glow()}if(r.open&&r.cover>0)r.cover=Math.max(0,r.cover-dt*3.4)}
  for(const b of L.ladies)if(!b.got&&Math.abs(b.x-P.x)<38&&reach(b,46)){b.got=t;friend('dot');const g=growPetal();if(g)say(b.x,b.y-44,'Petal back!',TINT[g][1]);else{spill(b.x,b.y-20,6);Snd.fx.comb()}}
  for(const b of L.flies){b.off-=dt;if(b.off<=0&&reach(b,46)){b.off=5;P.fly=7;P.lid=L.sky&&P.x>L.sky[0]-T*6&&P.x<L.sky[1]?(ROWS-23)*T:b.y-T*12;friend('flutter');say(b.x,b.y-34,'Hold jump to fly!','#ffd6f4',1.5);puff(b.x,b.y,'#ffd6f4',18);Snd.fx.fairy();ev('butterfly')}}
  /* flowers open as you pass */
  for(const f of L.decor){const d=f.x-P.x;if(Math.abs(d)>150){f.push*=.9;if(f.on&&f.b<1)f.b=Math.min(1,f.b+dt*2.6);continue}
    if(!f.on&&Math.abs(d)<95&&Math.abs(f.y-P.y)<T*4&&mode=='play')openFlower(f)
    const w=Math.abs(d)<34&&Math.abs(f.y-P.y)<20?Math.sign(P.vx)*9:0;f.push+=(w-f.push)*Math.min(1,dt*8);if(f.on&&f.b<1)f.b=Math.min(1,f.b+dt*2.6)}
  for(const h of L.thorns)if(P.x+12>h.x+6&&P.x-12<h.x+T-6&&P.y>h.y-20&&P.y-P.h<h.y)hurt('thorn',h.x+T/2);
  for(const s of L.springs){s.z+=(0-s.z)*Math.min(1,dt*9);if(Math.abs(s.x-P.x)<38&&P.vy>=0&&P.y>s.y-30&&P.y<=s.y+5&&(P.vy>60||P.ground)){jump(s.v);P.boost=1;s.z=1;s.k=='frog'?Snd.fx.croak():s.k=='tramp'?Snd.fx.spring():Snd.fx.drum(s.n=((s.n||0)+1)%6);puff(s.x,s.y-20,s.k=='glow'?'#8affd8':'#ffffff',6,160);ev('spring',s.k)}}
  L.flags.forEach((f,k)=>{if(!f.on&&P.x>f.x-12&&P.x<f.x+120&&Math.abs(P.y-f.y)<T*9){f.on=1;Run.mark=Math.max(Run.mark,k+1);Run.net=nets();say(f.x,f.y-136,'Marked!',LEM,1.3);puff(f.x,f.y-100,PINK,12,240,1);Snd.fx.save();saveMark()}});
  for(const h of L.hooks)h.z=Math.max(0,h.z-dt*2);
  const zz=L.zones.length&&zoneAt(P.x)?1:0;for(const c of L.cues)if(!c.done&&(c.z||0)==zz&&(c.left?P.x<c.x:P.x>c.x)&&(c.lo==null||P.y<c.lo)&&(c.hi==null||P.y>c.hi)&&(!c.on||c.on())){c.done=1;if(c.id&&Run.said[c.id])continue;if(c.id&&!c.again)Run.said[c.id]=1;typeof c.f=='function'?c.f():typeof Dir!='undefined'&&Dir.line(c.id,{must:c.must,x:c.x,on:c.on,cue:1})}
  if(L.goal&&P.x>L.goal-T*.6&&!L.goalShut&&Math.abs(P.y-L.goalY)<T*4.6)wrapScene();
}
/* a bubble pops: somebody's petal, or a shower of hearts */
function popBubble(b){
  b.got=t;Snd.fx.pop();L.hoops.push({x:b.x,y:b.y,c:'#fff',r:78,t:.2});for(let i=0;i<10;i++){const a=i/10*TAU;bits.push({x:b.x+Math.cos(a)*24,y:b.y+Math.sin(a)*24,vx:Math.cos(a)*190,vy:Math.sin(a)*190,l:R(.25,.5),c:'#dff2ff',r:R(3,6),a:0,k:2,g:300})}
  save.stats.bubbles=(save.stats.bubbles||0)+1;if(b.k=='petal'){const h=growPetal(b.h);if(h){say(b.x,b.y-40,'Petal!',TINT[h][1],1.2);shed(h,3,120);return}}spill(b.x,b.y,b.k=='hearts'?12:7)
}
function openFlower(f){f.on=1;Run.blooms++;save.stats.blooms++;save.flowers[f.k]??=Date.now();puff(f.x,f.y-FL[f.k].h*f.s,FL[f.k].lamp?'#ffd36b':'#fff3a8',3,70);Snd.fx.bloom();ev('bloom')}
const friend=k=>{if(!save.friends[k]){save.friends[k]=Date.now();persist();ev('friend',k)}};
/* collectibles count the moment they are picked up, even if the scene is never finished */
function bank(){const v=lvs(Run.i);Run.gold.forEach((g,k)=>{if(g)v.gold[k]=1});if(Run.reel)v.reel=1;if(Run.spot)v.spot=1;persist()}
function wrapScene(){
  if(mode!='play')return;mode='win';lock=1;winT=0;const v=lvs(Run.i),bl=L.decor.length?Run.blooms/L.decor.length:1;
  Run.newBest=Run.hearts>v.best;v.best=Math.max(v.best,Run.hearts);v.bloom=Math.max(v.bloom,Math.min(1,bl));if(!v.done||Run.time<v.time||!Echo.old&&Echo.rec){v.time=v.done?Math.min(v.time,Math.round(Run.time)):Math.round(Run.time);Echo.keep()}if(!Run.cuts&&!Run.pit)v.clean=1;v.done=1;if(flipped()){v.mirror=1;award('mirror')}bank();
  save.open=Math.max(save.open,Math.min(7,Run.i+2));save.cur=null;persist(1);Snd.fx.win();if(L.goal)Portal.enter();STORY[Run.i]?.end?.();ev('win',{bloom:bl});if(typeof UI!='undefined')UI.finish();
}
let winT=0;

/* ================= Four ================= */
const Four={
  b:null,
  reset(){const has=Run.i>0?save.friends.four:St.four;this.b=has&&!L.noFour?{x:P.x-60,y:P.y-110,on:1,f:1,rest:0,go:null}:null},
  home(){if(this.b){this.b.x=P.x-60;this.b.y=P.y-120;this.b.go=null}},
  wake(x,y){this.b={x,y,on:1,f:1,rest:3,go:null}},
  step(dt){
    const b=this.b;if(!b)return;b.rest-=dt;let tx=P.x-P.face*40,ty=P.y-P.h-P.n-34+Math.sin(t*3)*12,sp=330;b.zzz=0;b.cold=0;b.shut=0;
    if(b.ride){/* tucked into his petals */b.x+=(P.x-P.face*6-b.x)*Math.min(1,dt*14);b.y+=(P.y-P.h-P.n-44-b.y)*Math.min(1,dt*14);b.on=0;b.cold=1;b.f=P.face;return}
    b.on=1;b.cold=b.chill;
    if(b.lift>0){/* she gets underneath and shoves */b.lift-=dt;b.x+=(P.x-b.x)*Math.min(1,dt*30);b.y+=(P.y+13-b.y)*Math.min(1,dt*30);b.f=P.face;b.shove=1;return}b.shove=0;
    if(b.post){tx=b.post[0];ty=b.post[1]+Math.sin(t*3)*8;sp=260}
    else{
      if(b.go&&(b.go.dead||b.go.got||Math.hypot(b.go.x-P.x,b.go.y-P.y)>560))b.go=null;
      if(!b.go&&b.rest<=0&&mode=='play'){
        /* sees off one wasp, then needs a sit down */
        for(const f of L.foes)if(!f.dead&&f.kind=='wasp'&&Math.hypot(f.x-P.x,f.y-P.y+50)<190){b.go=f;break}
        if(!b.go)for(const h of[...L.golds,L.reel])if(h&&!h.got&&Math.hypot(h.x-P.x,h.y-P.y+50)<430){b.go=h;b.hint=1;break}}
      if(b.go){tx=b.go.x+(b.go.kind?0:Math.cos(t*4)*34);ty=b.go.y+(b.go.kind?0:Math.sin(t*4)*20-6);sp=b.go.kind?520:300;
        if(b.go.kind){if(Math.hypot(tx-b.x,ty-b.y)<26){kill(b.go,1);say(b.x,b.y-24,'Bzz!',GOLD);b.go=null;b.rest=15-3*up('bee');ev('fourwasp')}}
        else if(Math.hypot(b.go.x-b.x,b.go.y-b.y)<60){ev('points');if((b.hint+=dt)>7){b.go=null;b.rest=9}}}
      else if(b.rest>4){/* on his petals, getting her breath back */tx=P.x-P.face*12;ty=P.y-P.h-P.n-40;sp=420;b.shut=1;b.zzz=b.rest<13}
    }
    const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1,m=Math.min(d,Math.max(sp,d*2.4)*dt);b.x+=dx/d*m;b.y+=dy/d*m;b.f=Math.abs(dx)>14?sgn(dx):P.face;b.lx=cl(dx/60,-.6,.6);
  }
};
/* ================= the player's own best take, played back beside them ================= */
const Echo={
  RATE:8,rec:null,old:null,
  key:i=>'flower-guy-take-'+i,
  load(i,late){this.rec=late||i==AUD?null:[];this.old=null;if(save.set.echo===0||i>5)return;try{const o=JSON.parse(localStorage.getItem(this.key(i))||'null');if(o&&o.w==L.x){const a=o.s.split(' ').map(s=>s.split(',').map(Number));let x=0,y=0;this.old={take:o.take,p:a.map(([dx,dy,f])=>[x+=dx,y+=dy,f])}}}catch{}},
  step(){
    if(this.rec&&this.rec.length<4000&&Run.time*this.RATE>=this.rec.length)this.rec.push([Math.round(P.x),Math.round(P.y),(P.face>0?1:0)|(P.ground?2:0)|(P.glide?4:0)|Math.min(15,Math.round(P.n/9))<<3]);
    const o=this.old;if(!o)return;const k=Run.time*this.RATE,i=Math.floor(k),a=o.p[i],b=o.p[i+1];if(!a||!b){o.at=null;return}
    const far=Math.hypot(b[0]-a[0],b[1]-a[1])>140,u=far?0:k-i,x=lerp(a[0],b[0],u);o.at={x,y:lerp(a[1],b[1],u),vx:far?0:(b[0]-a[0])*this.RATE,vy:far?0:(b[1]-a[1])*this.RATE,face:a[2]&1?1:-1,ground:a[2]&2?1:0,glide:a[2]&4?1:0,n:(a[2]>>3)*9,step:x/22};
  },
  keep(){if(!this.rec||this.rec.length<20)return;let x=0,y=0;const s=this.rec.map(([a,b,f])=>{const r=(a-x)+','+(b-y)+','+f;x=a;y=b;return r}).join(' ');try{localStorage.setItem(this.key(Run.i),JSON.stringify({w:L.x,take:Run.takes,s}))}catch{}}
};
/* people who walk behind him: they follow exactly where he has been */
const trail=[];
function stepTrail(){trail.push([P.x,P.y,P.face,P.ground,P.vx]);if(trail.length>260)trail.shift();
  for(const n of L.npcs)if(n.follow){const p=trail[Math.max(0,trail.length-1-n.follow)];if(!p)continue;const gx=p[0]-(P.ground&&Math.abs(P.vx)<20?0:0);n.x+=(gx-n.x)*.3;n.y+=(p[1]-n.y)*.4;n.f=p[2];n.hop=p[3]&&Math.abs(p[4])>30?Math.abs(Math.sin(t*9+n.follow))*9:(n.hop||0)*.8}}

/* ================= one tick ================= */
function step(dt){
  t+=dt;flash=Math.max(0,flash-dt*2.4);
  for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.g*dt;b.l-=dt}for(const p of pops){p.y-=50*dt;p.l-=dt}
  if(bits.length)bits=bits.filter(b=>b.l>0);if(pops.length)pops=pops.filter(p=>p.l>0);
  shake=Math.max(0,shake-dt);if(stop>0){stop-=dt;return}
  if(clapper){stepClapper(dt);if(clapper&&!clapper.done)return}
  if(mode=='play'||mode=='win'||mode=='scene'){
    if(mode=='play')Run.time+=dt;else winT+=dt;
    if(L.nets.length){for(const n of L.nets)n.t+=dt;L.nets=L.nets.filter(n=>n.keep||n.t<(n.slow?2:1.5))}if(L.waves.length){for(const w of L.waves)w.t+=dt;L.waves=L.waves.filter(w=>w.t<.7)}
    if(L.rings){for(const r of L.rings)r.t+=dt;L.rings=L.rings.filter(r=>r.t<1.6)}
    if(L.carol){L.carol.t+=dt;if(L.carol.t>1.3)L.carol=null}
    if(L.frozen>0)hold(dt);else stepPlats(dt);stepPlayer(dt);stepLoose(dt);stepJig(dt);stepFlutter(dt);if(L.seeds.length)stepToys(dt);if(L.zones.length)zoneMusic();if(P.fell||P.cut){camera(dt);return}
    if(mode=='play')Echo.step();stepTrail(dt);Run.far=Math.max(Run.far,P.x/T);
    for(const f of L.foes){if(f.dead||(Math.abs(f.x-P.x)>1500&&!f.shell))continue;if(f.doom!=null&&(f.doom-=dt)<=0){delete f.doom;kill(f);continue}if(!(L.frozen>0))stepFoe(f,dt);if(mode=='play'&&!lock)touchFoe(f)}
    if(mode=='play')pickups(dt);
    Four.step(dt);STORY[Run.i]?.step?.(dt);for(const n of L.npcs)n.step?.(n,dt);
    if(mode=='win'&&Portal.on)Portal.step(dt);if(mode=='win'&&!L.calmEnd){P.happy=1;if(P.ground&&!calm&&!Portal.on){jump(430)}if(winT<1&&Math.random()<.3)puff(P.x+R(-120,120),P.y-R(80,240),pick([RED,PINK,GOLD]),2,160,1)}
  }
  stepActs(dt);camera(dt);
}
function camera(dt){
  const v=sceneV,k=Math.min(1,dt*(L?.camK||6));if(!P)return;
  cam.look+=((P.face*v.w*.1+cl(P.vx/285,-1,1)*v.w*.05)*(v.w<640?1.4:1)-cam.look)*Math.min(1,dt*2.4);
  const fx=L.cam?.x??P.x+cam.look-v.w*.44;const[lo,hi]=L.zones.length?spanAt(P.x):[0,L.w];cam.x+=(cl(fx,lo,Math.max(lo,hi-v.w))-cam.x)*k;
  /* up and down: follow the ground he stands on, not every little jump */
  if(P.ground||P.hook||P.swim||P.fly>0)cam.base+=(P.y-cam.base)*Math.min(1,dt*(P.hook||P.fly>0?6:4));
  const see=v.h+v.top;/* how far below the base line we can see */
  if(P.y<cam.base-3.2*T-P.n*.4)cam.base+=(P.y+3.2*T+P.n*.4-cam.base)*Math.min(1,dt*7);if(P.y>cam.base+.9*T)cam.base+=(P.y-.9*T-cam.base)*Math.min(1,dt*12);
  const want=Math.max(L.camMin??-1e9,Math.min(L.camMax??0,cam.base-(L.camAt??9.4)*T)),face=P.y-P.h-34-v.top-(v.h>v.w?150:14);
  cam.y+=((L.cam?.y??Math.min(want,face-P.n))-cam.y)*Math.min(1,dt*(L.camK||8));if(!L.cam&&cam.y>face)cam.y=face;          // never lose his face off the top
}
