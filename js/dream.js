'use strict';
/* Flower Guy: Maybe's dream.
   She's a seed, and nobody has told her what kind. In here she's all of them.
   The rules are the usual ones: everything floats, you can jump on nothing, and sooner or later you fall. */

/* ================= the rules ================= */
const inDrop=()=>L.drop&&P.x>L.drop[0]&&P.x<L.drop[1]&&P.y>L.drop[2]&&P.y<L.drop[3]+T*4;
/* a step on nothing at all */
const HOPS=3;                                                                         // before he has to land on something
function airhop(){
  if(P.x>L.drop[0]||P.hops<1){if(!SIM&&P.hops<1){Snd.fx.no?.();P.hops=0}return}
  P.hops--;jump(570);P.boost=1;P.air=0;P.boosted=0;if(SIM)return;
  L.hop=t-(L.hopT??-9)<1.5?(L.hop||0)+1:0;L.hopT=t;Snd.fx.hop?.(L.hop);const c=TINT[HUES[L.hop%7]][1];L.hoops.push({x:P.x,y:P.y+4,c,r:58,t:.1});for(let i=0;i<5;i++)bits.push({x:P.x+R(-22,22),y:P.y+R(-4,10),vx:R(-60,60),vy:R(10,90),l:R(.5,1.1),c:pick(['#fff',c]),r:R(4,8),a:0,k:5,g:30});other();
}
/* Maybe tries on another flower */
function other(){const m=npc('maybe');if(!m||t-(m.newAt??-9)<.5)return;m.newAt=t;m.as=((m.as??-1)+1)%WILD.length;const n=L.tried=(L.tried||0)+1,k=WILD[m.as],w=L.named||0;puff(m.x,m.y-70,'#fff',6,140);if(!m.say&&(w<3||w==3&&n>8)){L.named=w+1;m.say=w==3?BUBBLES.dreamall[0]:'I\u2019m '+(/^[aeiou]/.test(k)?'an ':'a ')+k+'!';m.sayT=t;const s=m.say;act(function*(){yield 2.6;if(m.say==s)m.say=null})}}
/* the edges of it, and somewhere soft at the bottom */
function dreamWalls(z,D){
  const x0=z.a*T+30,x1=L.drop[1]-34,top=(ROWS-z.base-27)*T;P.x=cl(P.x,P.x>L.drop[0]&&P.y>L.drop[2]?L.drop[0]+34:x0,x1);if(P.y<top){P.y=top;P.vy=Math.max(0,P.vy)}if(P.ground)P.hops=HOPS;
  if(!D&&P.y>(ROWS-z.floor)*T&&P.vy>0){P.vy=-1080;P.boost=1;P.plant=0;P.hops=HOPS;if(!SIM){Snd.fx.cloud?.();puff(P.x,P.y,'#ffd6f4',16,260);puff(P.x,P.y,'#ffffff',10,200)}}
}
/* how many steps on nothing he has left */
function drawHops(q){if(P.ground||P.fallD||zoneAt(P.x)?.k!='dream'||P.x>L.drop[0])return;for(let i=0;i<HOPS;i++){const a=t*2.6+i/HOPS*TAU,x=P.x+Math.cos(a)*34,y=P.y+5+Math.sin(a)*9,on=i<P.hops;q.globalAlpha=on?1:.3;spark(q,x,y,on?11:6,'#fff');if(on)spark(q,x,y,7,TINT[HUES[i*2]][1])}q.globalAlpha=1}
function stepDream(dt){
  const z=zoneAt(P.x),m=npc('maybe'),on=z?.k=='dream';if(m)m.dream=on&&!m.sleep?1:0;if(!on)return;
  /* the notes that a flower leaves behind when it lands on a piano */
  if(L.drop&&P.fallD){L.cam={y:P.y-sceneV.top-sceneV.h*.32};
    if(!L.fallen){L.fallen=t;Dir.line('falling');Snd.grow(.9);save.stats.dreams=(save.stats.dreams||0)+1}
    if(!calm&&Math.random()<dt*40)bits.push({x:P.x+R(-300,300),y:P.y+R(300,560),vx:0,vy:R(-260,-60),l:R(.6,1.2),c:pick(['#fff','#ffd6f4','#cfe8ff']),r:R(3,8),a:0,k:5,g:0});
    if(P.y>L.drop[3]&&!L.woke){L.woke=1;act(()=>wakeThem(z))}
  }
  for(const h of L.halos)if(!h.got&&Math.abs(h.y-P.y+50)<34&&Math.abs(h.x-P.x)<h.r){h.got=t;Snd.fx.halo?.(L.halos.indexOf(h));gain(5,h.x,h.y);say(P.x,P.y-150,'+5',PINK,1);L.hoops.push({x:h.x,y:h.y,c:'#fff',r:h.r*1.5,t:.1});for(let i=0;i<9;i++)shed(HUES[i%7],1,200);other()}
}

