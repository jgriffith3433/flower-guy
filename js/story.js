'use strict';
/* Flower Guy: what happens in each scene. The words are in script.js, the pictures in draw.js. */

const npc=id=>L.npcs.find(n=>n.id==id),prop=id=>L.props.find(p=>p.id==id);
const hush=()=>Dir.quiet();                                            // wait until the Director has finished
/* Somebody says their lines in a speech bubble, one after another. They wait until the storyteller has finished, and every line stays
   up long enough to be read without rushing. The first tap writes out the rest of a line, and the next one turns to the next line */
const TYPED=s=>s.length/34,READ=s=>1.8+s.length*.075;let nudge=0;
function*speak(n,lines){
  for(let k=0;k<150&&!hush();k++)yield .1;
  for(const[i,s]of lines.entries()){
    n.say=s;n.sayT=t;n.talk=1;n.more=cine;const end=t+READ(s);let full=t+TYPED(s),k=nudge;
    while(t<end){yield .05;if(t>full)n.talk=0;if(nudge!=k){k=nudge;if(t<full){n.sayT=t-TYPED(s);full=t}else if(cine&&t>full+.45)break}}
    n.talk=0;if(i<lines.length-1)yield .05}
  n.say=null;n.more=0}
/* is one of them speaking at the moment? */
const chatting=()=>!!L&&(L.npcs.some(n=>n.say&&n.more)||L.props.some(n=>n.say&&n.more)||!!(L.boss?.say&&L.boss.more));
let filmT=-9;const film=on=>{if(on&&!cine)filmT=t;cine=on?1:0;lock=on?1:0;if(on){P.vx=0;axis=0}};      // widescreen bars, hands off
/* a tap during a scene hurries it along. Not in the first second: that's a thumb that was still busy jumping */
function hurry(){if(typeof UI!='undefined'&&UI.giftOpen){UI.giftDone();return}if(t-filmT<1&&t>=filmT)return;nudge++;Dir.skip();for(const a of acts)if(typeof a.w=='number')a.w=Math.min(a.w,.05)}
/* somebody gives him something: it drifts over, he lights up, and a card says what it does */
function*gift(k,x,y){
  film(1);P.vx=0;L.zoom=1.35;const g=L.gift={k,x0:x,y0:y,u:0};Snd.fx.power();yield .35;
  for(let u=0;u<1;u+=1/52){g.u=smooth(u);yield 1/60}
  g.u=1;Snd.fx.gold();flash=.6;P.happy=1.4;P.sq=.35;puff(P.x,P.y-70,GOLD,26,400);puff(P.x,P.y-70,PINK,16,300,1);const had=save.can[k];save.can[k]??=Date.now();if(!had)(save.ring??=[])[ownPetals()-1]=GIVES[k];P.has.fill(1);shed(GIVES[k],10,260);Run.net=nets();persist();yield .55;L.gift=null;
  if(!had){UI.gift(k);yield ()=>!UI.giftOpen}
  L.zoom=1;film(0);
}
/* a postcard. He waits until his feet are on the ground, and then they read it together */
function delivered(i){act(function*(){
  yield ()=>P&&P.ground&&!clapper&&!P.fell&&!lock&&!cine&&mode=='play';film(1);P.happy=1;yield .35;const n=cardTotal();UI.postcard(i);yield ()=>!UI.giftOpen;yield .2;friend('iris');Dir.hush();Dir.say(CARDSAY[n-1],{p:2,must:1,extra:1});yield hush;film(0);if(n==7)award('post');saveMark(1)})}
const wander=(o,x,dt,v=90)=>{const d=x-o.x;if(Math.abs(d)<3)return true;o.x+=sgn(d)*Math.min(Math.abs(d),v*dt);o.f=sgn(d);return false};

