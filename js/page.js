'use strict';
/* Flower Guy: the last page.
   Somebody drew all over it, and never got round to the colors. So he folds it into a paper plane, and flies through it.
   Everything that he passes gets its color. There is no way to do it wrong. */

/* four more things for the sky */
Object.assign(ODDART,{
 sun(q){const p=new Path2D();for(let i=0;i<=80;i++){const a=i/80*TAU,d=52+12*Math.cos(a*12);p.lineTo(Math.cos(a)*d,Math.sin(a)*d)}p.closePath();snip(q,p,'#ffb52e');q.strokeStyle='#e88a1a';q.lineWidth=3;q.beginPath();q.arc(0,0,37,0,TAU);q.stroke();q.fillStyle='#ffdf5e';el(q,0,0,36,36);q.save();q.scale(1.7,1.7);smile(q,0,-3,1.1,'#7a4410');q.restore();q.fillStyle='#ff8a5a90';el(q,-22,6,6,4);el(q,22,6,6,4)},
 rocket(q){q.rotate(.5);snip(q,new Path2D('M-15 40C-20 58 -8 66 0 84C8 66 20 58 15 40Z'),lin(q,40,84,'#ffd23a','#ff6a2a'),6);for(const s of[-1,1])snip(q,new Path2D(`M${s*20} 8C${s*46} 20 ${s*44} 40 ${s*38} 52L${s*16} 38Z`),'#e2475a',6);snip(q,new Path2D('M0 -78C34 -48 32 8 18 42L-18 42C-32 8 -34 -48 0 -78Z'),'#f4f6fb');q.save();q.clip(new Path2D('M0 -78C34 -48 32 8 18 42L-18 42C-32 8 -34 -48 0 -78Z'));q.fillStyle='#e2475a';q.fillRect(-40,-90,80,44);q.fillStyle='#3f8fe0';q.fillRect(-40,22,80,9);q.restore();q.fillStyle='#2f5fa8';el(q,0,-14,17,17);q.fillStyle='#a9e0ff';el(q,0,-14,12,12);smile(q,0,-16,.8)},
 rainbow(q){const c=['#ff5a6a','#ff9a3a','#ffd83a','#4fc87a','#4a9cf0','#9a6af0'];q.lineCap='butt';q.strokeStyle='#fff';q.lineWidth=70;q.beginPath();q.arc(0,44,60,Math.PI,TAU);q.stroke();c.forEach((k,i)=>{q.strokeStyle=k;q.lineWidth=10.6;q.beginPath();q.arc(0,44,85-i*10,Math.PI,TAU);q.stroke()});for(const s of[-1,1]){const p=new Path2D();for(const[x,y,r]of[[-22,0,17],[0,-9,22],[22,0,17],[0,6,18]])p.addPath(new Path2D(`M${s*58+x+r} ${46+y}A${r} ${r} 0 1 1 ${s*58+x-r} ${46+y}A${r} ${r} 0 1 1 ${s*58+x+r} ${46+y}`));snip(q,p,'#eaf4ff');q.fillStyle='#eaf4ff';q.fill(p);smile(q,s*58,42,.9)}},
 cat(q){snip(q,new Path2D('M30 66C66 70 84 40 66 14C60 6 50 14 56 24C64 42 50 52 26 48Z'),'#f0923a',6);snip(q,new Path2D('M-34 70C-44 20 -30 -4 0 -4C30 -4 44 20 34 70Z'),'#ffa94a');snip(q,new Path2D('M-42 -66L-36 -30L-14 -48Z M42 -66L36 -30L14 -48Z'),'#ffa94a',7);snip(q,new Path2D('M0 -56C34 -56 48 -38 46 -16C44 8 22 16 0 16C-22 16 -44 8 -46 -16C-48 -38 -34 -56 0 -56Z'),'#ffb75e');q.fillStyle='#ffb75e';q.fill(new Path2D('M-40 -60L-34 -30L-16 -46Z M40 -60L34 -30L16 -46Z'));q.fillStyle='#fff2dc';el(q,0,44,18,24);el(q,0,0,16,10);q.strokeStyle='#c8641e';q.lineWidth=4;q.lineCap='round';for(const x of[-10,0,10]){q.beginPath();q.moveTo(x,-52);q.lineTo(x*.9,-40);q.stroke()}q.fillStyle='#1e1f21';el(q,-18,-18,4.4,6);el(q,18,-18,4.4,6);q.fillStyle='#ff7a8a';poly(q,-5,-6,5,-6,0,0);q.fill();q.strokeStyle='#5a3410';q.lineWidth=2.6;q.beginPath();q.arc(-6,0,6,.1,2.6);q.moveTo(12,0);q.arc(6,0,6,.5,3);q.stroke();for(const s of[-1,1])for(const d of[-3,4]){q.beginPath();q.moveTo(s*24,-2+d);q.lineTo(s*48,-6+d*2);q.stroke()}}
});

