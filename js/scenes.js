'use strict';
/* Flower Guy: the places. Each scene has a far, a middle and a near background that move at
   different speeds, the play area, and something out of focus right in front of the camera. */

/* ---------- long pictures that repeat sideways without a seam ---------- */
/* Air: the further away something is, the more of the sky is in front of it. This is what keeps the eye on the path.
   [colour of the air, how much of it] */
const AIR={bg0far:['#cfe7e2',.5],bg0mid:['#cfe6d0',.36],bg0near:['#b9dca4',.2],bg1far:['#b7c9c2',.5],bg1mid:['#a3bcb2',.42],bg1near:['#7f9f92',.3],bg2far:['#f0b48e',.4],bg2mid:['#e0a07c',.4],bg2near:['#b9705e',.26],
  bg1sfar:['#e6f4b4',.42],bg1smid:['#cde893',.42],bg1snear:['#8fcb68',.3],
  bg3earth:['#241a22',.55],bg3root:['#241a22',.34],bg4wall:['#2b2e36',.45],bg4mid:['#2b2e36',.5],bg5far:['#ffffff',.36],bg5mid:['#ffffff',.26],bg6far:['#2c3c76',.42],bg6mid:['#1b2853',.42]};
const hazed=(key,c)=>{const a=AIR[key];return a?mix(c,a[0],a[1]):c};                    // what is under a layer has the same air in front of it
const strip=(key,w,h,paint,dens=1)=>spr(key,w,h,(q)=>{paint(q,w,h);const a=AIR[key];if(a){q.globalAlpha=a[1];q.globalCompositeOperation='source-atop';q.fillStyle=a[0];q.fillRect(-2,-2,w+4,h+4);q.globalCompositeOperation='source-over';q.globalAlpha=1}},dens);
/* draw something at x, and again at the other end if it crosses the edge */
const wrap=(q,w,x,half,f)=>{for(const d of[0,-w,w]){if(x+d+half<0||x+d-half>w)continue;q.save();q.translate(x+d,0);f();q.restore()}};
/* a rolling line that meets itself at the ends: list of [waves across the strip, height, shift] */
const roll=(w,ks)=>x=>ks.reduce((s,[k,a,o])=>s+a*Math.sin(TAU*k*x/w+o),0);
const land=(q,w,h,f,...cols)=>{let top=h;for(let x=0;x<=w;x+=20)top=Math.min(top,f(x));
  /* one quiet edge, a little lighter than the rest */
  const edge=()=>{q.beginPath();for(let x=-16;x<=w+16;x+=8)q.lineTo(x,f(x))};q.lineJoin='round';q.strokeStyle=hem(cols[0]);q.lineWidth=7;edge();q.stroke();
  q.fillStyle=lin(q,top,h,...cols);edge();q.lineTo(w+16,h);q.lineTo(-16,h);q.fill()};
/* the edge of the paper, in whatever light there is. White edges are only for things that matter: him, his friends, and whatever he can pick up */
const lum=c=>[1,3,5].reduce((a,i,k)=>a+parseInt(c.slice(i,i+2),16)/255*[.3,.59,.11][k],0),hem=c=>mix(c.slice(0,7),'#ffffff',lerp(.05,.2,Math.min(1,lum(c)*1.4)));
/* loose brush marks so that flat colour looks painted */
const daub=(q,w,h,f,c,n,seed,len=26)=>{q.lineCap='round';n*=.3;for(let i=0;i<n;i++){const x=rnd(seed+i)*w,y=f(x)+8+rnd(seed+i*3)*(h-f(x));q.strokeStyle=c;q.globalAlpha=.05+rnd(seed+i*7)*.1;q.lineWidth=2+rnd(seed+i*5)*5;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+len*.5,y-4+rnd(i)*8,x+len,y+rnd(i+3)*5);q.stroke()}q.globalAlpha=1};
const leafy=(q,x,y,r,c,n,seed)=>{q.fillStyle=hem(c[0]);for(const[dx,dy,k]of[[0,r*.12,1],[-r*.09,-r*.08,.84]])for(let j=0;j<n;j++){const a=rnd(seed+j)*TAU,d=Math.sqrt(rnd(seed+j+50))*r*.82*k,e=2.4+r*.045;el(q,x+dx+Math.cos(a)*d*1.12,y+dy+Math.sin(a)*d*.86,r*(.26+rnd(seed+j+9)*.24)*k+e,r*(.24+rnd(seed+j+3)*.2)*k+e)}
  for(const[col,dx,dy,k]of[[c[1],0,r*.12,1],[c[0],-r*.09,-r*.08,.84]])for(let j=0;j<n;j++){const a=rnd(seed+j)*TAU,d=Math.sqrt(rnd(seed+j+50))*r*.82*k;q.fillStyle=col;el(q,x+dx+Math.cos(a)*d*1.12,y+dy+Math.sin(a)*d*.86,r*(.26+rnd(seed+j+9)*.24)*k,r*(.24+rnd(seed+j+3)*.2)*k)}
  q.fillStyle='#ffffff10';for(let j=0;j<n*.5;j++){const a=rnd(seed+j*3)*TAU,d=Math.sqrt(rnd(seed+j+80))*r*.8;el(q,x-r*.14+Math.cos(a)*d,y-r*.2+Math.sin(a)*d*.75,r*.07,r*.05)}};
const trunk=(q,x,y,h,w,c)=>{q.fillStyle=c;q.strokeStyle=hem(c);q.lineWidth=5+w*.12;q.lineJoin='round';q.beginPath();q.moveTo(x-w,y+4);q.quadraticCurveTo(x-w*.4,y-h*.4,x-w*1.3,y-h);q.lineTo(x-w*.5,y-h);q.lineTo(x+w*.1,y-h*.72);q.lineTo(x+w*.9,y-h*1.04);q.lineTo(x+w*1.4,y-h);q.quadraticCurveTo(x+w*.5,y-h*.4,x+w,y+4);q.stroke();q.fill()};
const oak=(q,x,y,s,c,seed)=>{trunk(q,x,y,86*s,9*s,c[2]);leafy(q,x,y-120*s,64*s,c,22,seed)};
const fir=(q,x,y,s,c)=>{q.strokeStyle=hem(c[0]);q.lineJoin='round';q.lineWidth=4+4*s;q.strokeRect(x-4*s,y-26*s,8*s,30*s);for(let k=0;k<6;k++){const yy=y-176*s+k*27*s,w=(18+k*11)*s;q.beginPath();q.moveTo(x,yy-32*s);q.quadraticCurveTo(x+w*.4,yy,x+w,yy+15*s);q.quadraticCurveTo(x,yy+25*s,x-w,yy+15*s);q.quadraticCurveTo(x-w*.4,yy,x,yy-32*s);q.stroke()}q.fillStyle=c[2];q.fillRect(x-4*s,y-26*s,8*s,30*s);for(let k=0;k<6;k++){const yy=y-176*s+k*27*s,w=(18+k*11)*s;q.fillStyle=k%2?c[0]:c[1];q.beginPath();q.moveTo(x,yy-32*s);q.quadraticCurveTo(x+w*.4,yy,x+w,yy+15*s);q.quadraticCurveTo(x,yy+25*s,x-w,yy+15*s);q.quadraticCurveTo(x-w*.4,yy,x,yy-32*s);q.fill()}};
const willow=(q,x,y,s,c,seed)=>{trunk(q,x,y,100*s,10*s,c[2]);leafy(q,x,y-140*s,58*s,c,18,seed);q.lineCap='round';for(let i=0;i<20;i++){const a=(i/19-.5)*150*s,h=(70+rnd(seed+i)*85)*s*(1-Math.abs(i/19-.5)*.5);q.strokeStyle=i%2?c[0]:c[1];q.lineWidth=(3+rnd(i)*4)*s;q.beginPath();q.moveTo(x+a*.7,y-158*s+Math.abs(a)*.3);q.quadraticCurveTo(x+a*1.05,y-120*s,x+a*1.1+(rnd(i+seed)-.5)*12*s,y-140*s+h);q.stroke()}};
const reedTuft=(q,x,y,s,c,seed,n=9)=>{q.lineCap='round';for(let i=0;i<n;i++){const d=(i-n/2)*7*s+rnd(seed+i)*6,h=(60+rnd(seed+i*3)*70)*s,b=(rnd(seed+i*5)-.5)*34*s;line(q,c[i%2],(2.4+rnd(i)*2)*s,x+d,y,x+d+b*.2,y-h*.6,x+d+b,y-h);if(i%3==0){q.save();q.translate(x+d+b*.8,y-h*.94);q.rotate(b*.006);q.fillStyle=c[2];rrect(q,-3.6*s,-16*s,7.2*s,28*s,3.4*s);q.fill();line(q,c[2],1.6*s,0,-16*s,0,-26*s);q.restore()}}};
const cloudSpr=(li,i,c)=>spr('bg'+li+'cloud'+i,280,130,q=>{const p=new Path2D();for(let k=0;k<7;k++){const e=1-Math.abs(k-3)/4;p.addPath(new Path2D(disc(52+k*29,88-e*30*(.55+rnd(k+i*9)*.6),20+e*20+rnd(k*3+i)*5)))}q.shadowColor='#00000014';q.shadowBlur=9;q.shadowOffsetY=5;snip(q,p,mix(c[0],c[1],.3),6);q.shadowColor='#0000';q.fillStyle=lin(q,20,118,...c);q.fill(p)},1);