const STORY=[
/* ================= 1. the bee who overslept ================= */
{
 begin(cur){
  const bed=prop('bed');if(!St.four)L.sleeper={x:bed.x+4,y:bed.y-142};
  if(St.hive)L.swarm=2;
  if(!cur)act(function*(){yield 1;Dir.line('start');yield hush;yield .5;if(P.x<L.start[0]+T*2&&save.aud!=2)Dir.line('move')});
 },
 step(dt){
  const s=L.sleeper;if(s&&Math.abs(P.x-s.x)<58&&P.y>s.y){L.sleeper=null;St.four=1;Four.wake(s.x,s.y);friend('four');puff(s.x,s.y,GOLD,14,240,1);Snd.fx.power();say(s.x,s.y-30,'!',GOLD);Dir.line('four')}
 },
 hive(){
  if(St.hive)return;St.hive=1;const h=prop('hive');
  if(!Four.b){St.four=1;L.sleeper=null;Four.wake(P.x-260,P.y-220);friend('four')}
  act(function*(){
   film(1);Dir.line('hive');L.swarm=1;if(Four.b)Four.b.post=[h.x-60,h.y-150];yield hush;yield .7;
   if(Four.b)Four.b.post=[h.x-150,h.y-120];Dir.line('hive2');yield hush;yield .6;
   if(Four.b){Four.b.post=null;puff(Four.b.x,Four.b.y,RED,8,180,1)}L.swarm=2;Dir.line('hive3');yield hush;yield .3;Dir.line('gift');yield hush;yield*gift('boost',Four.b.x,Four.b.y);St.gift=1});
 },
 /* up on the ledge, with her help */
 boosted(){if(St.pushed)return;St.pushed=1;Dir.line('gift2')}
},
/* ================= 2. two frogs, one umbrella ================= */
{
 begin(cur){if(St.met)npc('jo').done=1;if(!cur)act(function*(){yield 1;Dir.line('start')})},
 step(dt){
  const l=L.lens;if(l){l.t+=dt;for(const d of l.drops){d.y+=d.v*dt;d.v=Math.min(d.v+d.r*.0006*dt,.05);if(d.y>1.1)d.gone=1}l.drops=l.drops.filter(d=>!d.gone);
   if(l.asked&&!l.done&&l.wiped>=6&&l.drops.length<9){l.done=1;Dir.line('lensdone')}
   if(l.t<20&&l.drops.length<20&&Math.random()<dt*2.2&&!l.done)this.drop()}
  const f=L.fly;if(f){f.u+=dt/1.1;if(f.u>=1)L.fly=null}
 },
 drop(){L.lens.drops.push({x:R(.06,.94),y:R(.04,.6),r:R(14,34),v:R(0,.01),s:R(.8,1.3)})},
 lens(){L.lens={drops:[],t:0,wiped:0};for(let i=0;i<14;i++)this.drop();act(function*(){Dir.line('lens',{must:1});yield hush;if(L?.lens)L.lens.asked=1})},
 wipe(x,y){const l=L.lens;if(!l)return;const n=l.drops.length;l.drops=l.drops.filter(d=>Math.hypot(d.x*innerWidth-x,d.y*innerHeight-y)>d.r+26);if(l.drops.length<n){l.wiped+=n-l.drops.length;Snd.fx.squeak()}},
 meet(){
  if(St.letter)return;St.letter=1;const n=npc('frank');friend('franklin');n.had=1;
  act(function*(){Dir.line('frank');film(1);yield*speak(n,BUBBLES.frank);Snd.fx.paper();say(P.x,P.y-150,'A letter for somebody green',LEM,2.8);yield .7;film(0);Dir.line('letter')});
 },
 deliver(){
  if(St.met)return;const n=npc('jo');n.done=1;
  act(function*(){film(1);Dir.line('jo');yield*speak(n,BUBBLES.jo0);L.fly={u:0,x:P.x,y:P.y-90,x2:n.x-20,y2:n.y-26};Snd.fx.paper();yield 1.1;St.met=1;St.letter=2;friend('josephine');puff(n.x,n.y-40,RED,12,220,1);yield*speak(n,BUBBLES.jo);Dir.line('jo2');yield .4;film(0)});
 },
 ending(){
  if(St.gift)return;St.gift=1;const c=prop('couple');act(function*(){film(1);if(St.met){Dir.line('end');yield hush;yield .2}yield*speak(c,BUBBLES.frogs);Dir.line('gift');yield hush;yield*gift('plant',c.x,c.y-70);if(P.x<c.x+T*9)Dir.line('crack')})
 },
 through(){if(St.through)return;St.through=1;Dir.line('gift2')},
 /* the small hours */
 dew(){if(P.x>L.zones[0].a*T||St.small&&L.zones[0].busy)return;St.small=1;L.zones[0].busy=1;act(()=>shrink(L.zones[0]))},
 sunny(){if(!zoneAt(P.x)||L.zones[0].out)return;L.zones[0].out=1;act(()=>sunUp(L.zones[0]))},
 race(){if(St.raced||!zoneAt(P.x)||t-(L.rowed??-9)>3)return;St.raced=1;const f=prop('finish');f.won=1;confetti(f.x,f.y-170,40);spill(f.x,f.y-120,12);Snd.fx.applause();Snd.fx.power();say(f.x,f.y-250,'First!',GOLD,2);growPetal()}
},
/* ================= 3. the sunflower who wouldn't turn ================= */
{
 begin(cur){const h=prop('harold');h.turn=St.turned?1:-1;if(!cur)act(function*(){yield 1;Dir.line('start')})},
 step(dt){
  /* wind is only visible because of what it carries */
  if(!calm)for(const w of L.winds)if(w.x<cam.x+sceneV.w+100&&w.x+w.w>cam.x-100&&Math.random()<dt*(w.w*w.h/26000)){const v=w.vy?[R(-12,12),w.vy*1.7]:[w.vx*2.6,R(-14,14)];L.gusts.push({x:w.vx?w.x+R(0,w.w*.8):w.x+R(0,w.w),y:w.vy?w.y+R(w.h*.4,w.h):w.y+R(0,w.h),vx:v[0],vy:v[1],l:1,leaf:Math.random()<.3,a:R(0,6)})}
  for(const u of L.gusts){u.x+=u.vx*dt;u.y+=u.vy*dt;u.l-=dt*.9;u.a+=dt*4}if(L.gusts.length)L.gusts=L.gusts.filter(u=>u.l>0);
 },
 turn(){
  const h=prop('harold');if(St.turned)return;St.turned=1;
  act(function*(){
   film(1);Snd.grow(.05);yield 1.1;L.cam={x:h.x-sceneV.w*.52,y:Math.min(cam.y,h.y-h.tall-250-sceneV.top)};yield 1.2;
   for(let k=0;k<1;k+=1/70){h.turn=lerp(-1,1,smooth(k));if(near(h.turn,0,.03))Snd.fx.bloom();yield 1/30}h.turn=1;friend('harold');
   Snd.fx.gold();puff(h.x,h.y-h.tall,GOLD,40,420);Dir.line('turn');yield hush;yield .3;yield*speak(h,BUBBLES.harold);
   Dir.line('turn2');yield hush;yield .3;yield*speak(h,BUBBLES.harold2);Dir.line('gift');yield hush;L.cam=null;Snd.grow(1);yield .3;yield*gift('sun',h.x,h.y-h.tall);yield ()=>P.sun>.5||P.x>h.x+T*22;if(P.sun>.4)Dir.line('gift2')});
 }
},
/* ================= 4. a seed called Maybe ================= */
{
 begin(cur){
  const m=npc('maybe');L.gusts=[];if(St.maybe){m.follow=30;m.x=P.x-40;m.y=P.y}if(St.up)this.grown(m);
  if(!cur)act(function*(){yield 1;Dir.line('start')});
 },
 respawn(){if(L.fallen)L.cam=null;L.fallen=null;L.woke=0;const m=npc('maybe');if(m.follow){m.x=P.x-30;m.y=P.y}const r=L.rise;if(r&&!St.up){r.y=r.y0;r.go=0;r.v=0}},
 doze(){const z=L.zones[0];if(P.x>z.a*T||z.busy)return;z.busy=1;act(()=>doze(z))},
 step(dt){stepDream(dt);const m=npc('maybe'),r=L.rise;if(r&&!St.up&&!m.follow&&r.go)m.y=r.y;m.lx=cl((P.x-m.x)/60,-1.4,1.4);m.scared=m.fear},
 meet(){
  if(St.maybe)return;const m=npc('maybe');
  act(function*(){film(1);Dir.line('maybe');yield 1.2;m.f=-1;yield*speak(m,BUBBLES.maybe);St.maybe=1;friend('maybe');m.follow=30;puff(m.x,m.y-30,RED,8,180,1);film(0);Dir.line('follow')});
 },
 /* the leaf that Maybe grows. Once she is up there, it comes back down for anyone who falls in again */
 leaf(top){
  const x=(L.hole+5.4)*T,y0=(ROWS-4)*T-4,y1=(ROWS-24)*T-2;
  const r=L.rise={k:'rise',x,x0:x,y:top?y1:y0,y0,w:T*3.6,dx:0,dy:0,go:0,v:0,off:top?0:1,step(r,dt,on){
   if(St.up){const low=P.y>(ROWS-15)*T&&P.x>r.x0-7*T&&P.x<r.x0+9*T;
    if(low&&!on&&r.go!=1&&r.y<y0){if(r.go!=-1){r.go=-1;Dir.line('back')}}else if(on&&r.go!=1&&r.y>y1+4){r.go=1;r.v=40}
    else if(!on&&!r.go&&r.y>=y0-1&&P.ground&&Math.abs(P.y-y0)<12&&P.x>r.x-40&&P.x<r.x+r.w+76){P.x=cl(P.x,r.x+26,r.x+r.w-26);P.y=r.y-1;P.vy=0;P.ground=0}}      // a step up onto the leaf
   if(r.go==1){r.v=Math.min(St.up?260:178,r.v+90*dt);r.y=Math.max(y1,r.y-r.v*dt);Snd.fx.rise((y0-r.y)/(y0-y1));if(r.y<=y1&&St.up)r.go=0}
   else if(r.go==-1){r.y=Math.min(y0,r.y+330*dt);if(r.y>=y0)r.go=0}}};
  L.plats.push(r);return r;
 },
 shaft(){
  if(St.up)return;const m=npc('maybe'),x=(L.hole+5.4)*T,floor=(ROWS-4)*T;
  const r=this.leaf();
  act(function*(){
   m.follow=0;m.fear=1;while(!wander(m,x+r.w*.72,1/30,150)){m.hop=Math.abs(Math.sin(t*9))*9;yield 1/30}m.hop=0;m.y=floor;m.f=-1;
   yield*speak(m,BUBBLES.maybe2);Dir.line('stand');
   yield ()=>Math.abs(P.x-(x+r.w*.4))<T*2.6&&P.ground;
   film(1);P.x=cl(P.x,x+24,x+r.w-60);P.y=r.y-2;P.vy=0;r.off=0;m.fear=0;puff(m.x,m.y-20,'#ffe9a0',18,260);Snd.fx.power();Dir.line('rise');yield .5;r.go=1;film(0);lock=1;Snd.grow(1);
   yield ()=>r.y<=(ROWS-24)*T;
   lock=0;St.up=1;P.sx=(L.hole+10.5)*T;P.sy=(ROWS-24)*T;const s=STORY[3];s.grown(m,1);film(1);yield .9;yield*speak(m,BUBBLES.maybe3);Dir.line('dandy');yield hush;yield .2;puff(m.x,m.y-70,GOLD,24,300);yield*speak(m,BUBBLES.maybe4);yield .2;yield*speak(m,BUBBLES.maybe5);Dir.line('gift');yield hush;yield*gift('fluff',m.x,m.y-70)});
 },
 grown(m,now){m.follow=0;m.grow=1;m.at=t;m.f=1;m.x=(L.hole+5.4)*T+T*2.4;m.y=(ROWS-24)*T;if(now)save.flowers.dandelion??=Date.now();
  if(!L.rise)this.leaf(1);L.rise.go=0}
},
/* ================= 5. the boss we cut ================= */
{
 begin(cur){
  if(St.out)Snd.track('studio',.3,.1);else Snd.track('morning',.7,.1);
  const n=npc('temp');if(St.temp){n.follow=34;n.x=P.x-40;n.y=P.y}if(St.spuds)this.spuds();if(St.boss)this.beaten();
  if(!cur)act(function*(){yield 1;Dir.line('start')});
 },
 respawn(full){const n=npc('temp');if(n.follow){n.x=P.x-36;n.y=P.y}if(full&&L.boss.on&&!St.boss){this.clear();for(const c of L.cues)if(c.boss)c.done=0}},
 edge(){if(!St.out)act(function*(){Dir.line('edge',{must:1})})},
 step(dt){
  if(!St.out&&P.x>L.edge*T+26){St.out=1;act(function*(){Dir.chop();flash=1;Snd.fx.slate();Snd.track(null,0,.05);yield .7;Dir.line('oops',{must:1});yield hush;Snd.track('studio',.3,.3)})}
  if(L.flips&&Run.flips&&Run.flips%40==0&&L.told!=Run.flips){L.told=Run.flips;Dir.line('flips',{n:Run.flips})}
  if(L.spuds)L.spuds.forEach((b,i)=>{const tx=P.x-P.face*(46+i*30)+Math.sin(t*2+i*2)*14,ty=P.y-P.h-10-i*16+Math.sin(t*(2.4+i*.5))*22;b.x+=(tx-b.x)*dt*(2.6-i*.4);b.y+=(ty-b.y)*dt*(2.6-i*.4);b.f=P.face;b.rot=Math.sin(t*3+i)*.25});
  const B=L.boss;if(B.on)this.fight(B,dt);
 },
 temp(){if(St.temp)return;St.temp=1;const n=npc('temp');act(function*(){Dir.line('temp');film(1);n.f=-1;yield*speak(n,BUBBLES.temp);n.follow=34;friend('temp');puff(n.x,n.y-30,PINK,8,180,1);film(0);Dir.line('temp2')})},
 potato(){if(St.spuds)return;St.spuds=1;act(function*(){Dir.line('potato');yield 1.4;friend('potatoes');STORY[4].spuds();for(let i=0;i<3;i++){const b=L.spuds[i];say(b.x,b.y-24,BUBBLES.potato[i],'#fff');yield .5}})},
 spuds(){const p=prop('spuds');p.gone=1;L.spuds=[0,1,2].map(i=>({x:St.temp&&Math.abs(P.x-p.x)>600?P.x-60:p.x-40+i*40,y:p.y-40,on:1,pot:i+1,s:1.35}))},

 /* ---------- the fight ---------- */
 boss(){
  const B=L.boss;if(St.boss)return;const c=L.cues.find(c=>c.boss)||L.cues.filter(c=>c.f&&Math.abs(c.x-(B.x+3*T))<2)[0];if(c)c.boss=1;
  Object.assign(B,{on:1,hp:3,st:'intro',tm:0,x0:B.x+B.w*.56,hx:B.x+B.w*.56,hy:-420,nose:0,hurt:0,say:null,hands:[{s:-1,x:B.x+B.w*.3,y:-300},{s:1,x:B.x+B.w*.8,y:-300}],turn:0,bags:[]});
  B.plat={k:'hand',x:0,y:0,x0:0,y0:0,w:150,dx:0,dy:0,off:1};L.plats=L.plats.filter(m=>m.k!='hand');L.plats.push(B.plat);
  B.high=B.floor-8*T;B.low=B.floor-6.5*T;L.camAt=11.1;L.hard=0;
  act(function*(){
   if(!St.metBoss){St.metBoss=1;film(1);Snd.track(null,0,.6);yield .6;Snd.fx.boom();shake=.3;Dir.line('boss',{must:1});B.st='enter';yield hush;Snd.track('boss',.1,.1);yield*speak(B,BUBBLES.weed);film(0);B.st='idle';B.tm=0;Dir.line('bosshint')}
   else{Snd.track('boss',.1,.3);B.st='enter';yield 1.2;B.st='idle';B.tm=.6}});
 },
 clear(){const B=L.boss;B.on=0;B.say=null;L.plats=L.plats.filter(m=>m.k!='hand');L.camAt=null;Snd.track('studio',.6,.4)},
 fight(B,dt){
  B.tm+=dt;B.hurt=Math.max(0,B.hurt-dt);const ph=3-B.hp,h=B.hands[B.turn],lean=B.st=='rest';
  let gx=cl(lerp(B.x0,P.x+50,sceneV.w<720?.85:.35),B.x+150,B.x+B.w-150)+Math.sin(t*.8)*60,gy=B.high+Math.sin(t*1.7)*12;
  if(B.st=='intro')gy=-420;
  if(lean){gx=h.x+(h.s<0?96:-96);gy=B.low}
  if(B.st=='down'){gx=B.x+B.w*.5;gy=B.floor-92;B.tilt=(B.tilt||0)+(.18-(B.tilt||0))*dt*3}
  B.hx+=(gx-B.hx)*Math.min(1,dt*(lean?4:2.4));B.hy+=(gy-B.hy)*Math.min(1,dt*(B.st=='enter'?2.2:lean?4.4:3));
  for(const k of B.hands)if(k!=h||B.st=='idle'||B.st=='enter'||B.st=='down'){const rx=B.st=='down'?B.x+B.w*(k.s<0?.22:.78):B.hx+k.s*190,ry=B.st=='down'?B.floor-28:B.st=='intro'?-300:B.floor-6.4*T+Math.sin(t*2+k.s)*14;if(!(B.st=='rest2'&&k.stay)){k.x+=(rx-k.x)*Math.min(1,dt*3);k.y+=(ry-k.y)*Math.min(1,dt*4)}}
  if(B.st=='idle'&&mode=='play'&&!lock&&B.tm>(ph?.5:.9)){B.st='aim';B.tm=0;B.turn^=1}
  else if(B.st=='aim'){const aim=1.15-ph*.2+.13*cl(Run.takes-2,0,4);h.x+=(cl(P.x,B.x+80,B.x+B.w-80)-h.x)*Math.min(1,dt*(B.tm<aim-.35?7:0));h.y+=(B.floor-6.6*T-h.y+(B.tm>aim-.35?-26:0))*Math.min(1,dt*7);if(B.tm>aim){B.st='drop';B.tm=0;h.v=300}}
  else if(B.st=='drop'){h.v+=5200*dt;h.y+=h.v*dt;if(Math.abs(P.x-h.x)<86&&P.y-P.h<h.y+44&&P.y>h.y-20&&P.inv<0)hurt('hand',h.x);
   if(h.y>=B.floor-46){h.y=B.floor-46;Snd.fx.slam();jolt(.3,.04);for(const s of[-1,1])puff(h.x+s*70,B.floor,'#d8c8a8',7,220);
    if(ph==2&&!B.twice){B.twice=1;B.st='idle';B.tm=.2}else{B.twice=0;B.st='rest';B.tm=0;if(ph)B.bags.push({x:cl(P.x+R(-160,160),B.x+60,B.x+B.w-60),y:-200,t:0})}}}
  else if(B.st=='rest'){const p=B.plat;p.off=B.tm<.12;p.x=h.x-75;p.y=h.y-30;if(B.tm>3-ph*.45){B.st='idle';B.tm=0;p.off=1}
   const nx=B.hx,ny=B.hy+22,top=P.y-P.h-P.n;if(B.hurt<=0&&Math.abs(P.x-nx)<52&&top<ny+24&&P.y-P.h>ny-30&&(P.n>10||P.vy<0)){this.bonked(B)}}
  if(B.st!='rest')B.plat.off=1;
  for(const b of B.bags){b.t+=dt;if(b.t>.8){b.v=(b.v||0)+2300*dt;b.y+=b.v*dt}if(b.y>B.floor-20){b.gone=1;puff(b.x,B.floor,'#e8e4d8',8,200);Snd.fx.land()}if(Math.abs(b.x-P.x)<34&&Math.abs(b.y-(P.y-44))<54)hurt('paper',b.x)}
  B.bags=B.bags.filter(b=>!b.gone);
 },
 bonked(B){
  B.hp--;B.hurt=1.3;B.st='ow';B.tm=0;B.plat.off=1;P.vy=260;P.n*=.4;Snd.fx.comb();Snd.fx.stomp(3);jolt(.35,.12);flash=.5;puff(B.hx,B.hy+20,RED,16,320,1);puff(B.hx,B.hy,'#6cb552',14,340);snapSoon('win','boss');
  const S=this;act(function*(){
   if(B.hp>0){Snd.grow(3-B.hp>1?.5:.3);yield*speak(B,BUBBLES[B.hp==2?'weed1':'weed2']);if(B.hp==1)Dir.line('boss2');B.st='idle';B.tm=0;return}
   P.inv=99;film(1);L.hard=0;Snd.track(null,0,.5);B.st='down';yield 1.6;Snd.fx.slam();jolt(.3);yield .6;yield*speak(B,BUBBLES.weed3);Dir.line('yes',{must:1});yield hush;film(0);L.yes=0;let w=0;
   while(!L.yes){yield .1;w+=.1;if(w>7){w=-8;Dir.line('waiting',{again:1})}}
   B.st='down';B.joy=1;friend('weed');yield .3;Snd.fx.award();for(let i=0;i<5;i++)puff(B.hx+R(-90,90),B.hy-R(20,120),pick([RED,PINK,GOLD]),8,300,1);yield*speak(B,BUBBLES.weed4);Dir.line('yes2');St.boss=1;P.inv=0;S.beaten();gain(20,B.hx,B.hy-60);Snd.track('studio',1,.8);yield hush;film(1);yield*speak(B,BUBBLES.weed5);Dir.line('gift');yield hush;yield*gift('grip',B.hx,B.hy);saveMark();Dir.line('door')});
 },
 beaten(){const B=L.boss;Object.assign(B,{on:2,st:'down',joy:1,hp:0,hx:B.x+B.w*.5,hy:B.floor-92,tilt:.18,hurt:0,hands:[{s:-1,x:B.x+B.w*.22,y:B.floor-28},{s:1,x:B.x+B.w*.78,y:B.floor-28}],bags:[],plat:{}});L.camAt=null;L.plats=L.plats.filter(m=>m.k!='hand')},
 over(){if(St.over)return;St.over=1;Dir.line('gift2')}
},
/* ================= 6. the one I didn't finish ================= */
{
 begin(cur){
  const w=Math.ceil(L.x*4),c=L.mask=document.createElement('canvas');c.width=w;c.height=58*4;L.maskY=-22;/* one mask pixel is 12 world pixels; the top row is 22 tiles above the base view */
  for(const k of L.inks)if((k.x+k.n)*T<P.x+T)this.finishInk(k);
  if(Run.mark){const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,P.x/12,c.height)}
  if(St.cold&&!St.warm&&Four.b)Four.b.ride=1;if(St.duck)this.makeDuck(1);if(St.warm)L.dawn=1;
  L.quietBits=1;if(!cur)act(function*(){yield 2.6;Dir.line('start')});
 },
 finishInk(k){k.i=k.n;k.done=1;if(k.oops)return;for(let j=0;j<k.n;j++)setCell(k.x+j,k.y,4)},
 step(dt){
  if(L.leap&&!St.leapt&&!L.falling&&mode=='play'&&!P.ground&&P.x>L.leap[0]+4&&P.x<L.leap[1]-T&&P.y>L.leap[2]+T*2.1){L.falling=1;const S=this;act(()=>S.plunge())}
  /* colour spreads from wherever he has been */
  L.mt=(L.mt||0)-dt;if(L.mt<=0){L.mt=.045;const q=L.mask.getContext('2d'),x=P.x/12,y=(P.y-44-L.maskY*T)/12,s=L.brush??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d');k.fillStyle=rad(k,32,32,32,'#fff','#ffffffb0','#ffffff00');k.fillRect(0,0,64,64);return c})();
   q.globalAlpha=.5;q.drawImage(s,x-14,y-13,28,28);q.globalAlpha=.07;q.drawImage(s,x-30,y-26,60,56);q.globalAlpha=1}
  if(L.dawn&&L.dawn<1.01)L.dawn=Math.min(1,L.dawn+dt*.22);
  /* the pencil */
  L.pen=null;
  for(const k of L.inks){
   if(k.done||k.held)continue;if(!k.go){if(k.at!=null&&P.x>k.at){k.go=1;k.w=k.wait||0}else continue}
   if(k.w>0){k.w-=dt;L.pen={x:k.x*T-10,y:(ROWS-1-k.y)*T-6+Math.sin(t*3)*10,a:.5};continue}
   k.i+=(k.v||7)*dt;const j=Math.min(k.n,Math.floor(k.i));for(let i=0;i<j;i++)if(!cell(k.x+i,ROWS-1-k.y))setCell(k.x+i,k.y,4);
   L.pen={x:(k.x+Math.min(k.n,k.i))*T,y:(ROWS-1-k.y)*T+6+Math.sin(t*46)*7,a:.5+Math.sin(t*46)*.06};Snd.fx.scratch();
   if(k.i>=k.n){k.done=1;k.fin?.()}
  }
  const d=L.duck;if(d&&!d.ready){d.drawn=Math.min(1,d.drawn+dt/1.35);Snd.fx.scratch();const a=d.drawn*TAU;L.pen={x:d.x+d.w/2+Math.cos(a-2.6)*d.w*.62,y:d.y+6+Math.sin(a-2.6)*36,a:.5};if(d.drawn>=1){d.ready=1;d.off=0;Snd.fx.croak()}}
  /* the eraser */
  const e=L.er;if(e&&!(e.on==1&&(L.frozen>0||P.dance))){
   if(e.on==1){e.v=Math.min(226-13*cl(Run.takes-2,0,5),e.v+6*dt);const lag=P.x-e.x;e.x+=(e.v+(lag>9*T?150:lag>6*T?40:0))*dt;Snd.fx.rub();shake=Math.max(shake,.03);
    for(let x=e.from;(x+1)*T<e.x-10;x++){if(L.col[x]?.length){L.keep[x]=L.col[x];L.col[x]=[];for(let i=0;i<3;i++)puff(x*T+24,R(3,10)*T,'#f7a8b8',2,120)}e.from=x+1}
    for(const h of L.hearts)if(!h.got&&h.x<e.x){h.got=2}
    if(P.x-14<e.x+18&&mode=='play'&&!P.cut&&!P.fell){P.pet=0;hurt2('eraser')}
    if(!e.a&&P.x>e.start+22*T){e.a=1;Dir.line('er1')}if(e.a==1&&P.x>e.start+46*T){e.a=2;Dir.line('er2')}if(e.a==2&&P.x>e.start+74*T){e.a=3;Dir.line('er3')}
   }else{e.x-=120*dt;e.fade=(e.fade||1)-dt*.8;if(e.fade<=0)L.er=null}}
 },
 respawn(full){
  if(Four.b&&St.cold&&!St.warm)Four.b.ride=1;
  if(L.keep&&full){for(const x in L.keep)L.col[x]=L.keep[x];L.keep=null;for(const h of L.hearts)if(h.got==2)h.got=0}
  if(L.er&&full&&!St.safe){L.er=null;L.hard=0;for(const k of L.inks)if(k.x*T>P.x&&k.at!=null&&!k.oops){for(let j=0;j<k.n;j++)setCell(k.x+j,k.y,0);k.i=0;k.go=k.done=0}for(const c of L.cues)if(c.chase)c.done=0;Snd.track('paper',.5,.4)}
  if(L.duck){L.duck.u=0;L.duck.go=0}
 },
 cold(){if(St.cold)return;act(function*(){if(Four.b)Four.b.chill=1;Dir.line('four');yield 2.4;if(Four.b)Four.b.ride=1;St.cold=1;yield hush;Dir.line('four2')})},
 wrong(){const a=L.inks.find(k=>k.oops),f=L.inks.find(k=>k.id=='fix');if(f.done||f.go)return;f.held=1;a.go=1;a.w=.3;
  a.fin=()=>act(function*(){yield .35;Dir.line('wrong',{must:1});yield .5;for(let j=0;j<a.n;j++){setCell(a.x+j,a.y,0);puff((a.x+j+.5)*T,(ROWS-1-a.y)*T,'#f7a8b8',4,120);Snd.fx.rub();yield .1}f.held=0;f.go=1;f.w=.2})},
 duck(){if(St.duck)return;St.duck=1;this.makeDuck(0);act(function*(){yield 1.2;Dir.line('duck',{must:1});friend('duck')})},
 makeDuck(now){const[x,top]=L.duckAt,X=d=>(x+d)*T,Y=y=>(ROWS-y)*T,q=[[X(0),Y(top)],[X(8),Y(top+.8)],[X(17),Y(top-.6)],[X(27.6),Y(top-1)]],ls=[];let len=0;for(let k=1;k<q.length;k++){const d=Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]);ls.push(d);len+=d}
  const d=L.duck={k:'ride',who:'duck',x:q[0][0],y:q[0][1],x0:q[0][0],y0:q[0][1],w:T*3,dx:0,dy:0,v:165,len,u:0,go:0,off:now?0:1,ready:now,drawn:now,at(u){let e=u*len;for(let k=0;k<ls.length;k++){if(e<=ls[k]||k==ls.length-1){const f=e/ls[k],s=(1-Math.cos(f*Math.PI))/2;return[lerp(q[k][0],q[k+1][0],f),lerp(q[k][1],q[k+1][1],s)+Math.sin(t*3)*3]}e-=ls[k]}},reset(){d.u=0;d.go=0}};L.plats.push(d)},
 chase(){
  if(St.safe||L.er)return;const c=L.cues.find(c=>c.f&&Math.abs(c.x-(P.x))<T*2&&!c.id);if(c)c.chase=1;L.keep={};L.hard=1;L.er={x:P.x-15*T,v:150,on:1,start:P.x,from:Math.max(0,Math.floor((P.x-15*T)/T)-2)};
  Snd.track('chase',1,.1);Snd.fx.boom();shake=.3;Dir.line('eraser',{must:1,again:1});
 },
 safe(){if(St.safe)return;St.safe=1;L.hard=0;if(L.er)L.er.on=2;Snd.track(null,0,.6);saveMark(1);act(function*(){Dir.chop();yield .3;Dir.line('off',{must:1});yield hush;yield 1.2;Snd.track('paper',.4,1);Dir.line('breathe')})},
 /* the end of the page: nothing to stand on, and somebody with a pencil */
 leap(){if(St.leapt)return;act(function*(){yield hush;if(L.falling)return;Dir.line('edge',{must:1});yield ()=>hush()||L.falling;if(L.falling)return;yield .3;Dir.line('leap',{must:1});for(let n=0;n<3&&!L.falling;n++){const at=t+11;yield ()=>L.falling||t>at;if(!L.falling)Dir.line('leap2',{must:1})}})},
 /* he falls through nothing at all, for quite a long time, and then there is a line under him */
 *plunge(){
  const[x0,x1,y1]=L.leap,X=x0+T*6.5;let v=cl(P.vy,140,460);Dir.chop();Snd.track(null,0,.35);Snd.fx.dive();film(1);Object.assign(P,{glide:0,plant:0,boost:0,hook:null,n:0,carry:null,drift:0});
  L.cam={get x(){return P.x-sceneV.w*.5},get y(){return P.y-70-sceneV.top-sceneV.h*.44}};L.camK=3.4;L.zoom=1.15;P.force={wow:1,lx:.2,ly:.9};
  P.puppet=dt=>{v+=(150-v)*Math.min(1,dt*2.2);P.vy=v;P.y+=v*dt;P.x+=(X-P.x)*Math.min(1,dt*1.2);P.vx=0;P.ground=0;P.air+=dt;P.spin+=dt*2.4;P.sq+=(0-P.sq)*Math.min(1,dt*8)};
  yield 1.2;Dir.line('wait',{must:1});yield .5;const n={x:X,y:P.y+T*4.2,t:0,slow:1.1,keep:1,sag:0};L.nets.push(n);for(let k=0;k<20;k++){Snd.fx.scratch();yield .05}yield ()=>P.y>=n.y-4;
  P.y=n.y;P.sq=.45;P.force={lx:0,ly:-.7};Snd.fx.spring();Snd.fx.land();jolt(.12,.03);navigator.vibrate?.(40);puff(P.x,n.y,'#3b4149',10,180);const hit=t;
  P.puppet=dt=>{const a=t-hit;n.sag=Math.sin(a*11)*26*Math.exp(-a*3.4)+(a<9?4:0);P.x+=(n.x-P.x)*Math.min(1,dt*12);P.y=n.y+n.sag;P.vx=P.vy=0;P.ground=1;P.air=0;P.sq+=(0-P.sq)*Math.min(1,dt*9)};
  yield 1.1;Dir.line('caught',{must:1});yield hush;yield .5;St.leapt=1;Run.said.leapt=1;P.force=null;yield*gift('net',P.x+150,P.y-230);film(1);
  /* and up again, on the same line */
  Snd.track('paper',1,.2);Snd.fx.power();const sx=n.x,sy=n.y;for(let u=0;u<1;u+=1/165){const k=smooth(u);n.x=lerp(sx,x1-T*.4,k*k*(3-2*k));n.y=lerp(sy,y1-2,1-(1-k)**1.7);if(u*165%9<1)puff(n.x+R(-90,90),n.y+8,pick([PINK,GOLD,'#9fd4f2']),2,70);Snd.fx.rise(u);yield 1/60}
  n.keep=0;n.t=1.4;Object.assign(P,{puppet:null,x:x1,y:y1,sx:x1,sy:y1,vx:0,vy:0,ground:1,happy:1.2});L.cam=null;L.camK=null;L.zoom=1;film(0);Snd.fx.gold();saveMark(1);
 },
 dawn(){if(St.warm)return;act(function*(){
   L.dawn=.02;Dir.line('dawn');Snd.grow(.8);yield hush;yield .8;yield ()=>!lock&&!cine&&P.ground;film(1);const b=Four.b;if(b){b.ride=0;b.rest=0;b.chill=1;b.post=[P.x+70,P.y-150]}Dir.line('fourup');yield 2.6;if(b){b.chill=0;puff(b.x,b.y,GOLD,16,260,1)}Snd.fx.power();yield hush;St.warm=1;if(b)b.post=null;Snd.grow(1);film(0)})}
},
/* ================= 7. the mirror ================= */
{
 begin(cur){
  L.echo=[];L.stars=[];if(St.gary&&L.gary)L.gary.up=1;this.wayUp();if(!cur)act(function*(){yield 1.4;Dir.line('start')});
  L.nosafe=x=>false;if(cur&&P.x>L.w-52*T)P.x=L.w-50*T;
 },
 wayUp(){St.under=P.x>L.ring[1]&&P.x<L.ring2[0]?1:0;L.flip=L.flipTo=St.under},
 respawn(){L.echo=[];L.away=null;this.wayUp()},
 step(dt){
  L.flip+=(L.flipTo-L.flip)*Math.min(1,dt*5);if(Math.abs(L.flip-L.flipTo)<.002)L.flip=L.flipTo;
  /* the reflection does what you did, a moment later */
  L.echo.push({x:P.x,y:P.y,vx:P.vx,vy:P.vy,face:P.face,ground:P.ground,step:P.step,n:P.n,sq:P.sq,glide:P.glide,spin:P.spin,happy:P.happy,ouch:P.ouch,pet:P.pet,fly:P.fly});if(L.echo.length>120)L.echo.shift();
  const a=L.away;if(a){a.t+=dt;
   if(a.path){/* he goes on ahead, along the steps you can't see */
    const p=a.path;let i=a.i;const from=p[i],to=p[i+1];if(!to){if(!a.wave){a.wave=1}if(P.x>a.x-T*2)L.away=null;return}
    if(P.x<a.x-T*9)return;a.u+=dt/a.d;const u=Math.min(1,a.u);a.x=lerp(from[0],to[0],u);a.y=lerp(from[1],to[1],u)-Math.sin(u*Math.PI)*70;a.vx=u<1?200:0;a.vy=u<.5?-300:300;a.ground=0;if(a.u>=1){a.i++;a.u=0;a.y=to[1];const n=p[a.i+1];if(n)a.d=.34+Math.abs(n[0]-to[0])/420}
   }else a.x+=a.vx*dt,a.step+=Math.abs(a.vx)*dt/22;
  }
  if(L.hold)this.holding(dt);if(L.pals)this.gather(dt);
  /* he jumped over the way back up, so the world turns round for him */
  if(St.under&&P.x>L.ring2[1]+T*2.5&&!lock&&!P.fell&&!clapper){St.under=0;L.flipTo=0;L.away=null;L.echo=[];flash=.6;Snd.fx.power();Snd.grow(.9);Dir.line('over',{must:1})}
 },
 frames(){const n=shotList().length;Dir.line(n?'frames':'noframes')},
 stopHere(){if(St.stopped)return;act(function*(){
   St.stopped=1;Dir.line('stop',{must:1});yield .9;yield ()=>P.ground&&!lock;film(1);yield .6;const e=L.echo[L.echo.length-1];L.away={...e,x:P.x,y:P.y,vx:170,face:1,ground:1,step:0,t:0};yield 1;Dir.line('didnt');yield hush;yield .2;
   const p=[],c=L.lead,at=x=>{for(let y=20;y>5;y--)if((L.col[x]||[])[y])return(ROWS-1-y)*T;return null};p.push([L.away.x,P.y]);p.push([(c[0]-.6)*T,P.y]);
   for(let x=c[0];x<c[1];x++){const y=at(x);if(y!=null){let q=x;while(q+1<c[1]&&at(q+1)==y)q++;p.push([(x+q+1)/2*T,y]);x=q}}const y2=at(c[1]);p.push([(c[1]+2)*T,y2]);
   Object.assign(L.away,{path:p,i:0,u:0,d:1.1,vx:0});film(0);Dir.line('follow')})},
 /* jumped into the ring */
 portal(){
  const r=[L.ring,L.ring2].find(r=>P.x>r[0]-30&&P.x<r[1]+30);if(!r)return false;if(SIM){P.x=(r[2]+2)*T;P.y=groundUnder(P.x,-20*T);P.vy=0;P.ground=1;return true}const down=r==L.ring;St.under=down?1:0;L.flipTo=down?1:0;L.away=null;L.echo=[];
  P.x=(r[0]+r[1])/2;P.y=L.water+18;P.vy=-1080;P.boost=1;P.vx=235;P.drift=.95;P.ouch=0;P.swim=0;P.n=0;P.sx=(r[2]+1.5)*T;P.sy=groundUnder(P.sx,-20*T)??P.sy;flash=.7;Snd.fx.power();Snd.grow(down?.5:.9);act(function*(){yield .8;Dir.line(down?'under':'over',{must:1})});return true},

 /* everybody is up, and the ones he missed get up by themselves. Then somebody looks at the sky */
 gary(){const s=L.gary;if(St.gary||!s)return;St.gary=1;const all=s.n>=s.of;act(function*(){
   yield ()=>P.ground&&!lock;film(1);P.face=-1;P.happy=.8;yield .4;Snd.grow(.3);const p=L.tilt={k:0,at:[]};
   for(let u=0;u<1;u+=1/62){p.k=smooth(u);yield 1/60}p.k=1;yield .2;
   for(let i=0;i<8;i++){p.at[i]=t;Snd.fx.star(i);yield s.on[i]?.27:.42}yield .6;
   p.moon=t;Snd.fx.power();yield 1;p.name=t;Snd.fx.gold();yield .5;Dir.line('gary',{must:1});yield hush;yield 1.4;
   for(let u=1;u>0;u-=1/50){p.k=smooth(u);yield 1/60}L.tilt=null;s.up=1;P.face=1;film(0);Snd.grow(.8);
   if(all){const h=growPetal();say(P.x,P.y-150,h?'Petal back!':'Everybody\u2019s up!',GOLD,1.6);confetti(P.x,P.y-220,30);for(const d of[-1,0,1])spill(P.x+d*110,P.y-300,6,.1)}else spill(P.x,P.y-260,5)})},

 /* ---------- let go ---------- */
 finale(){if(L.fin)return;L.fin=1;act(function*(){
   Dir.line('mark',{must:1});L.markOn=t;yield ()=>Math.abs(P.x-L.mark)<44&&P.ground&&!lock;
   film(1);P.vx=0;while(Math.abs(P.x-L.mark)>1){P.x+=cl(L.mark-P.x,-2.4,2.4);P.step+=.1;yield 1/60}P.face=1;Snd.fx.save();L.zoom=1.3;L.camK=1.6;L.cam={get x(){return L.mark-sceneV.w/2},get y(){return P.y-sceneV.top-sceneV.h*.6}};yield .8;Dir.line('last',{must:1});yield hush;yield .3;Dir.line('letgo',{must:1});yield hush;
   L.hold={t:0,no:0,said:0}})},
 holding(dt){const h=L.hold;if(h.done)return;h.t+=dt;Snd.grow(h.t>1?.01:.2);
  if(h.t>2.4&&!h.said){h.said=1;Dir.line('still',{must:1})}
  if(h.t>(h.no>4?5:6.4)&&h.said&&hush()){h.done=1;L.hold=null;act(()=>STORY[6].bloom())}},
 pressed(){const h=L.hold;if(!h||h.done)return;h.t=0;h.no++;if(h.no<=3)Dir.line('no'+h.no,{must:1})},
 *bloom(){
  Snd.track('bloom',0,.4);P.all=1;L.open={t:0};flash=.6;Snd.fx.gold();
  for(let k=0;k<1;k+=1/50){L.open.t=k;P.open=k;yield 1/50}P.open=null;puff(P.x,P.y-90,PINK,30,460);puff(P.x,P.y-90,GOLD,30,420,1);snapNow('bloom');
  L.wave=0;const w=act(function*(){for(;L.wave<30;L.wave+=.35){for(const f of L.decor)if(!f.on&&Math.abs(f.x-P.x)<L.wave*T){f.on=1;f.b=.01;Run.blooms++;save.stats.blooms++;save.flowers[f.k]??=Date.now();Snd.fx.bloom()}yield 1/40}});
  yield 1.4;Dir.line('b1',{must:1});Snd.grow(.4);yield hush;yield .6;Dir.line('b2',{must:1});yield hush;yield .5;
  L.zoom=1;STORY[6].cast();Snd.grow(1);Dir.line('pals',{must:1});yield hush;yield 8.2;
  Dir.line('garyend',{must:1});yield hush;yield .8;
  if(spotTotal()>=7){
   L.star={x:P.x+sceneV.w*.55,y:P.y,to:P.x+118,hop:0};L.zoom=1.25;yield ()=>L.star.x<=L.star.to+2;yield .5;
   for(const k of['t1','t2']){Dir.line(k,{must:1});yield hush;yield .5}L.star.bud=1;Snd.fx.bloom();yield .7;Dir.line('t3',{must:1});yield hush;yield .6;
   for(let k=0;k<1;k+=1/60){L.star.bloom=k;if(k>.3&&!L.star.s){L.star.s=1;Snd.fx.gold();flash=.4}yield 1/40}L.star.bloom=1;puff(L.star.x,L.star.y-70,'#fff6e0',30,300);save.flowers.queen??=Date.now();friend('director');save.trueEnd=Date.now();persist();
   yield .8;Dir.line('t4',{must:1});yield hush;yield 1;Dir.line('t5',{must:1});yield hush;yield 1.6}
  else{Dir.line('found',{must:1,n:spotTotal()});yield hush;yield 1.2}
  Dir.line('cut',{must:1});yield hush;yield .3;const v=lvs(6);v.done=1;v.best=Math.max(v.best,Run.hearts);v.bloom=Math.max(v.bloom,Math.min(1,Run.blooms/L.decor.length));v.time=v.time?Math.min(v.time,Math.round(Run.time)):Math.round(Run.time);if(!Run.cuts)v.clean=1;bank();save.done=save.done||Date.now();save.cur=null;persist(1);ev('done');slate(()=>UI.credits(),0,'That\u2019s a wrap');
 },
 /* everybody he has met comes to see */
 cast(){
  const k=cl(sceneV.w/900,.56,1.1),half=sceneV.w/2+90,g=P.y,add=(who,to,o={})=>L.pals.push({who,to:P.x+to*k,x:P.x+(o.from??sgn(to))*half,y:g,t:-(o.wait||0),v:o.v||190,j:o.j??14,f:1,...o});L.pals=[];
  add('weed',-262,{wait:.6,v:150,j:5,back:1});add('harold',268,{wait:1,v:130,j:0,back:1});
  add('franklin',-150,{wait:.2,j:26});add('josephine',-92,{wait:.5,j:26});add('temp',92,{wait:.4});add('maybe',146,{wait:.9,j:8});add('keith',204,{wait:1.6,v:9999,j:0});
  add('potatoes',-205,{wait:1.2,fly:1});add('duchess',-14,{wait:2,fly:1,v:240,from:1});add('dot',52,{wait:2.4,j:10});add('carol',330,{wait:1.8,v:9999,j:0});add('duck',-340,{wait:1.4,v:60,j:0,from:-1});add('worm',-300,{wait:2.2,v:9999,j:0});
  add('gary',-48,{wait:.1,v:(half+48*k)/8.4,j:0,from:-1,front:1});
 },
 gather(dt){for(const p of L.pals){p.t+=dt;if(p.t<0)continue;const d=p.to-p.x;if(Math.abs(d)>3){p.x+=sgn(d)*Math.min(Math.abs(d),p.v*dt);p.f=sgn(d);p.hop=p.fly?0:Math.abs(Math.sin(p.t*7))*p.j}else{p.f=p.x<P.x?1:-1;p.hop=p.fly?0:Math.max(0,Math.sin(t*3+p.to))*p.j*.7}}
  const s=L.star;if(s&&s.x>s.to){s.x-=56*dt;s.hop=Math.abs(Math.sin(t*8))*8}else if(s)s.hop*=.8}
}
];
STORY[2].begin=(f=>function(c){L.gusts=[];f.call(this,c)})(STORY[2].begin);
/* the eraser does not take petals one at a time */
const hurt2=by=>{if(P.cut)return;Run.hits++;Snd.fx.hurt();jolt(.4,.1);snapSoon('cut',by);cut(by)};

/* ================= outtakes: small photographs of the player's own disasters ================= */
let snapQ=null;
const snapSoon=(kind,by)=>{snapQ={in:.07,kind,by}};
const shotList=()=>Object.entries(save.shots).flatMap(([i,a])=>a.map(s=>({...s,i:+i}))).filter(s=>s.k!='bloom'&&s.k!='end');