/* the same picture, before anybody colored it in: find the edges, and go over them in pencil */
const inkSpr=k=>spr('bg5pencil'+k,210,190,q=>{
  q.drawImage(oddSpr(k),0,0,210,190);const c=q.canvas,w=c.width,h=c.height,s=q.getImageData(0,0,w,h),d=s.data,g=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){const a=d[i*4+3]/255;g[i]=(d[i*4]*.3+d[i*4+1]*.5+d[i*4+2]*.2)*a+252*(1-a)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let e=0;if(x&&y&&x<w-1&&y<h-1){const X=g[i-w+1]+2*g[i+1]+g[i+w+1]-g[i-w-1]-2*g[i-1]-g[i+w-1],Y=g[i+w-1]+2*g[i+w]+g[i+w+1]-g[i-w-1]-2*g[i-w]-g[i-w+1];e=Math.hypot(X,Y)}
    d[i*4]=66;d[i*4+1]=72;d[i*4+2]=86;d[i*4+3]=cl((e-46)*2.1,0,235)*(.8+.2*rnd(i%977))}
  q.putImageData(s,0,0)},1.5);

/* ================= where everything is ================= */
const WORD={sun:'Good morning!',whale:'Splash!',house:'Home!',rocket:'Whoosh!',fish:'Blub.',rainbow:'Ta-da!',teapot:'Tea?',cat:'Miaow.',boat:'Ahoy!',jelly:'Wobble.',clock:'Ding!',moon:'Goodnight.'};
const lastPage=(b,L,plat,X,Y)=>({
  /* a sheet of paper with n tiles of sky on it, and all of these drawings */
  page(n,...d){b.zone('page');b.gap(n);L.doodles=d.map(([x,y,k,s=1.4],i)=>({x:X(x),y:Y(y),k,s,i,r:(i*7%5-2)*.05}));const w=[[2,6],...d,[n-3,6]];for(let k=1;k<w.length-1;k++)for(const u of[.36,.5,.64]){const[a,c]=w[k],[e,f]=w[k+1];b.h(lerp(a,e,u)-.5,lerp(c,f,u*u*(3-2*u))-.5)}b.hint(7.4,3.2,'plane');b.hint(17,2.2,'dive');b.unzone()}
});