/* ================= getting in, and getting out ================= */
function*doze(z){
  const m=npc('maybe');film(1);P.face=1;if(!St.maybe){St.maybe=1;m.x=P.x-40;m.y=P.y}m.follow=0;while(!wander(m,P.x+78,1/30,150)){m.hop=Math.abs(Math.sin(t*9))*9;yield 1/30}m.hop=0;m.f=-1;m.y=P.y;Snd.fx.yawn?.();yield .5;m.sleep=t;Dir.line('sleepy');yield 1.5;
  const b=L.sleepy={x:m.x,y:m.y-70,r:0,t};Snd.fx.fairy();for(let k=0;k<1;k+=1/46){b.r=10+k*k*330;b.y=m.y-70-k*46;L.zoomK=.09;L.zoom=1+k*2.4;P.y-=k*1.6;P.ground=0;if(!P.puppet)P.puppet=()=>{P.glide=1;P.spin+=.05};yield 1/30}
  L.sleepy=null;m.sleep=0;setDown((z.a+4.5)*T,(ROWS-z.base)*T,{from:2.6,k:.04});m.follow=26;L.sign={t,s:'Maybe\u2019s Dream',c:HUES.map(h=>TINT[h][0])};yield 1.2;film(0);yield 1.6;Dir.line('dream');
}
function*wakeThem(z){
  const m=npc('maybe');film(1);flash=1.4;Snd.fx.boing?.();L.fallen=null;setDown((z.b+7.4)*T,(ROWS-4)*T,{from:1.5});P.fallD=0;P.ouch=.5;P.sq=.6;jolt(.3,.05);m.follow=0;m.dream=0;m.as=null;m.x=P.x+66;m.y=P.y;m.f=-1;m.sleep=t;m.say=null;puff(P.x,P.y,'#ffe9b8',14,220);
  yield 1.2;m.sleep=0;m.hop=16;Snd.fx.jump();yield .12;m.hop=0;yield .5;yield*speak(m,BUBBLES.dreamt);Dir.line('awake');if(growPetal())Snd.fx.power();spill(m.x,m.y-40,8);yield .5;m.follow=30;film(0);
}

