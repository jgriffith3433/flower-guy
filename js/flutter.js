'use strict';
/* Flower Guy: the butterfly effect.
   With wings on, every beat of them sends a ripple out through the garden, and something, somewhere, changes.
   It doesn't change back. Some of it is still there in the next scene. */

const ODD=['sheep','whale','moon','house','teapot','fish','clock','jelly','boat'];
const snip=(q,p,c,w=9,e='#fff')=>{q.lineJoin='round';q.strokeStyle=e;q.lineWidth=w;q.stroke(p);q.fillStyle=c;q.fill(p)};
const smile=(q,x,y,s=1,c='#1e1f21')=>{q.fillStyle=c;el(q,x-6*s,y,2.4*s,2.8*s);el(q,x+6*s,y,2.4*s,2.8*s);q.strokeStyle=c;q.lineWidth=2*s;q.lineCap='round';q.beginPath();q.arc(x,y+3*s,4.4*s,.3,2.84);q.stroke()};
/* small paper wings for things that have no business flying */
const wee=(q,x,y,s,c='#ffe3f2')=>{for(const d of[-1,1]){q.save();q.translate(x,y);q.scale(d*s,s);q.rotate(-.3);snip(q,new Path2D('M0 0C6 -26 34 -30 36 -12C36 0 14 6 0 0Z'),c,5);q.restore()}};
const ODDART={
 sheep(q){wee(q,0,-16,1.05);for(const x of[-16,-6,8,17])line(q,'#3b3440',5,x,14,x+1,30);const p=new Path2D();for(const[x,y,r]of[[-22,0,15],[-12,-13,16],[6,-15,17],[20,-4,16],[12,10,16],[-8,11,17]])p.addPath(new Path2D(`M${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}`));snip(q,p,'#fffaf2');q.fillStyle='#fffaf2';q.fill(p);q.fillStyle='#4a4252';el(q,33,-6,11,13,.2);el(q,24,-15,7,3.6,-.6);q.fillStyle='#fff';el(q,31,-9,3.2,3.6);el(q,38,-8,2.8,3.2);q.fillStyle='#1e1f21';el(q,32,-8.5,1.6,1.8);el(q,38.6,-7.6,1.4,1.6)},
 whale(q){const p=new Path2D('M-66 -4C-70 -30 -86 -30 -90 -40C-76 -44 -64 -36 -58 -26C-54 -38 -44 -46 -32 -44C-34 -34 -44 -24 -52 -14C-30 -44 30 -50 62 -24C84 -6 76 30 40 34C-6 40 -56 30 -66 -4Z');snip(q,p,lin(q,-44,34,'#7fb8ff','#3f6fd6'));q.save();q.clip(p);q.fillStyle='#eaf4ff';q.beginPath();q.ellipse(24,40,70,26,-.1,0,TAU);q.fill();q.strokeStyle='#9cc4f2';q.lineWidth=2.6;for(let i=0;i<7;i++){q.beginPath();q.moveTo(-8+i*11,20);q.lineTo(-4+i*11,38);q.stroke()}q.restore();q.fillStyle='#1e1f21';el(q,50,-6,3.6,4.2);q.strokeStyle='#1e1f21';q.lineWidth=2.4;q.beginPath();q.arc(56,8,10,.7,2.2);q.stroke();q.strokeStyle='#dff0ff';q.lineWidth=5;q.beginPath();q.moveTo(20,-42);q.quadraticCurveTo(18,-60,4,-62);q.moveTo(20,-42);q.quadraticCurveTo(22,-60,36,-62);q.stroke()},
 moon(q){const p=new Path2D('M16 -48C-34 -46 -50 -8 -40 18C-28 46 10 52 34 32C4 32 -14 14 -12 -10C-10 -30 2 -42 16 -48Z');snip(q,p,lin(q,-48,48,'#fff6b8','#ffcf4a'));smile(q,-26,2,.95);snip(q,new Path2D('M-34 -30C-28 -58 6 -72 34 -58L46 -34C30 -46 0 -48 -34 -30Z'),'#8a5cf0',6);snip(q,new Path2D('M46 -34m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0'),'#fff',4)},
 house(q){for(const[x,y,c]of[[-18,-70,'#ff5a8a'],[4,-82,'#ffd23a'],[24,-68,'#5ac8f0']]){line(q,'#ffffffd0',1.8,x,y+14,0,-26);snip(q,new Path2D(`M${x} ${y+17}C${x-20} ${y+6} ${x-16} ${y-18} ${x} ${y-18}C${x+16} ${y-18} ${x+20} ${y+6} ${x} ${y+17}Z`),c,5)}snip(q,new Path2D('M-28 -4L-28 34L28 34L28 -4Z'),'#fff0d8');snip(q,new Path2D('M-36 0L0 -32L36 0Z'),'#e2604a');q.fillStyle='#8a5a3a';q.fillRect(-7,14,14,20);q.fillStyle='#9fdcf5';q.fillRect(-22,6,11,11);q.fillRect(12,6,11,11)},
 teapot(q){snip(q,new Path2D('M-30 -14C-46 6 -34 32 0 32C34 32 46 6 30 -14Z'),lin(q,-20,34,'#ff9fc4','#e0508a'));snip(q,new Path2D('M36 2C54 -2 48 -24 66 -26C60 -8 60 14 34 18Z'),'#f07aa8',6);q.strokeStyle='#fff';q.lineWidth=13;q.beginPath();q.arc(-40,4,15,1.7,4.6);q.stroke();q.strokeStyle='#e0508a';q.lineWidth=6;q.beginPath();q.arc(-40,4,15,1.7,4.6);q.stroke();snip(q,new Path2D('M-24 -16C-20 -30 20 -30 24 -16Z'),'#ffd0e2',6);q.fillStyle='#ffd23a';el(q,0,-30,5,5);smile(q,0,4,1.1)},
 fish(q){snip(q,new Path2D('M44 0C30 -26 -14 -30 -28 -4L-52 -22C-46 -8 -46 8 -52 22L-28 4C-14 30 30 26 44 0Z'),lin(q,-26,26,'#ffb84a','#f0682a'));q.fillStyle='#fff';el(q,24,-6,6.5,7);q.fillStyle='#1e1f21';el(q,25.5,-5,3.2,3.6);q.strokeStyle='#ffffffb0';q.lineWidth=3;for(const x of[-10,0,10]){q.beginPath();q.arc(x-8,0,12,-.8,.8);q.stroke()}snip(q,new Path2D('M10 22L-2 14L-2 30Z M10 22L22 14L22 30Z'),'#e2475a',4)},
 clock(q){wee(q,0,-6,1.1,'#dff0ff');for(const s of[-1,1])snip(q,new Path2D(`M${s*20} -28m-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0`),'#ffd23a',5);snip(q,new Path2D('M0 0m-31 0a31 31 0 1 0 62 0a31 31 0 1 0 -62 0'),'#e2475a');q.fillStyle='#fffdf4';el(q,0,0,23,23);line(q,'#1e1f21',3,0,0,0,-15);line(q,'#1e1f21',3,0,0,11,6);q.fillStyle='#1e1f21';for(let i=0;i<12;i++)el(q,Math.sin(i/12*TAU)*19,Math.cos(i/12*TAU)*19,1.3,1.3)},
 jelly(q){for(let i=0;i<6;i++){q.strokeStyle=MOD[i%6];q.lineWidth=3.6;q.beginPath();q.moveTo(-26+i*10.4,2);q.bezierCurveTo(-34+i*10.4,20,-14+i*10.4,30,-26+i*10.4,52);q.stroke()}snip(q,new Path2D('M-40 4C-40 -46 40 -46 40 4C32 -4 24 -4 20 4C14 -4 6 -4 0 4C-6 -4 -14 -4 -20 4C-24 -4 -32 -4 -40 4Z'),lin(q,-36,6,'#e0b8ff','#9a5cf0'));smile(q,0,-14,1.05)},
 boat(q){snip(q,new Path2D('M-46 4L46 4L28 28L-28 28Z'),'#fdfcf4');snip(q,new Path2D('M0 -40L30 4L-30 4Z'),'#eaf0f8');line(q,'#b9c6d8',2,0,-40,0,4);line(q,'#b9c6d8',2,-28,28,0,4,28,28);smile(q,0,15,.8)}
};
const oddSpr=k=>spr('odd'+k,210,190,q=>{q.translate(110,104);ODDART[k](q)});
/* ================= the wings ================= */
function fairy(q,s,fl,a=1){
  q.save();q.globalAlpha*=a;q.globalCompositeOperation='lighter';q.globalAlpha*=.42;stamp(q,glow('#ffc8f4',90),0,-6,1.05);q.globalAlpha=a;q.globalCompositeOperation='source-over';
  for(const d of[-1,1])for(const[p,r,k]of[[new Path2D('M0 0C4 -46 40 -74 58 -52C70 -34 40 -4 0 0Z'),-.05,1],[new Path2D('M0 0C26 4 50 20 38 40C26 54 6 28 0 0Z'),.06,.86]]){q.save();q.scale(d*(.35+.65*fl)*s,s);q.rotate(r-.12*(1-fl));const g=q.createLinearGradient(0,0,54,-40*k);g.addColorStop(0,'#ffffffe0');g.addColorStop(.4,'#ffc4eec0');g.addColorStop(.75,'#b8d8ffb0');g.addColorStop(1,'#d8fff0a0');q.fillStyle=g;q.fill(p);q.strokeStyle='#ffffffe8';q.lineWidth=2.2/s;q.stroke(p);q.lineWidth=1/s;q.globalAlpha=a*.7;q.clip(p);q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(24,-20*k,46,-46*(k<1?-.7:1));q.moveTo(0,0);q.quadraticCurveTo(26,-10*k,54,-30*(k<1?-.4:1));q.stroke();q.restore()}
  q.restore();
}
const spark=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,d=i%2?r*.28:r;q[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d)}q.closePath();q.fill()};