/* ---------- camera ---------- */
let sceneV={w:900,h:576,top:0};
function pan(q,c,p,y,lift=p){if(!c)return;
  const off=((cam.x*p)%c.w+c.w)%c.w,Y=y-cam.y*lift;if(Y>sceneV.top+sceneV.h)return;
  for(let x=-off;x<sceneV.w;x+=c.w)q.drawImage(c,x,Y,c.w+.7,c.h);
}
/* where a thing in a layer is on the screen */
const along=(x,w,p)=>{const o=((x-cam.x*p)%w+w)%w;return o>w-260?o-w:o};
const under=(q,y,c)=>{const v=sceneV;if(y<v.top+v.h){q.fillStyle=c;q.fillRect(0,y,v.w,v.top+v.h-y+2)}};
const fillSky=(q,...c)=>{const v=sceneV;q.fillStyle=lin(q,v.top,11*T,...c);q.fillRect(0,v.top,v.w,v.h)};
const drift=(q,li,cols,n,sp,p,y0,span)=>{const v=sceneV;for(let i=0;i<n;i++){const s=.6+rnd(i+li)*.8,W=n*340,x=((i*340+rnd(i)*120-cam.x*p-t*sp)%W+W)%W-300;q.drawImage(cloudSpr(li,i%3,cols),x,y0+(i*71)%span-cam.y*p*.5,280*s,130*s)}};
const rays=(q,x,y,c,n=12,len=1500)=>{if(calm)return;q.save();q.translate(x,y);q.rotate(t*.035);q.fillStyle=c;ring(q,n,0,()=>{poly(q,-6,0,-len*.085,-len,len*.085,-len,6,0);q.fill()});q.restore()};

/* it's on a stick, like everybody's */
const sunSpr=()=>spr('papersun',170,170,q=>{q.translate(85,85);const p=new Path2D();for(let i=0;i<=28;i++){const a=i/28*TAU,r=i%2?62:47;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();q.shadowColor='#00000030';q.shadowBlur=8;q.shadowOffsetY=4;snip(q,p,lin(q,-60,60,'#ffe27a','#ffb02e'),10)});
const paperSun=(q,x,y,s,wow)=>{q.save();q.translate(x,y);q.scale(s,s);q.save();q.rotate(calm?0:t*.12);q.drawImage(sunSpr(),-85,-85,170,170);q.restore();q.fillStyle='#ffd34a';el(q,0,0,39,39);q.strokeStyle='#8a5a10';q.lineWidth=3.4;q.lineCap='round';for(const k of[-1,1]){q.beginPath();if(wow){q.moveTo(k*13-7,-9);q.lineTo(k*13+6,-3);q.lineTo(k*13-7,3)}else q.arc(k*13,-3,6,.2,2.9);q.stroke()}q.beginPath();if(wow)q.arc(0,17,7,0,TAU);else q.arc(0,6,11,.4,2.74);q.stroke();q.restore()};

/* a meadow painted on a cloth, for the studio and for the stage */
const meadowCloth=(q,w,h)=>{/* a painted meadow. From close up you can see the brush. */
   q.fillStyle=lin(q,0,420,'#6fb6dc','#a9d8e4','#e8efc8');q.fillRect(0,0,w,h);for(let i=0;i<220;i++){q.strokeStyle=['#ffffff','#5aa3cf','#bfe3ea'][i%3];q.globalAlpha=.09;q.lineWidth=6+rnd(i)*10;q.lineCap='round';const x=rnd(i*3)*w,y=rnd(i*7)*400;q.beginPath();q.moveTo(x,y);q.lineTo(x+60+rnd(i)*70,y+rnd(i*5)*8-4);q.stroke()}q.globalAlpha=1;
   q.save();q.translate(980,130);q.fillStyle='#ffd34a';for(let i=0;i<14;i++){q.save();q.rotate(i/14*TAU);poly(q,-9,-60,0,-92,9,-60);q.fill();q.restore()}el(q,0,0,54,54);q.fillStyle='#8a5a10';el(q,-17,-8,5,6);el(q,17,-8,5,6);line(q,'#8a5a10',4,-18,14,0,30,18,14);q.restore();
   q.fillStyle='#fff';for(const[x,y,k]of[[180,120,1],[520,90,1.3],[770,190,.9]])for(const[a,b,r]of[[-40,6,26],[0,-10,36],[40,6,26],[0,14,30]])el(q,x+a*k,y+b*k,r*k,r*.7*k);
   for(const[o,c,d]of[[330,'#9bcf8a','#86bd78'],[400,'#74b862','#5fa350'],[470,'#5a9f48','#4a8a3c']]){const f=roll(w,[[2,30,o],[3,16,o*2]]);q.fillStyle=c;q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=12)q.lineTo(x,o+f(x));q.lineTo(w,h);q.fill();daub(q,w,h,x=>o+f(x),d,60,o,60);for(let i=0;i<5;i++){const x=rnd(i+o)*w,y=o+f(x);q.fillStyle='#7a5434';q.fillRect(x-5,y-44,10,48);q.fillStyle=d;q.beginPath();for(let k=0;k<=9;k++){const a=k/9*TAU,r=k%2?34:42;q.lineTo(x+Math.cos(a)*r,y-66+Math.sin(a)*r)}q.fill()}}
   /* creases, and a coffee stain */q.strokeStyle='#00000014';q.lineWidth=3;for(const x of[310,640,940]){q.beginPath();q.moveTo(x,0);q.quadraticCurveTo(x+8,h/2,x-4,h);q.stroke()}q.strokeStyle='#6b3a1a30';q.lineWidth=5;q.beginPath();q.arc(1130,330,26,.2,6);q.stroke()};