/* ================= things to stand on, in a dream ================= */
const dreaming=(b,L,plat,X,Y)=>({
  /* a piano that somebody has unrolled. Every key is one note of whatever is playing */
  keys(dx,top,n){for(let k=0;k<n;k++)plat('key',dx+k*1.04,top+Math.sin(k/n*TAU)*.26,1.04,{n:k,z:0,hit:-9,step(m,dt,on){if(on&&!m.was&&!SIM){m.hit=t;Snd.fx.key?.(m.n);bits.push({x:m.x+m.w/2,y:m.y-20,vx:R(-30,30),vy:R(-190,-120),l:1.1,c:TINT[HUES[m.n%7]][0],r:R(6,10),a:0,k:5,g:40});if(m.n%5==0)other()}m.was=on;m.z+=((on?1:0)-m.z)*Math.min(1,dt*13)}})},
  /* one, two, three */
  flock(dx,len,top,n,v=118){const hops=Math.max(2,Math.round(len/6));for(let k=0;k<n;k++)plat('sheep',dx,top,2.3,{ph:k/n,len:(len-2.3)*T,v,no:k+1,z:0,a:1,h:0,step(m,dt,on){const u=(t*m.v/m.len+m.ph)%1,h=(u*hops)%1;m.x=m.x0+u*m.len;m.h=h;m.z+=((on?1:0)-m.z)*Math.min(1,dt*9);m.y=m.y0-Math.sin(h*Math.PI)*T*1.7+m.z*8;m.a=Math.min(1,u*16,(1-u)*16);m.off=m.a<.4},land(m){if(SIM)return;L.sheep=(L.sheep||0)+1;Snd.fx.baa?.(L.sheep);say(m.x+m.w/2,m.y-116,String(L.sheep),'#fff',1.1);if(L.sheep%3==0)spill(m.x+m.w/2,m.y-20,4)}})},
  /* what comes out of somebody who snores. They get bigger on the way up, and they hold his weight */
  snore(dx,lo,hi,run,n,v=84){const len=Math.hypot(hi-lo,run)*T;for(let k=0;k<n;k++)plat('zee',dx,lo,1.5,{ph:k/n,v,u:0,a:1,step(m){const u=(t*m.v/len+m.ph)%1,x=m.x0+u*run*T+Math.sin(u*8)*26,w=T*(1.25+u*1.6);m.u=u;m.x=x-w/2;m.w=w;m.y=m.y0-u*(hi-lo)*T;m.a=Math.min(1,u*12,(1-u)*12);m.off=m.a<.4}})},
  /* a ring of petals to fall through */
  halo(dx,y,r=1.7){L.halos.push({x:X(dx),y:Y(y),r:r*T})}
});