/* ================= the effect ================= */
/* the colors the world goes, one after another. Near neighbors would hardly show, and opposites would turn to mud on the way */
const HUEWAY=[205,292,328,268,186,312,42,250,338,160];
function flap(){
  if(SIM)return;P.beat=t;L.flaps=(L.flaps||0)+1;save.stats.flaps=(save.stats.flaps||0)+1;Snd.fx.flap(L.flaps);
  for(let i=0;i<5;i++)bits.push({x:P.x+R(-26,26),y:P.y-R(20,90),vx:R(-70,70)-P.vx*.2,vy:R(-30,90),l:R(.6,1.3),c:pick(['#fff','#ffd6f4','#cfe8ff','#fff3a8']),r:R(4,8),a:0,k:5,g:60});
  if(t-(L.rippleAt??-9)<.5)return;L.rippleAt=t;const n=L.changes=(L.changes||0)+1;L.ripples.push({x:P.x,y:P.y-50,t:0,n,c:TINT[HUES[n%7]][1]});L.hue=HUEWAY[n%HUEWAY.length];
  if(n%2==0||n<3)strange()
}
/* something that wasn't there before */
function strange(k,far){
  const o=L.odd,v=sceneV,kinds=ODD.filter(x=>!o.some(y=>y.k==x));k??=(kinds.length?kinds:ODD)[Math.floor(Math.random()*(kinds.length||ODD.length))];if(o.length>13)return;
  const p=R(.34,.62),sx=far??R(.36,.98)*v.w,sy=R(.08,.4)*v.h;o.push({k,p,x:cam.x*p+sx,y:v.top+sy+cam.y*.4,t0:t,s:R(.62,1.02)*(k=='whale'?1.35:1),n:o.length,vx:k=='whale'?-9:R(-6,6)});
  save.odd=[...new Set([k,...(save.odd||[])])].slice(0,5);
}
function stepFlutter(dt){
  for(const r of L.ripples){const a=r.t*900;r.t+=dt;const b=r.t*900;
    for(const f of L.decor){const d=Math.hypot(f.x-r.x,f.y-r.y);if(d<a||d>=b||FL[f.k].lamp)continue;if(!f.on)openFlower(f);f.k=pick(WILD);f.s=Math.min(2.5,f.s*R(1.25,1.7));f.b=.05;puff(f.x,f.y-40,'#fff',2,70)}
    for(const f of L.foes)if(!f.dead&&!f.in&&f.kind!='bag'&&!f.bossy){const d=Math.hypot(f.x-r.x,f.y-r.y);if(d>=a&&d<b&&d<T*9)kill(f)}}
  /* butterflies are curious: stand still, and one of them comes to have a look */
  for(const b of L.flies){b.hx??=b.x;b.hy??=b.y;const near_=!(P.fly>0)&&b.off<=0&&Math.abs(b.hx-P.x)<T*8&&Math.abs(b.hy-P.y)<T*9&&mode=='play',gx=near_&&P.ground?P.x:b.hx,gy=near_&&P.ground?P.y-P.h-20:b.hy,d=Math.hypot(gx-b.x,gy-b.y);if(d>3){const m=Math.min(d,(near_?88:200)*dt);b.x+=(gx-b.x)/d*m;b.y+=(gy-b.y)/d*m}}
  if(L.ripples.length)L.ripples=L.ripples.filter(r=>r.t<1.15);
  L.dream+=((P.fly>0?1:L.changes?.42:0)-L.dream)*Math.min(1,dt*1.6);if(L.hue!=null){const a=L.hueNow??205;let e=((L.hue-a)%360+540)%360-180;L.hueNow=a+e*Math.min(1,dt*2.4)}
  if(P.fly>0&&!calm&&Math.random()<dt*34)bits.push({x:P.x+R(-30,30)-P.face*16,y:P.y-R(10,100),vx:R(-30,30),vy:R(10,60),l:R(.5,1.4),c:pick(['#fff','#ffd6f4','#cfe8ff','#fff3a8']),r:R(3,7),a:0,k:5,g:30});
}
/* a cloud that's fast asleep. It doesn't mind being landed on */
const puffSpr=w=>spr('puff'+Math.round(w),w+60,96,q=>{q.translate(w/2+30,46);const p=new Path2D(),n=Math.max(4,Math.round(w/30));for(let i=0;i<=n;i++){const x=lerp(-w/2+12,w/2-12,i/n),r=20+9*Math.sin(i/n*Math.PI)+(i%2?5:0),y=2-(i%2?6:0);p.addPath(new Path2D(`M${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}`))}snip(q,p,'#ffffff',12);q.fillStyle=lin(q,-26,30,'#ffffff','#e6f0ff','#ffd9ee');q.fill(p);q.strokeStyle='#7f8fb8';q.lineWidth=2.4;q.lineCap='round';for(const x of[-13,13]){q.beginPath();q.arc(x,0,5,.3,2.84);q.stroke()}q.fillStyle='#ff9fc880';el(q,-24,7,6,4);el(q,24,7,6,4);q.beginPath();q.arc(0,7,3.4,.2,2.94);q.stroke()});
const WILD=['daisy','poppy','tulip','cornflower','buttercup','iris','sunflower','cosmos','foxglove','lavender','moonflower','waterlily','primrose'];
/* behind the stage: everything that has changed its mind about being on the ground */
function drawOdd(q,v){
  for(const o of L.odd){const x=o.x-cam.x*o.p+(t-o.t0)*o.vx,w=v.w+260,X=((x+130)%w+w)%w-130,y=o.y-cam.y*.4+Math.sin(t*.9+o.n*2)*10,k=outBack(cl((t-o.t0)*1.8,0,1))*o.s;if(k<=0)continue;q.save();q.translate(X,y);line(q,'#ffffff66',1.6,0,-60*k,Math.sin(t*.5+o.n)*6,-900);q.rotate(Math.sin(t*.8+o.n)*.07);q.scale(o.vx<0&&o.k!='whale'?-k:o.k=='whale'?-k:k,k);q.drawImage(oddSpr(o.k),-110,-104,210,190);q.restore()}
}
/* over the stage, under him: the colors of everything lean a little further every time */
function drawDream(q,v){
  const d=L.dream;if(d<.02)return;q.save();const h=((L.hueNow??205)%360+360)%360;q.globalCompositeOperation='color';q.globalAlpha=d*.6;q.fillStyle=`hsl(${h} 92% 62%)`;q.fillRect(-9,v.top-9,v.w+18,v.h+18);q.globalCompositeOperation='screen';q.globalAlpha=d*.5;const g=q.createLinearGradient(0,v.top,0,v.top+v.h);g.addColorStop(0,`hsl(${(h+40)%360} 70% 42%)`);g.addColorStop(.55,'#00000000');g.addColorStop(1,`hsl(${(h+300)%360} 70% 34%)`);q.fillStyle=g;q.fillRect(-9,v.top-9,v.w+18,v.h+18);q.restore();
  if(!calm)for(let i=0;i<22;i++){const k=(t*.09*(1+rnd(i))+rnd(i*7))%1,x=((rnd(i*3)*v.w+Math.sin(t*.7+i)*40-cam.x*.12)%(v.w+40)+v.w+40)%(v.w+40)-20,y=v.top+v.h*(1-k);q.globalAlpha=d*Math.sin(k*Math.PI)*(.5+.5*Math.sin(t*5+i));spark(q,x,y,3+rnd(i*5)*7,'#fff')}q.globalAlpha=1;
}
function drawRipples(q){for(const r of L.ripples){const k=r.t/1.15;q.globalAlpha=(1-k)*.9;for(const[w,c,o]of[[10,r.c,0],[3,'#fff',-9]]){q.strokeStyle=c;q.lineWidth=w*(1-k*.6);q.beginPath();q.arc(r.x,r.y,Math.max(1,r.t*900+o),0,TAU);q.stroke()}}q.globalAlpha=1}