/* ================= the seven places ================= */
const PLACE=[
{ /* ---------------- 1. the meadow ---------------- */
 jobs:()=>[
  ()=>strip('bg0far',1800,300,(q,w,h)=>{const f=roll(w,[[2,26,0],[5,12,2],[9,5,1]]),y=x=>120+f(x);land(q,w,h,y,'#a9cfc4','#8fc0a4');for(let i=0;i<18;i++){const x=rnd(i)*w;wrap(q,w,x,40,()=>{const b=y(x);q.fillStyle=i%2?'#93bfb0':'#86b4a2';el(q,0,b-4,10+rnd(i*3)*14,8+rnd(i*5)*9)})}
   const by=y(520);q.fillStyle='#f4efe4';q.fillRect(492,by-34,62,38);q.fillStyle='#c9745e';poly(q,484,by-32,523,by-62,562,by-32);q.fill();q.fillStyle='#8a5a4c';q.fillRect(540,by-62,9,20);q.fillStyle='#7a8f96';q.fillRect(502,by-22,12,12);q.fillRect(530,by-22,12,26);
   const my=y(1240);q.fillStyle='#f0ead8';poly(q,1222,my+6,1228,my-76,1252,my-76,1258,my+6);q.fill();q.fillStyle='#b9604e';poly(q,1224,my-74,1240,my-96,1256,my-74);q.fill();q.fillStyle='#7a6a5a';q.fillRect(1235,my-16,10,22)}),
  ()=>strip('bg0mid',1700,380,(q,w,h)=>{const f=roll(w,[[2,34,1],[3,20,3],[8,6,0]]),y=x=>140+f(x);land(q,w,h,y,'#8cc182','#6aa862');
   q.save();q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=8)q.lineTo(x,y(x));q.lineTo(w,h);q.clip();
   for(const[x,k,c]of[[260,150,'#e3cf6a'],[900,190,'#b8d66e'],[1390,150,'#d8b25c']]){q.fillStyle=c+'70';q.beginPath();q.ellipse(x,y(x)+70,k,46,-.06,0,TAU);q.fill();q.strokeStyle='#5f8f4a1c';q.lineWidth=3;for(let i=-3;i<4;i++){q.beginPath();q.moveTo(x+i*k/7,y(x)+28);q.quadraticCurveTo(x+i*k/5.2,y(x)+70,x+i*k/4.4,y(x)+118);q.stroke()}}q.restore();
   daub(q,w,h,y,'#ffffff',90,3);
   for(let i=0;i<10;i++){const x=rnd(i+20)*w,s=.42+rnd(i*3)*.2;wrap(q,w,x,60,()=>{const c=['#7db56c','#5d9a55','#6f6a4a'];rnd(i*7)>.65?fir(q,0,y(x)+10,s*.8,c):oak(q,0,y(x)+10,s,c,i)})}
   }),
  ()=>strip('bg0near',2000,480,(q,w,h)=>{const f=roll(w,[[1,24,0],[3,26,2],[7,8,1]]),y=x=>240+f(x);land(q,w,h,y,'#63a550','#3f7f3c');daub(q,w,h,y,'#d8f0a0',150,9);
   for(const[x,s,k]of[[120,1,0],[620,.8,1],[1090,1.1,0],[1600,1,0]])wrap(q,w,x,110,()=>{const c=['#68ad4e','#428a3c','#5b4028'];k?fir(q,0,y(x)+14,s,c):oak(q,0,y(x)+14,s,c,x)});
   for(const x of[1450]){q.fillStyle=lin(q,y(x)-40,y(x)+6,'#f0cf6c','#c2963a');el(q,x,y(x)-10,26,22);q.strokeStyle='#a87a2a80';q.lineWidth=2;for(let r=6;r<22;r+=6){q.beginPath();q.arc(x,y(x)-10,r,.4,5.6);q.stroke()}}
   for(let i=0;i<24;i++){const x=rnd(i+300)*w,b=y(x)+20+rnd(i*7)*70;q.fillStyle=['#fff','#ffd84a','#ff7a8a','#b9a0ff'][i%4];el(q,x,b,2.4,2.4)}})],
 sky(q){const v=sceneV;fillSky(q,'#48a6da','#a5dcec','#fdf3cf');const x=v.w*.74-cam.x*.01,y=2.4*T+v.top*.45;stamp(q,glow('#ffe58a',230),x,y);rays(q,x,y,'#fff6cf08');line(q,'#fff',12,x,y,x+12,9.6*T);line(q,'#c9985a',6.5,x,y,x+12,9.6*T);paperSun(q,x,y,1);
  drift(q,0,['#ffffff','#dcecf5'],4,6,.05,v.top*.5+16,150);
  /* a balloon, going nowhere in particular */
  {const X=((v.w*.4+t*7-cam.x*.06)%(v.w+260)+v.w+260)%(v.w+260)-130,Y=1.7*T+v.top*.3+Math.sin(t*.4)*10-cam.y*.05;q.save();q.translate(X,Y);snip(q,new Path2D('M0 -44C-34 -44 -34 6 -7 20L7 20C34 6 34 -44 0 -44Z'),'#fff',8);for(let i=0;i<6;i++){q.fillStyle=i%2?'#fff':'#ff8fa8';q.beginPath();q.moveTo(0,-44);q.bezierCurveTo(-34+i*13.6,-44,-34+i*13.6,6,-7+i*2.8,20);q.lineTo(-7+(i+1)*2.4,20);q.bezierCurveTo(-34+(i+1)*13.6,6,-34+(i+1)*13.6,-44,0,-44);q.fill()}line(q,'#8a6a4a',1.2,-6,20,-5,30);line(q,'#8a6a4a',1.2,6,20,5,30);q.fillStyle='#b98a50';rrect(q,-7,29,14,10,2);q.fill();q.restore()}
  if(!calm)for(let i=0;i<3;i++){const X=((i*90+t*24-cam.x*.08)%(v.w+500)+v.w+500)%(v.w+500)-200,Y=v.top*.4+90+i%3*22+Math.sin(t+i)*8,b=Math.sin(t*6+i)*5;q.strokeStyle='#4a5a6a90';q.lineWidth=2;q.lineCap='round';q.beginPath();q.moveTo(X-8,Y-b);q.quadraticCurveTo(X-3,Y-3,X,Y);q.quadraticCurveTo(X+3,Y-3,X+8,Y-b);q.stroke()}},
 back(q){
  const a=cache.get('bg0far'),b=cache.get('bg0mid'),c=cache.get('bg0near');pan(q,a,.09,290);
  {const x=along(1240,1800,.09),y=290-cam.y*.09+120+roll(1800,[[2,26,0],[5,12,2],[9,5,1]])(1240)-78;q.save();q.translate(x,y);q.rotate(calm?.4:t*.5);for(let i=0;i<4;i++){q.rotate(TAU/4);q.fillStyle='#fffaf0';q.fillRect(-2,-46,4,46);q.fillStyle='#ffffffb0';q.fillRect(2,-46,10,34)}q.restore()}
  pan(q,b,.21,270);pan(q,c,.42,230);under(q,230+478-cam.y*.42,hazed('bg0near','#3f7f3c'));
  const y=x=>240+roll(2000,[[1,24,0],[3,26,2],[7,8,1]])(x);
  for(const[x,s]of[[330,.8],[1265,1.1]]){const X=along(x,2000,.42);if(X>-60&&X<sceneV.w+60)sheep(q,X,230-cam.y*.42+y(x)+30,s*1.1,P&&Math.abs(X-(P.x-cam.x))<170)}},
 spot:{p:.42,at:158,y:()=>424-cam.y*.42,draw(q,o){q.fillStyle=lin(q,-50,0,'#f0cf6c','#c2963a');el(q,26,-18,30,26);q.strokeStyle='#a87a2a80';q.lineWidth=2;for(let r=7;r<26;r+=7){q.beginPath();q.arc(26,-18,r,.4,5.6);q.stroke()}chair(q);q.save();q.translate(0,-27);director(q,{...o,mega:1});q.restore()}},
 front:[['b',1.45,240,170,(q,w,h)=>{for(let i=0;i<34;i++){const x=20+i*6,hh=60+rnd(i)*90;q.fillStyle=['#3f8a35','#2f7030','#56a044'][i%3];q.beginPath();q.moveTo(x-7,h);q.quadraticCurveTo(x,h-hh*.6,x+(rnd(i+3)-.5)*50,h-hh);q.quadraticCurveTo(x+6,h-hh*.5,x+7,h);q.fill()}for(const[x,y,c]of[[70,50,'#ffd21f'],[150,76,'#ffffff'],[190,40,'#ffd21f']]){q.fillStyle=c;for(let i=0;i<5;i++)el(q,x+Math.cos(i*1.256)*12,y+Math.sin(i*1.256)*12,11,11);q.fillStyle='#e0a010';el(q,x,y,7,7)}}],
  ['t',1.3,360,150,(q,w)=>{q.lineCap='round';line(q,'#4a3420',12,-10,6,170,40,w+10,8);for(let i=0;i<46;i++){const x=rnd(i)*w,y=10+rnd(i*3)*80;q.fillStyle=['#4f9440','#3f7f38','#ffc4d6','#ffe3ec'][i%4];el(q,x,y,16,9,rnd(i*5)*3)}}]]
},
{ /* ---------------- 2. the pond ---------------- */
 jobs:()=>[
  ()=>strip('bg1sky',1500,300,(q,w,h)=>{for(let i=0;i<60;i++){const x=rnd(i)*w,y=20+rnd(i*3)*130;wrap(q,w,x,170,()=>{q.fillStyle=['#6d858c','#7d959a','#5f777f'][i%3];q.globalAlpha=.34;el(q,0,y,90+rnd(i*5)*70,30+rnd(i*7)*30)})}q.globalAlpha=1},.6),
  ()=>strip('bg1far',1700,280,(q,w,h)=>{const f=roll(w,[[2,20,0],[5,10,2]]),y=x=>130+f(x);land(q,w,h,y,'#9db7b3','#b4c9c0');for(let i=0;i<7;i++){const x=rnd(i+4)*w;wrap(q,w,x,90,()=>willow(q,0,y(x)+20,.5+rnd(i*3)*.3,['#93b0a8','#87a69e','#7f9a94'],i))}},.8),
  ()=>strip('bg1mid',1900,400,(q,w,h)=>{const f=roll(w,[[1,10,0],[4,8,2]]),y=x=>260+f(x);land(q,w,h,y,'#6f9a80','#4f7c6a');
   for(const[x,s]of[[180,1.05],[1000,1.1]])wrap(q,w,x,130,()=>willow(q,0,y(x)+16,s,['#6fa07c','#52836a','#4a4438'],x));
   for(let i=0;i<14;i++){const x=rnd(i+70)*w;wrap(q,w,x,40,()=>reedTuft(q,0,y(x)+34,.62,['#7fa87c','#5f8f70','#6a5036'],i,7))}
   /* the boathouse: somebody has left a light on */
   {const x=1350,b=y(1350)+20;q.fillStyle='#5a4a3e';q.fillRect(x-62,b-74,124,80);for(let i=0;i<9;i++){q.fillStyle='#00000018';q.fillRect(x-62+i*14,b-74,2,80)}q.fillStyle='#3f3830';poly(q,x-76,b-70,x,b-118,x+76,b-70);q.fill();stamp(q,glow('#ffd36b',60),x+24,b-44);q.fillStyle='#ffdf8a';q.fillRect(x+12,b-56,26,24);q.fillStyle='#5a4a3e';q.fillRect(x+24,b-56,2.5,24);q.fillRect(x+12,b-45,26,2.5);q.fillStyle='#2f2a26';q.fillRect(x-40,b-46,28,52);q.fillStyle='#6b5a48';q.fillRect(x-160,b+2,110,7);for(let i=0;i<4;i++)q.fillRect(x-154+i*30,b+4,6,34)}}),
  ()=>strip('bg1near',1700,420,(q,w,h)=>{const f=roll(w,[[2,12,1],[5,6,0]]),y=x=>330+f(x);land(q,w,h,y,'#33604a','#234636');for(let i=0;i<11;i++){const x=rnd(i+9)*w;wrap(q,w,x,70,()=>reedTuft(q,0,y(x)+20,1.05,['#3f7a56','#2f6348','#5a3f2a'],i*3,6))}
   for(let i=0;i<4;i++){const x=(i+.4+rnd(i+40)*.4)/4*w;wrap(q,w,x,110,()=>{for(let k=0;k<3;k++){const lx=(k-1)*52,ly=y(x)-70-k%2*34;line(q,'#2f6348',6,lx*.3,y(x)+20,lx*.6,ly+40,lx,ly+10);q.fillStyle=k%2?'#3f8058':'#347050';q.beginPath();q.moveTo(lx,ly+18);q.bezierCurveTo(lx-66,ly+8,lx-52,ly-34,lx,ly-26);q.bezierCurveTo(lx+52,ly-34,lx+66,ly+8,lx,ly+18);q.fill();}})}})],
 sky(q){const v=sceneV;fillSky(q,'#4f6c78','#8ea8a6','#cdd6c2');stamp(q,glow('#fff6d8',230),v.w*.6-cam.x*.01,3.6*T+v.top*.4);pan(q,cache.get('bg1sky'),.05,v.top*.75-20,.1)},
 back(q){pan(q,cache.get('bg1far'),.09,250);
  pan(q,cache.get('bg1mid'),.22,170);
  {/* a heron. It has been standing there the whole time. */const X=along(480,1900,.22),Y=170-cam.y*.22+300,k=P&&P.x-cam.x>X?1:-1;if(X<sceneV.w+80){q.save();q.translate(X,Y);line(q,'#4a5a60',3,-4,0,-3,-46);line(q,'#4a5a60',3,6,0,5,-46);q.fillStyle='#8fa6b0';q.beginPath();q.moveTo(-34,-44);q.quadraticCurveTo(-6,-78,20,-62);q.quadraticCurveTo(16,-40,-34,-44);q.fill();q.strokeStyle='#c4d2d6';q.lineWidth=7;q.lineCap='round';q.beginPath();q.moveTo(14,-62);q.bezierCurveTo(34,-86,-2,-96,6,-122);q.stroke();q.fillStyle='#e6eef0';el(q,6+k*3,-124,9,6);q.fillStyle='#e0a040';poly(q,6+k*10,-127,6+k*36,-121,6+k*10,-120);q.fill();q.fillStyle='#1a2226';el(q,6+k*6,-125,1.6,1.6);line(q,'#1a2226',2.2,6-k*4,-128,6-k*20,-122);q.restore()}}
  pan(q,cache.get('bg1near'),.45,110);under(q,528-cam.y*.45,hazed('bg1near','#234636'))},
 spot:{p:.22,at:112,y:()=>170-cam.y*.22+296,draw(q,o){chair(q);q.save();q.translate(0,-27);director(q,{...o,brolly:1});q.restore()}},
 front:[['b',1.5,230,230,(q,w,h)=>{reedTuft(q,80,h,1.7,['#1f4a38','#183c2e','#3a2a1c'],4,9);reedTuft(q,160,h,1.4,['#275a42','#1c4534','#3a2a1c'],9,8)}],
  ['t',1.35,340,190,(q,w)=>{for(let i=0;i<26;i++){const x=i*13.4;line(q,i%2?'#2f6a4c':'#23523c',8,x,-6,x+(rnd(i)-.5)*22,60,x+(rnd(i+4)-.5)*30,50+rnd(i*3)*120)}}]]
},
{ /* ---------------- 3. the cliffs ---------------- */
 jobs:()=>[
  ()=>strip('bg2far',1800,300,(q,w,h)=>{const f=roll(w,[[2,30,1],[5,16,0],[11,5,2]]),y=x=>150+Math.max(-60,f(x)*1.3);for(const[k,c,o]of[[0,['#c07a94','#e09a92'],-26],[1,['#a3617e','#cc7f7e'],14]]){const yy=x=>y((x+k*500)%w)+o;land(q,w,h,yy,...c)}
   {const x=620,b=y((620+500)%w)+18;q.fillStyle='#f6e0cc';poly(q,x-9,b,x-6,b-74,x+6,b-74,x+9,b);q.fill();q.fillStyle='#c9556a';q.fillRect(x-8,b-34,16,12);q.fillRect(x-7.4,b-60,14.6,9);q.fillStyle='#5a3a4a';q.fillRect(x-8,b-84,16,10);poly(q,x-9,b-84,x,b-95,x+9,b-84);q.fill();q.fillStyle='#fff2b0';q.fillRect(x-4,b-82,8,7)}},.9),
  ()=>strip('bg2mid',1900,420,(q,w,h)=>{const f=roll(w,[[2,38,0],[3,22,2],[7,8,1]]),y=x=>190+f(x);land(q,w,h,y,'#d08a55','#8f5045');
   q.save();q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=8)q.lineTo(x,y(x));q.lineTo(w,h);q.clip();for(const[x,k]of[[380,230],[1120,250],[1640,170]]){q.globalAlpha=.5;for(let r=0;r<4;r++)for(let i=0;i<k/12;i++){const X=x-k+i*24+(r%2)*12+r*3,Y=y(x)+18+r*24+rnd(i+r)*4,s=.55+r*.12;q.fillStyle='#5f6a35';q.fillRect(X-.7,Y,1.6,9*s);q.fillStyle='#ffce45';el(q,X,Y,4.4*s,4.4*s);q.fillStyle='#6b3b1a';el(q,X,Y,2*s,2*s)}}q.globalAlpha=1;q.restore();daub(q,w,h,y,'#ffe0a0',110,5);
   for(let i=0;i<8;i++){const x=rnd(i+20)*w,s=.5+rnd(i*3)*.25;wrap(q,w,x,70,()=>oak(q,0,y(x)+10,s,[['#e8913f','#b9602f','#5c3a34'],['#d9643a','#99402f','#5c3a34'],['#e6b24a','#b07f33','#5c3a34']][i%3],i))}}),
  ()=>strip('bg2near',2000,520,(q,w,h)=>{const f=roll(w,[[1,26,0],[4,30,1],[9,7,2]]),y=x=>270+f(x);land(q,w,h,y,'#8f4a44','#54303f');q.fillStyle='#00000012';for(let i=0;i<3;i++){q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=10)q.lineTo(x,y(x)+50+i*70+Math.sin(x*.02+i)*6);q.lineTo(w,h);q.fill()}
   for(const[x,s,k]of[[200,1,0],[900,1.1,1],[1560,.95,2]])wrap(q,w,x,110,()=>oak(q,0,y(x)+14,s,[['#d9672f','#99402a','#3a232a'],['#e09a35','#a5662a','#3a232a'],['#b9423a','#7a2c33','#3a232a']][k],x));
   for(let i=0;i<14;i++){const x=rnd(i+200)*w,hh=26+rnd(i)*26;line(q,i%2?'#d9a24a':'#b9803a',2,x,y(x)+6,x+4,y(x)-hh*.6,x+10,y(x)-hh);q.fillStyle='#e8bb5c';el(q,x+11,y(x)-hh-4,2.6,8,.4)}})],
 sky(q){const v=sceneV,hy=6.6*T-cam.y*.05;q.fillStyle=lin(q,v.top,hy,'#40407c','#a75585','#f0826a','#ffc069','#ffe9a8');q.fillRect(0,v.top,v.w,v.h);
  const x=v.w*.62-cam.x*.012,y=hy-26;stamp(q,glow('#fff0b0',230),x,y,1.5);rays(q,x,y,'#fff2c008',14);q.fillStyle=rad(q,x,y,84,'#fffbe0','#ffe07a','#ffb84a');el(q,x,y,76,76);
  drift(q,2,['#ffd9b0','#e58a80'],3,4,.04,v.top*.5+10,150);
  /* the sea */
  q.fillStyle=lin(q,hy,hy+170,'#f4a66e','#b5637a','#6b4470');q.fillRect(0,hy,v.w,v.top+v.h-hy);q.lineCap='round';for(let i=0;i<18;i++){const k=i/18,yy=hy+4+k*k*150,ww=(20+k*120)*(.5+rnd(i)*.8),xx=x+(rnd(i*3)-.5)*(70+k*260)+Math.sin(t*1.2+i)*6;q.globalAlpha=(.75-k*.5)*(.5+.5*Math.sin(t*2+i*1.7));line(q,'#fff0b8',2+k*2,xx-ww/2,yy,xx+ww/2,yy)}q.globalAlpha=1},
 back(q){pan(q,cache.get('bg2far'),.1,210);pan(q,cache.get('bg2mid'),.2,230);pan(q,cache.get('bg2near'),.4,220);under(q,738-cam.y*.4,hazed('bg2near','#54303f'))},
 spot:{p:.2,at:70,y:()=>230-cam.y*.2+176,draw(q,o){q.save();q.translate(34,0);line(q,'#6b4a2a',3,-14,0,0,-62);line(q,'#6b4a2a',3,14,0,0,-62);line(q,'#6b4a2a',3,0,2,2,-58);q.fillStyle='#fff8ea';q.strokeStyle='#8a6238';q.lineWidth=2.4;q.fillRect(-20,-62,40,32);q.strokeRect(-20,-62,40,32);q.fillStyle='#ffb84a';el(q,2,-46,8,8);q.fillStyle='#c0606a';q.fillRect(-19,-42,38,11);q.fillStyle='#4f9455';q.fillRect(-9,-44,3,8);q.restore();chair(q,.9);q.save();q.translate(0,-25);director(q,o);q.restore()}},
 front:[['b',1.5,260,210,(q,w,h)=>{for(let i=0;i<20;i++){const x=20+i*11,hh=80+rnd(i)*110,b=30+rnd(i*3)*30;line(q,i%2?'#a86a2c':'#7f4a28',6,x,h,x+b*.3,h-hh*.6,x+b,h-hh);q.fillStyle='#d99a45';el(q,x+b,h-hh-12,8,22,.4)}}],
  ['b',1.7,220,250,(q,w,h)=>{line(q,'#4f4a24',16,110,h,116,120);q.fillStyle='#c97a1c';for(let i=0;i<16;i++){const a=i/16*TAU;el(q,112+Math.cos(a)*58,86+Math.sin(a)*58,30,15,a)}q.fillStyle='#3a1f12';el(q,112,86,42,42)}]]
},
{ /* ---------------- 4. under the meadow ---------------- */
 jobs:()=>[
  ()=>strip('bg3earth',960,960,(q,w,h)=>{q.fillStyle='#2b1f28';q.fillRect(0,0,w,h);const at=(x,y,r,f)=>{for(const dx of[0,-w,w])for(const dy of[0,-h,h]){if(x+dx+r<0||x+dx-r>w||y+dy+r<0||y+dy-r>h)continue;q.save();q.translate(x+dx,y+dy);f();q.restore()}};
   for(let i=0;i<150;i++){const r=20+rnd(i)*60;at(rnd(i*3)*w,rnd(i*7)*h,r*1.3,()=>{q.fillStyle=i%3?'#34262f':'#241a22';q.globalAlpha=.6;el(q,0,0,r*1.2,r*.6,rnd(i*5)*3)})}q.globalAlpha=1;
   for(let i=0;i<60;i++)at(rnd(i*11+2)*w,rnd(i*13+5)*h,30,()=>{const r=5+rnd(i)*16;q.rotate(rnd(i*3)*3);q.fillStyle=['#4b3a48','#574655','#403240'][i%3];rrect(q,-r,-r*.65,r*2,r*1.3,r*.5);q.fill();q.fillStyle='#ffffff10';rrect(q,-r*.8,-r*.55,r*1.2,r*.4,r*.2);q.fill()});
   /* things people have lost */
   const bone=(x1,y1,x2,y2,k)=>{line(q,'#cfc2a6',k,x1,y1,x2,y2);q.fillStyle='#cfc2a6';for(const[x,y]of[[x1,y1],[x2,y2]]){el(q,x-k*.4,y-k*.3,k*.72,k*.72);el(q,x+k*.4,y+k*.3,k*.72,k*.72)}};
   at(250,300,190,()=>{q.globalAlpha=.75;q.strokeStyle='#cfc2a6';q.lineCap='round';q.lineWidth=9;q.beginPath();q.moveTo(-120,40);q.bezierCurveTo(-60,-10,20,-14,90,20);q.quadraticCurveTo(140,40,170,86);q.stroke();for(let i=0;i<8;i++){q.lineWidth=5;q.beginPath();q.moveTo(-60+i*20,4-Math.sin(i)*3);q.quadraticCurveTo(-68+i*20,40,-54+i*18,62-Math.abs(i-3)*6);q.stroke()}q.fillStyle='#cfc2a6';q.beginPath();q.moveTo(-112,30);q.bezierCurveTo(-130,0,-176,0,-196,26);q.lineTo(-190,40);q.lineTo(-130,54);q.fill();q.fillStyle='#2b1f28';el(q,-146,22,8,8);for(let i=0;i<6;i++){q.fillStyle='#cfc2a6';poly(q,-190+i*10,40,-184+i*10,40,-187+i*10,51);q.fill()}bone(-20,46,-30,100,7);bone(60,30,66,92,7);q.globalAlpha=1});
   at(700,170,40,()=>{q.rotate(.4);q.fillStyle='#5a4038';q.beginPath();q.moveTo(-16,-30);q.lineTo(6,-30);q.lineTo(8,2);q.quadraticCurveTo(32,6,32,18);q.lineTo(-16,18);q.fill();q.fillStyle='#3a2824';q.fillRect(-18,16,52,7);q.strokeStyle='#c9b48a';q.lineWidth=2;for(let i=0;i<4;i++){q.beginPath();q.moveTo(-6,-24+i*8);q.lineTo(7,-26+i*8);q.stroke()}});
   at(560,620,40,()=>{q.rotate(-.5);q.fillStyle='#d8d4e0';q.beginPath();q.moveTo(-20,-12);q.lineTo(20,-12);q.quadraticCurveTo(18,16,0,16);q.quadraticCurveTo(-18,16,-20,-12);q.fill();q.strokeStyle='#d8d4e0';q.lineWidth=4;q.beginPath();q.arc(22,-1,8,-1.4,1.6);q.stroke();q.fillStyle='#7a8fd0';for(let i=0;i<4;i++)el(q,-12+i*8,-3,2.4,2.4)});
   at(120,740,30,()=>{q.rotate(.3);q.fillStyle='#e2b84a';el(q,0,-8,11,11);q.fillStyle='#2b1f28';el(q,0,-8,5,5);q.fillStyle='#e2b84a';q.fillRect(-3,2,6,32);q.fillRect(3,20,9,5);q.fillRect(3,28,7,5)});
   at(820,520,40,()=>{q.rotate(-.2);q.fillStyle='#5b6470';rrect(q,-26,-18,52,36,5);q.fill();q.fillStyle='#8fae5a';q.fillRect(-14,-12,28,18);q.fillStyle='#2b1f28';el(q,-20,6,3,3);el(q,20,2,3,3)});
   for(let i=0;i<16;i++){let x=rnd(i*17)*w,y=rnd(i*19)*h;const c=i%2?'#4a3640':'#3d2c36',k=3+rnd(i)*8;at(x,y,260,()=>{q.strokeStyle=c;q.lineCap='round';q.lineWidth=k;q.beginPath();q.moveTo(0,-180);q.bezierCurveTo(40-rnd(i)*80,-60,-50+rnd(i*3)*100,40,rnd(i*5)*60-30,190);q.stroke();q.lineWidth=k*.4;for(let j=0;j<4;j++){q.beginPath();q.moveTo(0,-90+j*60);q.quadraticCurveTo((j%2?1:-1)*50,-70+j*60,(j%2?1:-1)*80,-20+j*60);q.stroke()}})}},.8),
  ()=>strip('bg3root',1200,960,(q,w,h)=>{const at=(x,y,r,f)=>{for(const dx of[0,-w,w])for(const dy of[0,-h,h]){if(x+dx+r<0||x+dx-r>w||y+dy+r<0||y+dy-r>h)continue;q.save();q.translate(x+dx,y+dy);f();q.restore()}};
   for(let i=0;i<7;i++){const x=rnd(i*7+1)*w;at(x,h/2,520,()=>{q.lineCap='round';const bend=(rnd(i)-.5)*160;for(const[k,c]of[[30+rnd(i*3)*20,'#1d141b'],[22+rnd(i*3)*18,'#463139'],[7,'#5f454c']]){q.strokeStyle=c;q.lineWidth=k;q.beginPath();q.moveTo(0,-h/2-10);q.bezierCurveTo(bend,-h/5,-bend,h/5,0,h/2+10);q.stroke()}for(let j=0;j<7;j++){const yy=-h/2+60+j*130,d=j%2?1:-1;q.strokeStyle='#463139';q.lineWidth=9-j%3*2;q.beginPath();q.moveTo(bend*.3*Math.sin(j),yy);q.bezierCurveTo(d*60,yy+10,d*70,yy+60,d*120,yy+70);q.stroke();q.lineWidth=3;q.beginPath();q.moveTo(d*70,yy+50);q.quadraticCurveTo(d*80,yy+90,d*66,yy+120);q.stroke()}})}},.7)],
 sky(q){fillSky(q,'#5aa3cf','#c4dfd8','#ffeec0')},
 back(q){const v=sceneV,s=(ROWS-24)*T-cam.y-3;/* the surface, seen from the side */
  if(s>v.top){drift(q,0,['#ffffff','#dcecf5'],4,5,.05,s-420,120);if(!cache.get('bg0near'))PLACE[0].jobs()[2]();const n=cache.get('bg0near'),off=((cam.x*.42)%n.w+n.w)%n.w;for(let x=-off;x<v.w;x+=n.w)q.drawImage(n,x,s-300,n.w+.7,n.h)}
  if(s>v.top+v.h)return;q.save();q.beginPath();q.rect(0,Math.max(v.top,s),v.w,v.h+4);q.clip();
  for(const[k,p]of[['bg3earth',.35],['bg3root',.62]]){const c=cache.get(k),ox=((cam.x*p)%c.w+c.w)%c.w,oy=(((cam.y-v.top*-1)*p)%c.h+c.h)%c.h;for(let x=-ox;x<v.w;x+=c.w)for(let y=v.top-oy;y<v.top+v.h;y+=c.h)q.drawImage(c,x,y,c.w+.7,c.h+.7)}
  q.restore()},
 spot:{p:.62,at:104,y:()=>5.6*T-cam.y*1,draw(q,o){stamp(q,glow('#ffd36b',90),20,-46);q.fillStyle='#1a1218';q.beginPath();q.moveTo(-64,6);q.bezierCurveTo(-74,-96,84,-96,72,6);q.fill();q.fillStyle='#3a2a30';q.fillRect(-64,2,138,6);q.fillStyle='#4a6a9a';rrect(q,-54,-10,52,12,5);q.fill();q.fillStyle='#e8e2d0';rrect(q,-54,-14,16,9,3);q.fill();line(q,'#8a8f98',2.4,50,2,50,-46);q.fillStyle='#ffe39a';poly(q,38,-40,62,-40,56,-56,44,-56);q.fill();q.fillStyle='#e2475a';rrect(q,28,-14,9,16,2);q.fill();q.fillStyle='#d8dbe0';q.fillRect(28,-17,9,4);q.save();q.translate(10,2);director(q,o);q.restore()}},
 front:[['b',1.4,320,170,(q,w,h)=>{q.fillStyle='#120b10';q.beginPath();q.moveTo(0,h);q.bezierCurveTo(30,60,90,40,130,90);q.bezierCurveTo(170,30,250,50,w,h);q.fill()}],
  ['t',1.35,320,260,(q,w)=>{q.lineCap='round';for(let i=0;i<13;i++){const x=i*26,h=60+rnd(i*3)*190;line(q,'#150d12',16-h*.04,x,-10,x+(rnd(i)-.5)*70,h*.5,x+(rnd(i+5)-.5)*60,h)}}]]
},
{ /* ---------------- 5. the studio ---------------- */
 jobs:()=>[
  ()=>strip('bg4wall',1600,820,(q,w,h)=>{q.fillStyle='#33363f';q.fillRect(0,0,w,h);for(let y=0;y<h;y+=20)for(let x=-40;x<w;x+=40){const r=rnd(x*3+y*7);q.fillStyle=r<.33?'#363942':r<.66?'#32353e':'#383b45';q.fillRect(((x+(y/20%2)*20)%w+w)%w,y+1,38,18)}
   q.fillStyle='#ffffff08';for(let i=0;i<5;i++)q.fillRect(i*320+20,0,14,h);
   const sign=(x,y,a,s,c,f)=>{q.save();q.translate(x,y);q.rotate(a);q.fillStyle=c;const m=q;m.font='800 20px '+TYPE;const ww=m.measureText(s).width;q.fillRect(-ww/2-14,-18,ww+28,34);q.fillStyle=f;q.textAlign='center';q.fillText(s,0,6);q.restore()};
   sign(300,330,-.03,'QUIET PLEASE','#c4303f','#fff');sign(860,420,.02,'STAGE 5','#e8e2d0','#22252b');sign(1400,400,-.02,'NO REFUNDS','#e8e2d0','#22252b');
   /* old posters */
   for(const[x,c,l]of[[520,'#5fa83c','SCENE 1'],[640,'#5f8f9a','SCENE 2'],[1080,'#e08a5a','SCENE 3']]){q.fillStyle='#e8e2d0';q.fillRect(x-42,470,84,116);q.fillStyle=c;q.fillRect(x-36,476,72,82);q.save();q.translate(x,520);q.scale(.11,.11);q.translate(-355,-505);face(q,{pet:5,spin:0,lw:15,all:1});q.restore();q.fillStyle='#22252b';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText(l,x,576)}
   q.fillStyle='#22252b';q.fillRect(1180,440,120,200);q.fillStyle='#e2475a';q.fillRect(1196,416,88,20);q.fillStyle='#fff';q.font='800 13px '+TYPE;q.fillText('EXIT-ISH',1240,431);q.fillStyle='#c9a24a';el(q,1286,545,5,5)},.8),
  ()=>strip('bg4mid',1900,640,(q,w,h)=>{const F=600;/* spare suns, spare moons, painted flats seen from behind */
   const flat=(x,ww,hh,l)=>{q.fillStyle='#8a6a48';q.fillRect(x,F-hh,ww,hh);q.fillStyle='#b8946a';q.fillRect(x+7,F-hh+7,ww-14,hh-14);q.fillStyle='#8a6a48';q.fillRect(x,F-hh*.55,ww,9);q.fillRect(x+ww/2-4,F-hh,8,hh);line(q,'#8a6a48',7,x+8,F-6,x+ww-8,F-hh*.54);q.fillStyle='#4a3420';q.font='800 '+Math.min(24,ww/8)+'px '+TYPE;q.textAlign='center';q.fillText(l,x+ww/2,F-hh*.72)};
   flat(60,190,300,'SKY 3');flat(640,150,240,'HILL');flat(1180,220,330,'SKY (SAD)');flat(1560,160,260,'TREE?');
   q.fillStyle=rad(q,390,F-74,76,'#fff3b0','#ffd34a','#f2a81e');el(q,390,F-70,68,68);q.fillStyle='#4a3420';q.font='800 20px '+TYPE;q.fillText('SUN 2',390,F-64);
   q.fillStyle='#e6e9f4';el(q,900,F-52,52,52);q.fillStyle='#c3c8dc';el(q,880,F-66,11,10);el(q,918,F-40,14,12);q.fillStyle='#4a4f66';q.font='800 15px '+TYPE;q.fillText('MOON',900,F-50);
   /* a rail of spare petals */
   line(q,'#9aa1ab',5,1000,F,1000,F-150);line(q,'#9aa1ab',5,1150,F,1150,F-150);line(q,'#9aa1ab',5,996,F-150,1154,F-150);['rose','sun','corn','autumn','moon'].forEach((k,i)=>{q.save();q.translate(1018+i*28,F-146);line(q,'#c8ccd4',2,0,0,0,14);q.translate(0,96);q.scale(.36,.36);q.drawImage(petalSpr(k,'#fff'),-130,-258);q.restore()});
   /* ladder, light stand, camera */
   for(const x of[540,600]){line(q,'#c9a24a',6,x,F,570+(x-570)*.4,F-270)}for(let i=0;i<8;i++)line(q,'#c9a24a',4,543+i*1.9,F-24-i*31,597-i*1.9,F-24-i*31);
   {const x=1490;line(q,'#22252b',5,x,F,x,F-190);line(q,'#22252b',4,x-34,F,x,F-60);line(q,'#22252b',4,x+34,F,x,F-60);q.save();q.translate(x,F-200);q.rotate(.35);q.fillStyle='#22252b';rrect(q,-26,-20,52,40,6);q.fill();q.fillStyle='#fff3c4';q.fillRect(20,-16,8,32);q.fillStyle='#3a3f49';poly(q,26,-20,48,-32,48,32,26,20);q.fill();q.restore()}
   {const x=1800;line(q,'#22252b',5,x-40,F,x,F-92);line(q,'#22252b',5,x+40,F,x,F-92);line(q,'#22252b',5,x,F,x,F-92);q.fillStyle='#22252b';rrect(q,x-44,F-140,74,48,6);q.fill();q.fillStyle='#4a505c';el(q,x-22,F-156,21,21);el(q,x+16,F-154,18,18);q.fillStyle='#22252b';el(q,x-22,F-156,7,7);el(q,x+16,F-154,6,6);q.fillStyle='#3a3f49';poly(q,x+30,F-128,x+58,F-138,x+58,F-98,x+30,F-106);q.fill();q.fillStyle='#e2475a';el(q,x-34,F-128,4,4)}}),
  ()=>strip('bg4drop',1260,640,meadowCloth,.9),
  ()=>strip('bg4rig',1200,260,(q,w,h)=>{for(const y of[40,72])line(q,'#1b1d22',7,0,y,w,y);q.strokeStyle='#1b1d22';q.lineWidth=4;for(let x=0;x<w;x+=40){q.beginPath();q.moveTo(x,72);q.lineTo(x+20,40);q.lineTo(x+40,72);q.stroke()}
   for(const[x,k]of[[120,0],[430,1],[760,0],[1020,1]]){line(q,'#1b1d22',5,x,72,x,96);q.save();q.translate(x,112);q.rotate(k?-.25:.2);q.fillStyle='#16181c';rrect(q,-22,-22,44,46,8);q.fill();q.fillStyle='#fff6cf';el(q,0,25,18,5);q.fillStyle='#2b2f37';poly(q,-22,24,-34,42,-20,26);q.fill();poly(q,22,24,34,42,20,26);q.fill();q.restore()}
   /* clouds on strings */
   for(const[x,y,s]of[[280,170,1],[600,140,.8],[900,186,1.1]]){line(q,'#c8ccd480',1.5,x-20*s,60,x-20*s,y);line(q,'#c8ccd480',1.5,x+20*s,60,x+20*s,y);q.fillStyle='#eef1f6';for(const[a,b,r]of[[-26,4,16],[0,-6,22],[26,4,16],[0,8,20]])el(q,x+a*s,y+b*s,r*s,r*.8*s)}})],
 sky(q){const v=sceneV;q.fillStyle='#24262d';q.fillRect(0,v.top,v.w,v.h)},
 back(q){const v=sceneV,w=cache.get('bg4wall');{const off=((cam.x*.24)%w.w+w.w)%w.w;for(let x=-off;x<v.w;x+=w.w)for(let y=560-w.h-cam.y*.24;y>v.top-w.h;y-=w.h)q.drawImage(w,x,y,w.w+.7,w.h+.7)}
  under(q,558-cam.y*.24,'#24262d');pan(q,cache.get('bg4mid'),.46,-54);under(q,546-cam.y*.46,'#1d1f25');
  q.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=along(i*430+200,2150,.72),k=Math.sin(t*.5+i*2)*30;q.fillStyle='#fff0b80d';for(const e of[0,26]){poly(q,x-14,v.top+110,x+14,v.top+110,x+150+k-e,v.top+v.h,x-130+k+e,v.top+v.h);q.fill()}}q.globalCompositeOperation='source-over';
  pan(q,cache.get('bg4rig'),.72,v.top-10,0)},
 spot:{world:1,p:1,at:110.6,y:()=>(ROWS-14)*T-cam.y,draw(q,o){/* from behind, watching the monitors */chair(q,1.1);q.save();q.translate(0,-30);director(q,{...o,s:1.05,behind:!o.wave,phones:1});q.restore()}},
 front:[['b',1.5,240,200,(q,w,h)=>{q.fillStyle='#0c0d10';rrect(q,40,70,120,74,10);q.fill();el(q,74,48,34,34);el(q,134,52,28,28);poly(q,160,92,214,74,214,142,160,124);q.fill();line(q,'#0c0d10',12,100,140,60,h);line(q,'#0c0d10',12,100,140,146,h)}],
  ['b',1.35,200,120,(q,w,h)=>{line(q,'#0c0d10',9,0,h-10,60,h-70,120,h-16);line(q,'#0c0d10',9,120,h-16,170,h+20,w,h-30)}],
  ['t',1.4,260,170,(q)=>{line(q,'#0c0d10',10,-10,20,270,20);q.fillStyle='#0c0d10';rrect(q,90,20,80,86,14);q.fill();poly(q,84,104,60,146,96,112);q.fill();poly(q,176,104,200,146,164,112);q.fill()}]]
},
{ /* ---------------- 6. the unfinished page ---------------- */
 jobs:()=>[
  ()=>strip('bg5far',1700,320,(q,w,h)=>{const f=roll(w,[[2,34,0],[5,14,1],[8,6,2]]),y=x=>140+f(x);land(q,w,h,y,'#bcd2ea','#cfe0d8');land(q,w,h,x=>y((x+700)%w)+46,'#a5cdbf','#b9dcb8')},.9),
  ()=>strip('bg5mid',1900,420,(q,w,h)=>{const f=roll(w,[[2,26,2],[3,20,0],[8,6,1]]),y=x=>230+f(x);land(q,w,h,y,'#94cf8a','#74b574');daub(q,w,h,y,'#ffffff',90,2);for(const[x,s,k]of[[160,.9,0],[480,.75,1],[790,1,0],[1150,.8,1],[1430,1,0],[1720,.85,1]])wrap(q,w,x,110,()=>oak(q,0,y(x)+12,s,k?['#ffd0de','#f59ab8','#7a5a48']:['#a5da7a','#76bb5c','#7a5a48'],x))}),
  ()=>strip('bg5ink',1900,420,(q,w,h)=>{/* the same trees, in pencil */const f=roll(w,[[2,26,2],[3,20,0],[8,6,1]]),y=x=>230+f(x);q.strokeStyle='#6d747d';q.lineWidth=2;q.lineCap='round';for(let k=0;k<2;k++){q.globalAlpha=k?.4:.9;q.beginPath();for(let x=0;x<=w;x+=8)q.lineTo(x,y(x)+k*3+Math.sin(x*.3)*.8);q.stroke()}q.globalAlpha=.8;
   for(const[x,s]of[[160,.9],[480,.75],[790,1],[1150,.8],[1430,1],[1720,.85]]){const b=y(x)+12;q.beginPath();q.moveTo(x-8*s,b);q.quadraticCurveTo(x-3*s,b-40*s,x-9*s,b-76*s);q.moveTo(x+8*s,b);q.quadraticCurveTo(x+4*s,b-40*s,x+10*s,b-76*s);q.stroke();q.beginPath();for(let i=0;i<=26;i++){const a=i/26*TAU,r=(60+9*Math.sin(i*2.6))*s;q.lineTo(x+Math.cos(a)*r*1.12,b-120*s+Math.sin(a)*r*.92)}q.stroke();q.lineWidth=1.1;for(let i=0;i<9;i++){q.beginPath();q.moveTo(x+(i*7-6)*s,b-(84+i*3)*s);q.lineTo(x+(i*7+16)*s,b-(120+i*4)*s);q.stroke()}q.lineWidth=2}q.globalAlpha=1})],
 sky(q){const v=sceneV;fillSky(q,'#8fc4ea','#d6e8ee','#ffe9d0');const x=v.w*.7,y=3*T+v.top*.4;stamp(q,glow('#ffe9b0',230),x,y,1.2);q.fillStyle='#fff7dc';el(q,x,y,38,38);drift(q,5,['#ffffff','#e8eef4'],4,3,.04,v.top*.5+20,140)},
 back(q){pan(q,cache.get('bg5far'),.1,250);pan(q,cache.get('bg5mid'),.3,190);under(q,608-cam.y*.3,hazed('bg5mid','#74b574'))},
 spot:{p:.3,at:147,y:()=>330-cam.y*.3,ink:1,draw(q,o){director(q,{...o,sketch:1,noface:!o.wave})}},
 front:[['b',1.4,280,90,(q,w,h)=>{q.fillStyle='#ffffff';q.beginPath();q.moveTo(0,h);q.bezierCurveTo(40,10,110,30,150,40);q.bezierCurveTo(200,0,250,40,w,h);q.fill();q.fillStyle='#d5dde6';q.beginPath();q.moveTo(20,h);q.bezierCurveTo(80,50,180,56,w-20,h);q.fill()}]]
},
{ /* ---------------- 7. the mirror ---------------- */
 jobs:()=>[
  ()=>strip('bg6far',1900,340,(q,w,h)=>{const pk=(o,a)=>x=>{let s=0;for(const[k,m,f]of[[3,60,0],[7,34,1],[13,14,2],[23,6,4]]){const u=((x*k/w+f+o)%1+1)%1;s+=m*(1-Math.abs(u*2-1))}return a-s};
   const y1=pk(0,230),y2=pk(.37,262);land(q,w,h,y1,'#5b6da8','#3a4a80');q.save();q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=6)q.lineTo(x,y1(x));q.lineTo(w,h);q.clip();q.fillStyle='#dfe8ff60';for(let x=0;x<w;x+=4){const y=y1(x);if(y<150)q.fillRect(x,y,4,(150-y)*(.4+rnd(x)*.5))}q.restore();land(q,w,h,y2,'#33437a','#26336a')},.9),
  ()=>strip('bg6mid',1800,320,(q,w,h)=>{const f=roll(w,[[2,14,0],[5,8,1]]),y=x=>210+f(x);land(q,w,h,y,'#16224a','#121b40');for(let i=0;i<34;i++){const x=rnd(i+3)*w,s=.45+rnd(i*3)*.5;wrap(q,w,x,60,()=>fir(q,0,y(x)+16,s,['#1c2c58','#16234a','#0e1736']))}for(const x of[640,1270]){stamp(q,glow('#ffd98a',34),x,y(x)-10);q.fillStyle='#ffe6a8';q.fillRect(x-4,y(x)-15,8,8)}})],
 sky(q){const v=sceneV;fillSky(q,'#060a20','#18265a','#4a5c98');
  for(let i=0;i<70;i++){const r=.7+rnd(i)*1.4;q.globalAlpha=.3+.6*Math.abs(Math.sin(t*.7+i*1.3));q.fillStyle=i%7?'#fff':'#ffe6b8';el(q,((i*137.5-cam.x*.02)%v.w+v.w)%v.w,v.top+rnd(i*3)*Math.min(v.h*.62,430),r,r)}q.globalAlpha=1;
  /* northern lights */
  if(!calm){q.globalCompositeOperation='lighter';for(let b=0;b<3;b++){const c=['#4fffb0','#6fb0ff','#c08aff'][b];q.fillStyle=lin(q,v.top+20,5.4*T,c+'00',c+'2c',c+'00');q.beginPath();const y=x=>v.top*.6+80+b*34+Math.sin(x*.006+t*.22+b*2)*36+Math.sin(x*.017-t*.3)*12;const n=Math.ceil(v.w/20)+2;for(let i=0;i<=n;i++)q.lineTo(i*20-20,y(i*20-20));for(let i=n;i>=0;i--){const x=i*20-20;q.lineTo(x,y(x)+130+Math.sin(x*.02+t*.6+b)*26)}q.fill()}q.globalCompositeOperation='source-over'}
  const x=v.w*.72-cam.x*.012,y=2.3*T+v.top*.45;stamp(q,glow('#cfdcff',230),x,y,1.2);q.fillStyle=rad(q,x-14,y-14,70,'#ffffff','#e6ecff','#b9c6ee');el(q,x,y,52,52);q.fillStyle='#aab6dc50';el(q,x-15,y-10,12,10);el(q,x+16,y+12,15,12);el(q,x+12,y-24,7,6);el(q,x-22,y+18,6,5);if(L?.gary?.up)garyMajor(q,x,y,52,{});
  if(!calm){const k=(t*.13)%1;if(k<.12){const u=k/.12,sx=v.w*(.15+.5*rnd(Math.floor(t*.13))),sy=v.top+60;line(q,'#ffffff'+Math.round((1-u)*220).toString(16).padStart(2,'0'),2,sx+u*220,sy+u*70,sx+u*220-70,sy+u*70-22)}}},
 back(q){pan(q,cache.get('bg6far'),.07,34,.04);pan(q,cache.get('bg6mid'),.2,60,.1);under(q,378-cam.y*.1,hazed('bg6mid','#121b40'))},
 spot:{p:1,at:70,mirror:1,y:()=>0,draw(q,o){chair(q);q.save();q.translate(0,-27);director(q,o);q.restore()}},
 front:[['b',1.5,230,200,(q,w,h)=>{reedTuft(q,80,h,1.5,['#0b1230','#0f1a3c','#0a0f28'],4,8);reedTuft(q,160,h,1.2,['#0f1a3c','#0b1230','#0a0f28'],9,7)}],
  ['b',1.65,180,190,(q,w,h)=>{line(q,'#0f2438',9,90,h,96,80);q.fillStyle='#8fa8e8';q.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=54+9*Math.cos(a*5);q.lineTo(94+Math.cos(a)*r,70+Math.sin(a)*r*.8)}q.fill();q.fillStyle='#e8eeff';el(q,94,70,26,20)}]]
}];