/* ================= what they look like ================= */
const KEYSPR=()=>spr('pianokey',60,64,q=>{q.translate(30,6);q.fillStyle='#8a6ad0';rrect(q,-25,8,50,46,9);q.fill();q.fillStyle=lin(q,0,44,'#ffffff','#fdf1fb','#d9c8f4');rrect(q,-25,0,50,44,9);q.fill();q.strokeStyle='#ffffff';q.lineWidth=2;q.stroke()});
function dreamPlat(q,m){
  if(m.k=='key'){const k=cl(1-(t-m.hit)*1.6,0,1),c=TINT[HUES[m.n%7]];q.save();q.translate(m.x+m.w/2,m.y+m.z*4);if(k>0){q.globalAlpha=k;stamp(q,glow(c[1],60),0,14);q.globalAlpha=1}q.drawImage(KEYSPR(),-30,-6,60,64);if(k>0){q.globalAlpha=k*.85;q.fillStyle=c[1];rrect(q,-25,0,50,44,9);q.fill();q.globalAlpha=1}if([1,2,4,5,6].includes(m.n%7)){q.fillStyle='#3a2468';rrect(q,-33,-2,16,27,5);q.fill();q.fillStyle='#ffffff30';rrect(q,-31,0,5,20,2.5);q.fill()}q.restore()}
  else if(m.k=='sheep'){q.save();q.globalAlpha=m.a;q.translate(m.x+m.w/2,m.y+30);const j=Math.sin(m.h*Math.PI);q.rotate((.5-m.h)*-.36*j);q.scale(1.42,1.42);q.drawImage(oddSpr('sheep'),-110,-104,210,190);q.restore();q.globalAlpha=1}
  else if(m.k=='zee'){const s=m.w/T;q.save();q.globalAlpha=m.a;q.translate(m.x+m.w/2,m.y);q.rotate(calm?0:Math.sin(t*1.4+m.ph*9)*.07);q.scale(s,s);q.drawImage(zeeSpr(),-34,-8,68,72);q.restore();q.globalAlpha=1}
}
const zeeSpr=()=>spr('zee',68,72,q=>{q.translate(34,8);snip(q,new Path2D('M-24 0L24 0L24 13L-2 40L24 40L24 54L-24 54L-24 41L2 14L-24 14Z'),lin(q,0,54,'#fff3b0','#ffb0d8','#b48aff'),8)},2.4);
/* somebody enormous, fast asleep */
const moonSpr=()=>spr('w3moon',420,420,q=>{q.translate(210,220);q.fillStyle=rad(q,-40,-50,230,'#fffbe0','#ffe9a0','#f7b87a');q.strokeStyle='#fff';q.lineWidth=12;q.beginPath();q.arc(0,0,160,0,TAU);q.stroke();q.fill();q.fillStyle='#f3a86a40';for(const[x,y,r]of[[-96,-30,22],[-60,96,30],[80,-104,16],[110,60,14],[-20,-120,12]])el(q,x,y,r,r*.86);q.fillStyle='#ff9f9f66';el(q,-70,40,28,17);el(q,96,34,24,15);q.strokeStyle='#6a4a2a';q.lineWidth=8;q.lineCap='round';for(const x of[-46,66]){q.beginPath();q.arc(x,-4,25,.25,2.9);q.stroke();for(const a of[.6,1.55,2.5]){q.lineWidth=5;q.beginPath();q.moveTo(x+Math.cos(a)*27,-4+Math.sin(a)*27);q.lineTo(x+Math.cos(a)*39,-4+Math.sin(a)*39);q.stroke()}q.lineWidth=8}
  /* a nightcap, naturally */q.lineJoin='round';const p=new Path2D('M-150 -84C-120 -170 30 -210 128 -110C60 -118 -60 -112 -150 -84Z');snip(q,p,lin(q,-190,-84,'#7a5cf0','#4a2fb0'),11);snip(q,new Path2D('M-160 -72C-90 -112 60 -124 140 -100C152 -96 150 -76 136 -78C60 -98 -80 -86 -148 -50C-164 -44 -174 -64 -160 -72Z'),'#ffffff',4);const s=new Path2D('M96 -134C160 -150 196 -96 184 -40C168 -70 140 -96 108 -108Z');snip(q,s,'#6a48e0',9);snip(q,new Path2D(disc(184,-34,19)),'#fff',4);q.fillStyle='#ffd23a';for(const[x,y]of[[-60,-134],[0,-152],[62,-138]])spark(q,x,y,13,'#ffe27a')},1);