/* ================= flying it ================= */
const SHEET={
 /* he picks it up, folds it four times and gets on */
 *fold(p){
  yield ()=>P.ground&&!lock;film(1);P.face=1;Dir.line('page');yield 1.5;p.t=t;Snd.fx.paper();yield .55;
  for(let s=1;s<4;s++){p.s=s;p.st=t;Snd.fx.paper();puff(p.x,p.y-90,'#ffffff',5,140);yield .34}
  yield hush;Dir.line('plane');yield .35;const x0=P.x,y0=P.y,x1=p.x-6,y1=p.y-46;Snd.fx.jump?.();P.puppet=()=>{};
  for(let k=0;k<1;k+=1/28){P.x=lerp(x0,x1,k);P.y=lerp(y0,y1,k)-Math.sin(k*Math.PI)*76;P.ground=0;P.vy=k<.5?-200:200;yield 1/60}
  p.gone=1;const F=L.plane={v:0,s:0,a:0,n:0,k:0,of:L.doodles.length,tr:[]};P.x=x1;P.y=y1;P.vy=0;Snd.fx.land();P.sq=.3;yield .25;Snd.fx.power();
  for(let k=0;k<1;k+=1/66){F.s=520*k*k+60;F.v=-420*k*k;F.a=Math.atan2(F.v,F.s+80);P.x+=F.s/60;P.y+=F.v/60;SHEET.trail(F);yield 1/60}
  const z=L.zones[0];setDown((z.a+1)*T,(ROWS-6)*T,{from:1.2,k:.04});L.sign={t,s:'The Last Page',c:MOD};film(0);yield*SHEET.fly(z)},
 trail(F){const l=F.tr[F.tr.length-1];if(!l||Math.hypot(P.x-l[0],P.y-l[1])>16)F.tr.push([P.x-60*Math.cos(F.a),P.y-60*Math.sin(F.a)]);if(F.tr.length>64)F.tr.shift()},
 /* one button: hold it to climb, let go to dive */
 *fly(z){
  const F=L.plane,top=(ROWS-10.4)*T,low=(ROWS-1.6)*T,end=(z.b-1.5)*T;F.tr=[];F.s=240;F.v=0;lock=1;
  L.cam={get x(){return P.x-sceneV.w*(sceneV.h>sceneV.w?.21:.3)},y:0};
  P.puppet=dt=>{lock=1;const up=keys.jump,d=cl(axis||keys.right-keys.left||0,-1,1);
   F.v+=((up?-350:285)-F.v)*Math.min(1,dt*3.8);F.s+=(258+d*78-F.s)*Math.min(1,dt*2.8);P.x+=F.s*dt;P.y+=F.v*dt;
   if(P.y<top){P.y=top;F.v=Math.max(0,F.v)}if(P.y>low){P.y=low;F.v=Math.min(0,F.v)}
   P.vx=F.s;P.vy=F.v;P.ground=0;P.air=0;P.face=1;F.up=up;F.a+=(Math.atan2(F.v,540)-F.a)*Math.min(1,dt*7);F.k+=(F.n/F.of-F.k)*Math.min(1,dt*1.6);SHEET.trail(F);
   for(const o of L.doodles)if(o.on==null&&Math.abs(o.x-P.x-30)<T*2.5&&Math.abs(o.y-P.y+46)<T*2.35)SHEET.color(F,o)};
  yield ()=>P.x>=end||L.plane!=F;if(L.plane!=F)return;                                                  // put back at the start, for whatever reason
  film(1);const all=F.n==F.of;for(let k=0;k<1;k+=1/34)yield 1/60;P.puppet=null;L.plane=null;St.plane=1;setDown((z.b+3.6)*T,(ROWS-4)*T,{from:1.18});P.happy=2;confetti(P.x,P.y-150,all?60:24);Snd.fx.gold();
  say(P.x,P.y-168,F.n+' of '+F.of,GOLD,2.2);yield .7;Dir.line(all?'planeall':'planesome');yield hush;yield .2;film(0);
  if(all){const h=growPetal();if(h)say(P.x,P.y-150,'Petal back!',TINT[h][1],1.4);for(const d of[-1,1])spill(P.x+d*90,P.y-220,8)}else spill(P.x,P.y-200,Math.ceil(F.n/2))},
 color(F,o){
  o.on=t;o.cx=cl(P.x+40-o.x,-90,90);o.cy=cl(P.y-46-o.y,-80,80);F.n++;Snd.fx.star(F.n-1);Snd.fx.scratch();navigator.vibrate?.(14);say(o.x,o.y<(ROWS-7)*T?o.y+112*o.s:o.y-96*o.s,F.n==F.of?'All of them!':WORD[o.k],F.n==F.of?GOLD:'#fff',1.3);
  for(let i=0;i<16;i++){const a=i/16*TAU,v=R(120,260);bits.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(.5,1),c:MOD[(i+o.i)%6],r:R(6,12),a:0,k:2,g:300})}}
};
STORY[5].fold=function(){const p=prop('lastpage');if(St.plane||!p||p.t)return;act(()=>SHEET.fold(p))};
STORY[5].respawn=(f=>function(full){if(L.plane){L.plane=null;L.cam=null;P.puppet=null;lock=0}const p=prop('lastpage');if(p&&!St.plane){p.t=p.st=null;p.s=0;p.gone=0;for(const c of L.cues)if(Math.abs(c.x-p.x)<T*4)c.done=0;for(const o of L.doodles)o.on=null}f.call(this,full)})(STORY[5].respawn);