const NEAR=['#1f4a30','#16352b','#4a2320','#120b10','#0c0d10','#dfe6ee','#0b1232'];
/* paint everything a scene needs; returns small jobs so a loading picture can keep moving */
const sceneJobs=i=>[...PLACE[i].jobs(),...Object.values(ELSE).filter(z=>z.i==i).flatMap(z=>z.jobs()),...PLACE[i].front.map((f,k)=>()=>soft('bg'+i+'front'+k,f[2],f[3],q=>{f[4](q,f[2],f[3]);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.74;q.fillStyle=NEAR[i];q.fillRect(0,0,9999,9999);q.globalCompositeOperation='source-over';q.globalAlpha=1},7,.3,f[0]))];
function dropScene(i){forget('bg'+i);forget('w'+i)}
/* the out-of-focus things nearest the camera */
function drawFront(q,i,hush=1){
  const v=sceneV,F=PLACE[i].front,bottom=v.top+v.h;if(i==3)hush*=cl((cam.y+v.top-(ROWS-L.dark)*T)/170,0,1);if(hush<.02)return;      // no roots in the open air
  F.forEach((f,k)=>{const c=cache.get('bg'+i+'front'+k);if(!c)return;const p=f[1],gap=(f[0]=='t'?1300:1500)+k*330,off=cam.x*p;if(f[0]=='b'&&v.h>v.w)return;
    for(let n=Math.floor((off-400)/gap);n*gap-off<v.w+100;n++){const r=rnd(n*7+k*31+i*3);if(r<.18)continue;const x=n*gap+r*260-off,s=.8+rnd(n+k)*.5;
      if(x+c.w*s<0||x>v.w)continue;q.globalAlpha=(f[0]=='t'?.62:.5)*hush;
      if(f[0]=='t')q.drawImage(c,x,v.top-10-Math.max(0,cam.y*-.02),c.w*s,c.h*s);else q.drawImage(c,x,bottom-c.h*s*(v.h>800?.72:.5)+(calm?0:Math.sin(t+n)*2),c.w*s,c.h*s)}});
  q.globalAlpha=1;
}