Object.assign(PROP,{
 moon(q,p){const b=calm?0:Math.sin(t*1.3);q.save();q.translate(p.x,p.y+b*5);stamp(q,glow('#ffe9b0',230),0,0,1.3);q.scale(1+b*.012,1-b*.012);q.drawImage(moonSpr(),-210,-220,420,420);q.fillStyle='#8a3f3a';el(q,14,72,17+b*5,20+b*9);q.fillStyle='#d9625a';el(q,14,82+b*4,10+b*3,9);q.restore()},
 fence(q,p){q.save();q.translate(p.x,p.y);q.save();q.translate(0,16);q.scale(1.05,1);q.drawImage(puffSpr(150),-105,-46,210,96);q.restore();for(const y of[-44,-22]){line(q,'#fff',15,-58,y,58,y);line(q,'#ff9ac8',8,-58,y,58,y)}for(const x of[-44,0,44]){line(q,'#fff',16,x,4,x,-62);line(q,'#ffb6dc',9,x,4,x,-62)}q.restore()},
 stairs(q,p){/* they don't go anywhere. She hasn't decided */q.save();q.translate(p.x,p.y);q.rotate(Math.sin(t*.4+p.x)*.06);for(let i=0;i<7;i++){q.fillStyle=i%2?'#ffd6f0':'#cdb6ff';q.strokeStyle='#fff';q.lineWidth=5;rrect(q,-110+i*30,-i*26,58,20,6);q.stroke();q.fill()}q.restore()},
 door(q,p){q.save();q.translate(p.x,p.y);snip(q,new Path2D('M-40 0L-40 -96C-40 -138 40 -138 40 -96L40 0Z'),lin(q,-130,0,'#ff9ac8','#8a5cf0'),10);q.fillStyle='#2b1a5a';q.beginPath();q.moveTo(-28,0);q.lineTo(-28,-94);q.quadraticCurveTo(-26,-122,0,-122);q.quadraticCurveTo(26,-122,28,-94);q.lineTo(28,0);q.fill();for(let i=0;i<9;i++)spark(q,-20+rnd(i)*40,-16-rnd(i*3)*90,2.4+2*Math.sin(t*3+i),'#fff');q.save();q.scale(-.34,1);q.translate(82,0);snip(q,new Path2D('M0 0L0 -96C0 -130 70 -138 80 -96L80 0Z'),'#ffe27a',8);q.fillStyle='#8a5cf0';el(q,64,-52,9,6);q.restore();q.restore()}
});
/* clocks that go off. Nobody asked them to */
function alarm(q,f){const near_=Math.hypot(f.x-P.x,f.y-P.y+50)<240,r=near_&&!calm?Math.sin(t*60)*.16:0;q.save();q.translate(f.x,f.y);q.scale(.92,.92);q.rotate(r+Math.sin(t*2+f.ph)*.08);q.drawImage(oddSpr('clock'),-110,-104,210,190);if(near_){q.strokeStyle='#fff';q.lineWidth=4;q.lineCap='round';for(const s of[-1,1])for(const k of[0,1]){q.beginPath();q.arc(s*24,-34,18+k*9+Math.sin(t*40)*2,s>0?-1.2:Math.PI+.1,s>0?-.1:Math.PI+1.2);q.stroke()}}q.restore()}
/* a ring made of petals, seen from a little above */
function halo(q,h){const k=h.got?(t-h.got)*2:0;if(k>1)return;q.save();q.translate(h.x,h.y);q.globalAlpha=1-k;q.scale(1+k*.7,1+k*.7);for(let i=0;i<14;i++){const a=i/14*TAU+t*.7,x=Math.cos(a)*h.r,y=Math.sin(a)*h.r*.3;q.save();q.translate(x,y);q.rotate(Math.atan2(Math.sin(a)*.5,Math.cos(a))+Math.PI/2);q.scale(.17,.17*(.72+.28*Math.sin(a)));q.drawImage(petalSpr('rose','#fff',HUES[i%7]),-130,-150,260,270);q.restore()}q.restore()}
/* the bubble that he falls into */
function drawSleepy(q){const b=L.sleepy;if(!b||b.r<1)return;q.save();q.translate(b.x,b.y);q.save();q.beginPath();q.arc(0,0,b.r,0,TAU);q.clip();const c=dreamCloth(sceneV),k=b.r*2.3/Math.min(c.width,c.height);q.rotate(t*.6);q.drawImage(c,-c.width*k/2,-c.height*k*(c.width<c.height?.4:.46),c.width*k,c.height*k);q.restore();q.lineWidth=5;q.strokeStyle='#ffffffd8';q.beginPath();q.arc(0,0,b.r,0,TAU);q.stroke();q.fillStyle='#ffffff90';el(q,-b.r*.4,-b.r*.5,b.r*.17,b.r*.1,-.7);for(let i=1;i<4;i++){q.beginPath();q.arc(-b.r*.2-i*6,b.r+i*13,8-i*2,0,TAU);q.strokeStyle='#ffffffb0';q.lineWidth=2.4;q.stroke()}q.restore()}