/* ================= what it looks like ================= */
const NOTE=[[17,9,'nobody look at this page'],[27,3.6,'whales are hard'],[41,3.4,'this one is a fish'],[57,2.6,'ran out of blue'],[73,2.8,'I can do cats'],[89,3,'nearly finished']];
const PLACEHOLD=(q,k,f)=>{if(k<=.01)return;q.save();q.globalAlpha=k;f();q.restore()};
ELSE.page={i:5,li:5,track:'morning',
 jobs:()=>[0,1,2,3].map(n=>()=>Object.keys(WORD).slice(n*3,n*3+3).forEach(k=>inkSpr(k))),
 sky(q){const v=sceneV,k=smooth(L.plane?.k||0),z=L.zones[0];q.fillStyle='#fbfaf4';q.fillRect(0,v.top,v.w,v.h+1);
  PLACEHOLD(q,k,()=>{fillSky(q,'#7cc4f4','#c4e8fb','#fff0cc');drift(q,5,['#ffffff','#e6f0fa'],5,4,.05,v.top*.5+30,170)});
  /* ruled lines, a margin, and holes for the rings */
  q.strokeStyle='#86b4e0';q.lineWidth=1.4;q.globalAlpha=.26-.16*k;q.beginPath();for(let y=Math.ceil((v.top+cam.y)/46)*46;y<cam.y+v.top+v.h;y+=46){q.moveTo(0,y-cam.y);q.lineTo(v.w,y-cam.y)}q.stroke();
  for(let n=0;n<4;n++){const x=z.a*T+150+n*1560-cam.x;if(x<-60||x>v.w+60)continue;q.globalAlpha=.34;line(q,'#f08a9a',2,x,v.top,x,v.top+v.h);q.fillStyle='#e4e0d2';q.globalAlpha=1;for(let y=v.top+70;y<v.top+v.h;y+=230)el(q,x-62,y,15,15)}q.globalAlpha=1},
 back(q){const k=smooth(L.plane?.k||0);PLACEHOLD(q,k,()=>{pan(q,cache.get('bg5far'),.1,250);pan(q,cache.get('bg5mid'),.3,250);under(q,668-cam.y*.3,hazed('bg5mid','#74b574'))});q.globalAlpha=.32*(1-k*.7);pan(q,cache.get('bg5ink'),.3,250);q.globalAlpha=1}
};
STORYART[5].behind=(q,v,seen)=>{
  if(zoneAt(P.x)?.k!='page')return;const z=L.zones[0];
  q.fillStyle='#5a6270';for(const[x,y,s]of NOTE){const X=(z.a+x)*T;if(!seen(X,200))continue;q.save();q.globalAlpha=.75;q.translate(X,(ROWS-y)*T);q.rotate(((x*7)%5-2)*.02);if(flipped())q.scale(-1,1);q.font='700 21px '+TYPE;q.fillText(s,0,0);q.restore()}
  for(const o of L.doodles)if(seen(o.x,190))doodle(q,o)};