/* ================= the sky in there ================= */
/* painted small, twice as often as anybody could notice, and blown up until it's soft */
/* every color except the ones that make her think of soup */
const soupless=h=>150+(((h%360)+360)%360)/360*258;
function kaleido(r,w,h){
  const T_=calm?3:t,b=258+Math.sin(T_*.09)*34,D=L?.fallen?1:0,cx=w*.5,cy=h*(w<h?.4:.46),S=Math.hypot(w,h)*.62,g=r.createLinearGradient(0,0,0,h);g.addColorStop(0,`hsl(${b-14} 62% 21%)`);g.addColorStop(.55,`hsl(${b+44} 60% 43%)`);g.addColorStop(1,`hsl(${b+98} 88% 74%)`);r.globalAlpha=1;r.fillStyle=g;r.fillRect(0,0,w,h);
  r.save();r.translate(cx,cy);for(let l=7;l>0;l--){const k=D?((l/7+T_*.35)%1):l/7,n=6+l%3*2,R_=S*Math.pow(k,1.35)*(1+.05*Math.sin(T_*.9+l)),a=T_*(l%2?.09:-.07)+l*.4;r.globalAlpha=(D?.82:.5)*(D?Math.min(1,(1-k)*3):1);for(let i=0;i<n;i++){r.save();r.rotate(a+i/n*TAU);r.fillStyle=`hsl(${soupless(b+l*44+T_*11+(i%2)*18)} 86% ${D?58+l%3*7:52+l*3}%)`;r.beginPath();r.moveTo(0,0);r.bezierCurveTo(-R_*.42,-R_*.34,-R_*.3,-R_*.94,0,-R_);r.bezierCurveTo(R_*.3,-R_*.94,R_*.42,-R_*.34,0,0);r.fill();r.strokeStyle='#ffffff';r.lineWidth=Math.max(.7,R_*.006);r.stroke();r.restore()}}
  r.restore();r.fillStyle='#fff';for(let i=0;i<46;i++){r.globalAlpha=.35+.45*Math.sin(T_*2.2+i*1.7);const s=.5+rnd(i*3)*1.3,y=((rnd(i*7)*h-(D?T_*160*(1+rnd(i)):0))%h+h)%h;r.beginPath();r.arc(rnd(i*5)*w,y,s,0,TAU);r.fill()}r.globalAlpha=1;
}
const dreamCloth=v=>{const k=Math.min(1,360/Math.max(v.w,1)),had=!!spare.dream,c=canvasOf('dream',v.w*k,v.h*k);if(!had||!c.done||(c.n=(c.n||0)+1)%2==0){kaleido(c.getContext('2d'),c.width,c.height);c.done=1}return c};
LOOK['3d']={dirt:'#6a45b8',dirt2:'#8058cc',stone:'#ffc8ec',g:['#ffc4e6','#e676b8','#ff9ed2'],stem:'#4fae8a',leaf:'#6fd0a4'};
ELSE.dream={i:3,li:'3d',track:'dream',roll:1,
 jobs:()=>[
  /* everybody who is waiting to find out what they are, singing in their sleep */
  ()=>strip('bg3dchoir',1500,520,(q,w,h)=>{const f=roll(w,[[1,30,0],[3,20,2]]),y=x=>330+f(x),face=(x,yy,s,c,c2,n)=>{q.save();q.translate(x,yy);q.scale(s,s);line(q,'#3f9f86',13,0,10,-12,110,0,220);for(let i=0;i<n;i++){q.save();q.rotate(i/n*TAU);q.fillStyle=i%2?c:c2;q.strokeStyle='#ffffffb0';q.lineWidth=3;q.beginPath();q.moveTo(-10,-22);q.bezierCurveTo(-34,-58,-24,-92,0,-94);q.bezierCurveTo(24,-92,34,-58,10,-22);q.fill();q.stroke();q.restore()}q.fillStyle='#ffe9a8';el(q,0,0,38,38);q.strokeStyle='#8a5a3a';q.lineWidth=3.6;q.lineCap='round';for(const d of[-15,15]){q.beginPath();q.arc(d,-7,8,.2,2.94);q.stroke()}q.fillStyle='#c4505a';el(q,0,13,7,9);q.fillStyle='#ff9f9f80';el(q,-24,8,7,4.6);el(q,24,8,7,4.6);q.restore()};
   [[120,.9,'#ff8fc4','#ffb6dc',12],[380,1.15,'#ffd24a','#fff0a0',14],[660,.85,'#8ad4ff','#c4ecff',11],[900,1.1,'#ff9a5a','#ffc89a',13],[1180,.95,'#b48aff','#dcc8ff',12],[1390,1.05,'#ff7a9a','#ffb0c4',14]].forEach(([x,s,a,b,n])=>wrap(q,w,x,130,()=>face(0,y(x)-150*s,s,a,b,n)));land(q,w,h,y,'#c98af0','#6a3fb8');daub(q,w,h,y,'#ffffff',130,4);for(let i=0;i<60;i++){const x=rnd(i*3)*w;q.fillStyle=['#ffd6f4','#fff0a8','#c8f4ff'][i%3];el(q,x,y(x)+14+rnd(i*7)*90,3.4,3.4)}},.8)],
 sky(q){const v=sceneV;q.drawImage(dreamCloth(v),0,v.top,v.w,v.h)},
 back(q){
  const v=sceneV,z=L.zones.find(z=>z.k=='dream'),by=(ROWS-z.base)*T,dy=cam.y-by+T*9.4;           // how far above or below her dream's own ground we are
  /* things that she has heard of */
  const kinds=['teapot','house','fish','boat','whale','jelly','moon','clock'];for(let i=0;i<9;i++){const p=.12+rnd(i*7)*.2,W=v.w+420,x=((rnd(i*3)*W-cam.x*p+t*(i%2?6:-5))%W+W)%W-210,y=v.top+((rnd(i*5)*(v.h+300)-dy*p*1.6+Math.sin(t*.5+i)*16)%(v.h+300)+v.h+300)%(v.h+300)-150,s=.62+p*2.2;q.save();q.globalAlpha=.62;q.translate(x,y);q.rotate(Math.sin(t*.32+i*2)*.5);q.scale(i%2?s:-s,s);q.drawImage(oddSpr(kinds[i%8]),-110,-104,210,190);q.restore()}
  const gone=L.fallen?cl(1-(t-L.fallen)*1.1,0,1):1;if(gone<=0)return;q.globalAlpha=gone;
  const c=cache.get('bg3dchoir'),Y=v.top+v.h*(v.h>v.w?.5:.36)-dy*.42;if(c&&Y<v.top+v.h){const off=((cam.x*.34)%c.w+c.w)%c.w;for(let x=-off;x<v.w;x+=c.w)q.drawImage(c,x,Y,c.w+.7,c.h);if(Y+c.h<v.top+v.h){q.fillStyle='#6a3fb8';q.fillRect(0,Y+c.h-2,v.w,v.top+v.h-Y-c.h+4)}}q.globalAlpha=1},
 front(q,v){if(calm)return;/* soft lights, very close */for(let i=0;i<7;i++){const s=1.4+rnd(i)*1.8,X=((i*211-cam.x*1.3+t*12)%(v.w+360)+v.w+360)%(v.w+360)-180,Y=v.top+((i*173-cam.y*1.1-t*20)%(v.h+360)+v.h+360)%(v.h+360)-180;q.globalAlpha=.12;stamp(q,spr('bokeh'+i%3,120,120,k=>{k.fillStyle=['#fffce0','#f4ffb8','#ffe0ea'][i%3];el(k,60,60,54,54)},.5),X,Y,s)}q.globalAlpha=1;
  if(L.fallen){/* the wind */q.lineCap='round';for(let i=0;i<20;i++){const x=rnd(i*3)*v.w,l=60+rnd(i)*150,y=v.top+v.h-((t*(900+rnd(i*5)*700)+rnd(i*7)*1400)%(v.h+400));q.globalAlpha=.3;q.strokeStyle='#fff';q.lineWidth=2+rnd(i)*3;q.beginPath();q.moveTo(x,y);q.lineTo(x,y+l);q.stroke()}q.globalAlpha=1}},
 air(q,v){const k=cl((L.fallen?t-L.fallen:0)-5.6,0,1.6)/1.6;if(k>0){q.globalAlpha=k*k;q.fillStyle='#fff';q.fillRect(-9,v.top-9,v.w+18,v.h+18);q.globalAlpha=1}}
};