function doodle(q,o){
  const on=o.on!=null,a=on?t-o.on:0,r=on?smooth(a*1.25)*240:0,b=calm?0:(Math.floor(t*5)+o.i)%3-1,s=o.s*(on?1+.2*Math.max(0,1-Math.abs(a-.2)*4.5):1);
  if(on){q.globalAlpha=.5*smooth(a*1.4);stamp(q,glow(MOD[o.i%6],150),o.x,o.y,1.25);q.globalAlpha=1}
  q.save();q.translate(o.x,o.y+(on&&!calm?Math.sin(t*2.1+o.i)*7:0));q.rotate(on&&!calm?Math.sin(t*1.6+o.i)*.08:o.r+b*.011);q.scale(s*(on?1:1+b*.006),s);
  if(r<236)q.drawImage(inkSpr(o.k),-110+b*.6,-104,210,190);
  if(on){q.save();q.beginPath();q.arc(o.cx/s,o.cy/s,r,0,TAU);q.clip();q.drawImage(oddSpr(o.k),-110,-104,210,190);q.restore()}q.restore();
}
/* the sheet, while it is still a sheet, and then all the way to a plane. s: how often it has been folded */
const FOLD=[
 ['M-62 -84L62 -84L62 84L-62 84Z'],
 ['M0 -84L62 -20L62 84L-62 84L-62 -20Z','M0 -84L0 -20L62 -20Z M0 -84L0 -20L-62 -20Z'],
 ['M0 -90L62 84L-62 84Z','M0 -90L0 84L34 84Z'],
 ['M128 0L-104 -30L-78 -4Z','M128 0L-78 -4L-84 30Z','M128 0L-78 -4L-112 16Z']];
function sheetArt(q,s,k=1){
  const c=['#ffffff','#e9e6d8','#f6f4ea'];q.lineJoin='round';FOLD[s].forEach((d,i)=>{const p=new Path2D(d);q.strokeStyle='#3b4149';q.lineWidth=4;q.stroke(p);q.fillStyle=s==3?['#eeebde','#d9d4c0','#ffffff'][i]:c[i];q.fill(p);q.save();q.clip(p);q.strokeStyle='#8fbce6';q.lineWidth=1.5;q.beginPath();for(let y=-96;y<96;y+=s==3?9:17){q.moveTo(-130,y+(s==3?-9:0));q.lineTo(130,y+(s==3?6:0))}q.stroke();q.restore()});
}
PROP.lastpage=(q,p)=>{
  if(p.gone)return;const u=p.t!=null?t-p.t:-1,s=p.s||0,up=u<0?0:smooth(u*2.2),pop=p.st?outBack(cl((t-p.st)*4.5,0,1)):1,w=calm?0:Math.sin(t*2.6)*.05;
  q.save();q.translate(p.x,p.y-(s==3?46:92)-up*(s==3?0:34)+(calm?0:Math.sin(t*3)*3*up));q.rotate(s==3?0:w*(1-up*.5));q.scale(.7+.3*pop,.7+.3*pop);sheetArt(q,s);
  if(s<1){/* what is on it */q.globalAlpha=.8;q.drawImage(inkSpr('sun'),-60,-80,80,72);q.drawImage(inkSpr('house'),-22,-16,92,84);q.globalAlpha=1}q.restore();
  if(u<0){/* a stone, so that it doesn't blow away */q.fillStyle='#fff';el(q,p.x-34,p.y-9,25,15);q.fillStyle='#9aa2ac';el(q,p.x-34,p.y-8,21,12);q.fillStyle='#c4cad2';el(q,p.x-40,p.y-12,8,4)}};
/* him, on it */
function drawPlane(q){
  const F=L.plane,a=calm?F.a*.5:F.a;if(F.tr.length>2){q.save();q.setLineDash([12,13]);q.lineCap='round';q.strokeStyle='#4a5260';q.globalAlpha=.6;q.lineWidth=3.4;q.beginPath();F.tr.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();q.restore()}
  q.save();q.translate(P.x,P.y+(calm?0:Math.sin(t*3.2)*3));q.rotate(a);q.save();q.scale(1.12,1.12);sheetArt(q,3);q.restore();
  const w=calm?0:Math.sin(t*9)*.12;guy(q,{...pose(),x:-14,y:-2,vx:0,vy:0,ground:1,step:0,n:0,glide:0,fly:0,spin:Math.sin(t*2)*.12,tilt:.06,face:1,happy:1,wow:F.up?1:0,lx:.5,ly:cl(F.v/600,-.6,.6),ouch:0,inv:0,pose:{arms:[-1.5-w,-1.35+w],legs:[[-14,0],[13,0]],n:0,rot:0}});q.restore();
  const f=Four.b;if(f)bee(q,{...f,on:f.on,s:1.05});
}
