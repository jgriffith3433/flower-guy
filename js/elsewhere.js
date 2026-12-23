'use strict';
/* Flower Guy: elsewhere. Some places aren't on the map.
   A zone is a stretch of a scene that has a sky, a ground and rules of its own.
   The small hours are what the pond looks like to somebody the size of a ladybird. */

/* ================= zones ================= */
const ELSE={};
const zoneAt=x=>L.zones.find(z=>x>=z.a*T&&x<z.b*T);
/* how far the camera may look to either side, so that nobody ever sees a place end */
/* a different place has different music */
function zoneMusic(){const k=zoneAt(P.x)?.k||'';if(k==(L.zoneNow||''))return;L.zoneNow=k;Snd.track(k?ELSE[k].track:SCENES[L.i].track,.7,.35)}
const spanAt=x=>{let a=0,b=L.w;for(const z of L.zones)for(const e of[z.a*T,z.b*T])if(e<=x)a=Math.max(a,e);else b=Math.min(b,e);return[a,b]};
/* put him down somewhere else, in one frame, with the light in everybody's eyes */
function setDown(x,y,o={}){
  P.puppet=null;P.x=x;P.y=y;P.vx=P.vy=0;P.sx=x;P.sy=y;P.n=0;P.tiny=o.tiny??1;P.fly=P.glide=P.plant=P.swim=0;P.plat=P.hook=null;P.ground=1;P.inv=1.2;trail.length=0;cam.base=y;cam.look=0;L.cam=null;camera(9);camera(9);cam.y=0;cam.base=y;camera(9);
  zoom=o.from??1;L.zoom=1;L.zoomK=o.k??.05;flash=1.3;Four.home();for(const n of L.npcs)if(n.follow){n.x=x-30;n.y=y}
}
/* the name of the place, written in the air for a moment */
function drawSign(q,v){
  const s=L.sign;if(!s)return;const a=t-s.t;if(a>4.4){L.sign=null;return}
  const k=outBack(cl(a*1.5,0,1)),ws=(q.font='100px '+BIG,[...s.s].map(c=>q.measureText(c).width/100+.05)),W1=ws.reduce((a,b)=>a+b,0),size=Math.min(66,v.w*.84/W1);let at=-W1/2;q.save();q.globalAlpha=cl((4.4-a)*1.4,0,1);q.translate(v.w/2,v.top+v.h*(v.h>v.w?.24:.3));q.scale(k,k);q.rotate(-.025);if(flipped())q.scale(-1,1);
  [...s.s].forEach((c,i)=>{const x=(at+ws[i]/2)*size,y=calm?0:Math.sin(t*2.4+i*.55)*4;q.save();q.translate(x,y);q.rotate(calm?0:Math.sin(t*1.7+i)*.04);lettering(q,c,0,0,size,s.c?.[i%s.c.length]||'#fff');q.restore();at+=ws[i]});
  if(s.sub){q.font='700 '+Math.min(21,v.w/22)+'px '+BODY;q.lineWidth=5;q.lineJoin='round';q.strokeStyle=INK;q.strokeText(s.sub,0,size*.72);q.fillStyle='#fff';q.fillText(s.sub,0,size*.72)}q.restore();
}

/* ================= getting small, and getting over it ================= */
function*shrink(z){
  const p=L.props.find(p=>p.k=='dew');film(1);L.lens=null;P.face=1;P.still=0;yield .3;p.fall=t;Snd.fx.drip();yield .44;p.gone=1;
  for(let i=0;i<14;i++)bits.push({x:P.x,y:P.y-P.h-20,vx:R(-190,190),vy:R(-260,-40),l:R(.4,.8),c:pick(['#e9fbff','#bfeaf6','#fff']),r:R(5,10),a:0,k:2,g:900});Snd.fx.pop();P.sq=.55;P.happy=1;yield .5;
  Dir.line('small');L.zoomK=.13;
  for(const s of[.8,.63,.48,.35,.25,.18,.135]){P.sq=-.45;P.tiny=s;L.zoom=Math.min(7,.97/s);Snd.fx.small?.(s);puff(P.x,P.y-40*s,'#dff6ff',5,150*s);yield .18}
  yield .75;const x1=L.props.find(p=>p.k=='burrow').x;P.puppet=dt=>{P.face=1;P.ground=1;P.vx=120;P.step+=dt*11;P.x=Math.min(x1,P.x+46*dt)};
  yield ()=>P.x>=x1-1;Snd.fx.glow();
  const a=L.zones.indexOf(z);setDown((z.a+5.6)*T,(ROWS-3)*T,{from:2.1,k:.035});L.sign={t,s:'The Small Hours',c:['#fff','#e8ffd0','#ffe9a0']};Snd.grow(.45);yield 1.1;film(0);yield 1.4;z.hello=t;
}
function*sunUp(z){
  film(1);P.face=1;const p=L.props.find(p=>p.k=='sunbeam'),x=p.x;P.puppet=dt=>{const d=x-P.x;P.ground=1;P.vx=Math.abs(d)>4?sgn(d)*150:0;P.x+=Math.sign(d)*Math.min(Math.abs(d),150*dt);P.step+=Math.abs(P.vx)*dt/16};
  yield ()=>Math.abs(P.x-x)<4;p.on=t;Snd.fx.glow();P.happy=2;Dir.line('big');yield .9;L.zoomK=.06;
  let k=1;for(const s of[1.22,1.5,1.9,2.5,3.4]){P.sq=-.5;P.tiny=s;L.zoom=1+(s-1)*.05;Snd.fx.big?.(k++);jolt(.12,.02);puff(P.x,P.y-60*s,pick(['#fff3a8','#ffd36b','#fff']),12,300);yield .26}
  yield .2;setDown((z.b+6.6)*T,(ROWS-3)*T,{tiny:.3,from:1.7,k:.05});Snd.grow(1);yield .3;
  for(const s of[.5,.78,1.12,.96,1]){P.sq=-.35;P.tiny=s;Snd.fx.spring();yield .11}puff(P.x,P.y-50,PINK,14,260,1);film(0);
}

/* ================= things to stand on, when you're small ================= */
const elsewhere=(b,L,plat,X,Y)=>({
  zone(k){L.zones.push({k,a:L.x,b:1e6})},
  unzone(){L.zones[L.zones.length-1].b=L.x},
  /* the ants' regatta: n boats, one after another, all the way across */
  boats(dx,len,top,n,v=104){for(let k=0;k<n;k++)plat('boat',dx,top,2.7,{ph:k/n,len:(len-2.7)*T,v,no:k+1,z:0,a:1,step(m,dt,on){const u=(t*m.v/m.len+m.ph)%1;m.x=m.x0+u*m.len;m.z+=((on?1:0)-m.z)*Math.min(1,dt*9);m.y=m.y0+Math.sin(t*2.1+m.ph*40)*4+m.z*5;m.a=Math.min(1,u*22,(1-u)*22);m.off=m.a<.35;if(on&&!SIM)L.rowed=t}})},
  /* rain, one drop at a time. Somebody this size can stand on it, very briefly */
  rain(dx,lo,hi,n,v=92){for(let k=0;k<n;k++)plat('drop',dx,hi,1.6,{ph:k/n+dx*.13,span:(hi-lo)*T,v,u:0,step(m){const u=(t*m.v/m.span+m.ph)%1;if(u<m.u){m.off=0;if(!SIM&&Math.abs(m.x-P.x)<T*11){const y=m.y0+m.span;L.hoops.push({x:m.x+m.w/2,y,c:'#dff6ff',r:44,t:.3});for(let i=0;i<4;i++)bits.push({x:m.x+m.w/2,y:y-4,vx:R(-130,130),vy:R(-260,-90),l:.5,c:'#dff6ff',r:R(4,8),a:0,k:2,g:1000})}}m.u=u;m.y=m.y0+u*m.span},
    land(m){m.off=1;jump(1090);P.boost=1;P.boosted=0;if(SIM)return;L.plink=t-(L.plinkT||-9)<2.4?(L.plink||0)+1:0;L.plinkT=t;Snd.fx.plink?.(L.plink);for(let i=0;i<9;i++)bits.push({x:m.x+m.w/2,y:m.y+20,vx:R(-240,240),vy:R(-160,160),l:R(.3,.7),c:pick(['#dff6ff','#fff','#a9dcf0']),r:R(5,10),a:0,k:2,g:900});L.hoops.push({x:m.x+m.w/2,y:m.y+20,c:'#e9fbff',r:70,t:.15})}})},
  /* he loves me, he loves me not */
  daisy(dx,top,w=3.1){plat('daisy',dx,top,w,{z:0,left:9,land(m){m.z=1;jump(1010);P.boost=1;P.boosted=0;if(SIM)return;L.loves=(L.loves||0)+1;const y=L.loves%2;Snd.fx.cloud?.();if(m.left>3){m.left--;shed('white',2,150)}say(m.x+m.w/2,m.y-120,y?'Loves me':'Loves me not',y?PINK:'#cfe0ff',1.2);if(y)spill(m.x+m.w/2,m.y-30,3)}})}
});

/* ================= what they look like ================= */
/* one blade of grass, as tall as a church */
const blade=(q,x,y,w,h,b,c,rib)=>{q.fillStyle=c;q.beginPath();q.moveTo(x-w/2,y);q.quadraticCurveTo(x-w*.4+b*.12,y-h*.55,x+b,y-h);q.quadraticCurveTo(x+w*.5+b*.34,y-h*.5,x+w/2,y);q.closePath();q.fill();if(rib){q.strokeStyle=rib;q.lineWidth=Math.max(2,w*.055);q.lineCap='round';q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+w*.05+b*.22,y-h*.53,x+b*.95,y-h*.95);q.stroke()}};
/* a drop of dew, with the whole garden upside down inside it */
const dewdrop=(q,x,y,r)=>{q.save();q.translate(x,y);q.fillStyle=rad(q,r*.2,r*.34,r*1.35,'#f4ffe8','#bff0dc','#62bfae','#2c8f86');el(q,0,0,r,r*1.05);q.fillStyle='#ffffff50';el(q,0,r*.46,r*.62,r*.34);q.fillStyle='#ffffffe8';el(q,-r*.36,-r*.42,r*.27,r*.18,-.7);el(q,r*.34,-r*.5,r*.08,r*.08);q.strokeStyle='#ffffffa0';q.lineWidth=Math.max(1.2,r*.07);q.beginPath();q.arc(0,0,r*.92,.3,1.5);q.stroke();q.restore()};
const disc=(x,y,r)=>`M${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}Z`;
/* things that people have dropped, seen from underneath */
const LOST={
 button(q){snip(q,new Path2D(disc(0,-84,82)),lin(q,-166,0,'#ff8a8f','#d63a5c'),12);q.strokeStyle='#ffffff45';q.lineWidth=8;q.beginPath();q.arc(0,-84,64,0,TAU);q.stroke();q.strokeStyle='#00000022';q.lineWidth=5;q.beginPath();q.arc(0,-84,57,0,TAU);q.stroke();for(const[x,y]of[[-19,-103],[19,-103],[-19,-65],[19,-65]]){q.fillStyle='#5a1a30';el(q,x,y,9.5,9.5)}q.strokeStyle='#ffe9a0';q.lineWidth=8;q.lineCap='round';q.beginPath();q.moveTo(-19,-103);q.lineTo(19,-65);q.moveTo(19,-103);q.lineTo(-19,-65);q.stroke();q.lineWidth=5;q.beginPath();q.moveTo(19,-65);q.bezierCurveTo(70,-20,100,-60,120,-6);q.stroke()},
 marble(q){snip(q,new Path2D(disc(0,-64,62)),rad(q,-16,-80,92,'#e8fff8','#8fe0d8','#2f9fb8','#1c5f8a'),11);q.save();q.beginPath();q.arc(0,-64,60,0,TAU);q.clip();for(const[c,o]of[['#ffcf3f',0],['#ff5a7a',.7],['#fff',1.4]]){q.strokeStyle=c;q.lineWidth=10;q.globalAlpha=.8;q.beginPath();q.moveTo(-60,-64+o*18);q.bezierCurveTo(-20,-130+o*20,20,0+o*8,60,-64-o*16);q.stroke()}q.restore();q.fillStyle='#ffffffd8';el(q,-24,-90,15,9,-.6)},
 cap(q){const p=new Path2D();for(let i=0;i<=42;i++){const a=i/42*TAU,r=i%2?70:78;p[i?'lineTo':'moveTo'](Math.cos(a)*r,-74+Math.sin(a)*r)}p.closePath();snip(q,p,lin(q,-150,0,'#7fd0ff','#2f6fd6'),11);q.fillStyle='#eaf6ff';el(q,0,-74,52,52);q.fillStyle='#ff4668';q.save();q.translate(0,-70);q.scale(2.1,2.1);q.fill(heartP);q.restore()},
 spool(q){snip(q,new Path2D('M-66 0L-66 -20L-44 -30L-44 -170L-66 -180L-66 -200L66 -200L66 -180L44 -170L44 -30L66 -20L66 0Z'),lin(q,-200,0,'#f0cf96','#b9854a'),12);const p=new Path2D('M-52 -34L-52 -166L52 -166L52 -34Z');q.fillStyle=lin(q,-166,-34,'#c79bff','#8a4fe0');q.fill(p);q.strokeStyle='#ffffff40';q.lineWidth=3;for(let y=-160;y<-34;y+=9){q.beginPath();q.moveTo(-52,y);q.lineTo(52,y+5);q.stroke()}q.strokeStyle='#a66ff0';q.lineWidth=6;q.beginPath();q.moveTo(52,-50);q.bezierCurveTo(110,-40,90,-4,170,-4);q.stroke()},
 clip(q){q.save();q.rotate(.28);q.lineCap='round';q.lineJoin='round';for(const[c,w]of[['#fff',22],['#ff9a3d',12],['#ffd3a0',3.5]]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(-30,-40);q.lineTo(-30,-190);q.arc(0,-190,30,Math.PI,0);q.lineTo(30,-40);q.arc(5,-40,25,0,Math.PI);q.lineTo(-20,-160);q.arc(0,-160,16,Math.PI,0);q.lineTo(16,-60);q.stroke()}q.restore()}
};
Object.assign(PROP,{
 lost(q,p){const c=spr('lost'+p.s,400,300,k=>{k.translate(170,270);LOST[p.s](k)},1.4),s=p.z||1;q.save();q.translate(p.x,p.y+8);q.rotate(p.a||0);q.drawImage(c,-170*s,-270*s,400*s,300*s);q.restore()},
 pencil(q,p){q.save();q.translate(p.x,p.y+30);q.rotate(p.a||.32);q.scale(1.5,1.5);q.drawImage(pencilSpr(),-45,-328,90,330);q.restore()},
 /* the leaf that he shouldn't stand under */
 dew(q,p){const s=calm?0:Math.sin(t*1.3)*.02;q.save();q.translate(p.x,p.y);line(q,'#3f8256',9,70,4,84,-120,40,-196);line(q,'#7fc46a',3,68,4,81,-120,38,-196);q.translate(40,-196);q.rotate(s);snip(q,new Path2D('M0 0C-30 -34 -110 -38 -150 14C-104 34 -34 30 0 0Z'),lin(q,-34,30,'#a4dc72','#3f8f4c'),7);line(q,'#e2ffc4a0',2.4,-4,0,-70,-8,-138,12);q.restore();
  if(p.gone)return;const k=p.fall!=null?t-p.fall:0,y=-182+k*k*620,x=p.x-86,r=15+(k?0:Math.sin(t*2.2)*1.6);stamp(q,glow('#c8fff0',70),x,p.y+y,1+.1*Math.sin(t*3));q.save();q.translate(x,p.y+y);q.scale(1,k?1.3:1.12);dewdrop(q,0,0,r);q.restore();if(!k)spark(q,x+Math.sin(t*2)*10,p.y+y-16+Math.cos(t*2.6)*8,5+3*Math.sin(t*6),'#fff')},
 /* a front door, for somebody. The bank is made of tiles, so this is drawn on top of them */
 burrow(q,p){q.save();q.translate(p.x,p.y);stamp(q,glow('#ffd36b',46),4,-14,1+.06*Math.sin(t*2));q.fillStyle='#e8c88a';q.beginPath();q.moveTo(-15,1);q.lineTo(-15,-16);q.arc(0,-16,15,Math.PI,0);q.lineTo(15,1);q.fill();q.fillStyle='#3a2416';q.beginPath();q.moveTo(-11,1);q.lineTo(-11,-15);q.arc(0,-15,11,Math.PI,0);q.lineTo(11,1);q.fill();q.fillStyle=rad(q,2,-6,13,'#ffe9a0','#ffb84a80','#ffb84a00');el(q,2,-6,10,11);q.fillStyle='#fffdf2';q.save();q.translate(0,-42);q.rotate(-.05);rrect(q,-31,-9,62,16,2);q.fill();q.fillStyle='#3a2614';q.font='800 7.4px '+TYPE;q.textAlign='center';if(flipped())q.scale(-1,1);q.fillText('MIND YOUR',0,-2.6);q.fillText('EVERYTHING',0,4.4);q.restore();q.fillStyle='#c4604a';rrect(q,-17,-1.6,34,4,1.4);q.fill();q.restore()},
 /* the same door from inside, now that it's the size of a cathedral's */
 mouth(q,p){q.save();q.translate(p.x,p.y);stamp(q,glow('#ffe9a0',190),0,-90,1);q.fillStyle='#e8c88a';q.beginPath();q.moveTo(-112,2);q.lineTo(-112,-120);q.arc(0,-120,112,Math.PI,0);q.lineTo(112,2);q.fill();q.fillStyle=lin(q,-220,0,'#1d120c','#5a3820');q.beginPath();q.moveTo(-92,2);q.lineTo(-92,-118);q.arc(0,-118,92,Math.PI,0);q.lineTo(92,2);q.fill();q.strokeStyle='#b98a5080';q.lineWidth=5;for(let i=0;i<7;i++){const a=Math.PI+(i+.5)/7*Math.PI;q.beginPath();q.moveTo(Math.cos(a)*93,-120+Math.sin(a)*93);q.lineTo(Math.cos(a)*111,-120+Math.sin(a)*111);q.stroke()}q.restore()},
 /* the end of the race */
 finish(q,p){q.save();q.translate(p.x,p.y);for(const x of[-74,74]){line(q,'#fff',15,x,4,x*.97,-206);line(q,'#7fb84a',9,x,4,x*.97,-206)}snip(q,new Path2D('M-92 -214C-40 -196 40 -196 92 -214L92 -160C40 -142 -40 -142 -92 -160Z'),'#fffdf4',7);q.save();q.clip(new Path2D('M-92 -214C-40 -196 40 -196 92 -214L92 -160C40 -142 -40 -142 -92 -160Z'));q.fillStyle='#1e1f21';for(let i=0;i<14;i++)for(const y of[-216,-168])if((i+(y>-200))%2)q.fillRect(-92+i*13.2,y+8-Math.abs(i-6.5)*1.2+8,13.2,10);q.restore();if(flipped())q.scale(-1,1);lettering(q,'FINISH',0,-172,34,'#ff5a7a');q.restore();
  const c=p.won?Math.abs(Math.sin(t*7))*14:0;for(let i=0;i<5;i++){const x=p.x+100+i*34;q.save();q.translate(x,p.y-(i%2?c:Math.abs(Math.cos(t*7))*(p.won?14:0)));ant(q,0,0,.95,i);line(q,'#6b4a2a',2.6,8,-22,12,-54);q.fillStyle=MOD[i%6];poly(q,12,-54,34,-47+Math.sin(t*6+i)*3,12,-38);q.fill();q.restore()}},
 /* flowers grow in this */
 sunbeam(q,p){const k=p.on?Math.min(1,(t-p.on)*1.4):0,a=.72+.1*Math.sin(t*1.6)+k*.18;stamp(q,glow('#fff6b8',170),p.x,p.y-60,1.2+k*.5);q.save();q.translate(p.x,p.y);q.globalAlpha=a;const g=q.createLinearGradient(0,-900,0,0);g.addColorStop(0,'#fffbe000');g.addColorStop(.35,'#fff6c0b0');g.addColorStop(1,'#ffe47af0');q.fillStyle=g;poly(q,110,-900,250,-900,74+k*30,0,-74-k*30,0);q.fill();q.fillStyle='#fffbe0b0';el(q,0,-1,82+k*40,13);if(!calm)for(let i=0;i<16;i++){const u=(t*.12+rnd(i))%1;q.globalAlpha=a*Math.sin(u*Math.PI);spark(q,lerp(0,130,u)+(rnd(i*3)-.5)*120,-u*620,3+rnd(i*7)*5,'#fff')}q.restore()}
});
/* an ant. She's in the middle of something */
function ant(q,x,y,s=1,n=0){
  q.save();q.translate(x,y);q.scale(s,s);const w=t*8+n*2;for(let i=0;i<3;i++){const a=Math.sin(w+i*2)*4;line(q,'#3a1f2a',2.6,-4+i*5,-12,-8+i*7+a,-7,-10+i*9+a,0)}
  q.fillStyle='#5a2c3c';el(q,-13,-14,10,7.6,-.15);el(q,0,-13,5.4,4.6);q.fillStyle='#74394c';el(q,11,-18,7.6,7);q.fillStyle='#ffffff30';el(q,-15,-17,4,2);q.fillStyle='#fff';el(q,13,-19.5,2.7,3.1);q.fillStyle='#1e1014';el(q,13.9,-19.2,1.4,1.7);
  for(const d of[0,1])line(q,'#3a1f2a',1.8,14,-24,18+d*4,-31,23+d*3,-30+Math.sin(t*5+n+d)*2);q.restore();
}
/* a leaf, a mast made out of a pine needle, and somebody's petal */
const boatSpr=n=>spr('boat'+n%6,190,170,q=>{q.translate(80,136);const c=MOD[n%6];line(q,'#fff',12,38,-4,44,-104);line(q,'#a87444',5.5,38,-4,44,-104);snip(q,new Path2D('M46 -106C92 -100 104 -56 78 -16C70 -30 56 -34 41 -32Z'),lin(q,-106,-16,'#ffffff',c),8);q.strokeStyle='#ffffff90';q.lineWidth=2;for(const u of[.3,.55,.8]){q.beginPath();q.moveTo(46-u*3,-104+u*66);q.quadraticCurveTo(70,-92+u*60,90-u*8,-70+u*44);q.stroke()}
  snip(q,new Path2D('M-76 -12C-40 -2 40 -2 82 -18C76 14 40 28 0 28C-40 28 -70 14 -76 -12Z'),lin(q,-14,28,'#a4dc72','#3f8f4c'),8);line(q,'#e2ffc4',2,-66,-4,0,18,72,-8);q.fillStyle='#fff';el(q,66,-60,0,0)},1.6);
function boat(q,m){
  const x=m.x+m.w/2,y=m.y;q.save();q.globalAlpha=m.a;q.translate(x,y);q.rotate(Math.sin(t*1.7+m.ph*30)*.03);const r=Math.sin(t*4.2+m.ph*9);
  q.drawImage(boatSpr(m.no),-80,-134,190,170);for(const[i,ax]of[[0,-46],[1,-14]]){ant(q,ax,2,.92,i+m.no);/* she's rowing */line(q,'#fff',6,ax+8,-10,ax-14+r*10,26);line(q,'#a87444',3,ax+8,-10,ax-14+r*10,26);q.fillStyle='#ffd23a';el(q,ax-15+r*10,28,4,7,.4)}
  if(flipped())q.scale(-1,1);q.restore();
}
/* a raindrop, close up */
const dropSpr=()=>spr('raindrop',100,126,q=>{q.translate(50,66);const p=new Path2D('M0 -58C10 -36 38 -18 38 14C38 40 20 54 0 54C-20 54 -38 40 -38 14C-38 -18 -10 -36 0 -58Z');q.fillStyle=rad(q,8,22,70,'#f4fff8d0','#c0f0f4c8','#6cc6e4d8','#3a8fd0e0');q.fill(p);q.lineWidth=3;q.strokeStyle='#ffffffd0';q.stroke(p);q.fillStyle='#ffffff60';el(q,2,34,24,11);q.fillStyle='#fffffff0';el(q,-15,0,8,13,.35);el(q,-17,22,3.6,4.4)});
const bigDaisy=n=>spr('bigdaisy'+n,230,96,q=>{q.translate(115,40);for(const[k,o]of[[1,0],[0,.18]])for(let i=0;i<15;i++){const a=i/15*TAU+o,x=Math.cos(a),y=Math.sin(a);if(k?y>=.1:y<.1)continue}
  const pet=(a,l,c)=>{const x=Math.cos(a)*l,y=Math.sin(a)*l*.3;q.save();q.fillStyle=c;q.strokeStyle='#c9d3ea';q.lineWidth=1.4;q.beginPath();const nx=-Math.sin(a)*13,ny=Math.cos(a)*6;q.moveTo(0,0);q.bezierCurveTo(x*.4+nx,y*.4+ny-2,x*.95+nx,y*.95+ny,x,y+4);q.bezierCurveTo(x*.95-nx,y*.95-ny,x*.4-nx,y*.4-ny-2,0,0);q.fill();q.stroke();q.restore()};
  const all=Array.from({length:n*2},(_,i)=>i/(n*2)*TAU+.1).sort((a,b)=>Math.sin(a)-Math.sin(b));for(const a of all)pet(a,106,Math.sin(a)<0?'#e6ecf8':'#ffffff');q.fillStyle=lin(q,-20,14,'#ffe98a','#ffc02e','#d98a18');q.beginPath();q.ellipse(0,-2,46,17,0,0,TAU);q.fill();q.fillStyle='#fff2a8';q.beginPath();q.ellipse(-6,-8,30,8,-.06,0,TAU);q.fill();q.fillStyle='#c97a10a0';for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt(i)*6.8;el(q,Math.cos(a)*r,-2+Math.sin(a)*r*.34,1.7,1.2)}},1.6);
function drawElse(q,m){
  if(m.k=='boat')boat(q,m);
  else if(m.k=='drop'){if(m.off)return;const w=calm?0:Math.sin(t*5+m.ph*20)*.05,a=Math.min(1,m.u*9,(1-m.u)*14);q.save();q.globalAlpha=a;q.translate(m.x+m.w/2,m.y+36);q.scale(1+w,1-w);q.drawImage(dropSpr(),-50,-66,100,126);q.restore()}
  else if(m.k=='daisy'){const x=m.x+m.w/2,g=m.gy??=(groundUnder(x,m.y+30)??ROWS*T)+6,k=m.z,s=calm?0:Math.sin(t*1.1+m.ph)*5;line(q,'#fff',22,x-10,g,x-30,(g+m.y)/2,x+s*.4,m.y+18);line(q,lin(q,m.y,g,'#8fd05a','#3f8a48'),15,x-10,g,x-30,(g+m.y)/2,x+s*.4,m.y+18);line(q,'#d6f7a880',4,x-13,g,x-33,(g+m.y)/2,x-3+s*.4,m.y+18);
    q.save();q.translate(x,m.y+6);q.rotate(s*.006);q.scale(1+k*.12,1-k*.24);q.drawImage(bigDaisy(m.left),-115,-40,230,96);q.restore()}
}
/* Franklin's letter. It didn't shrink */
function bigLetter(q,m){
  const w=m.w,n=10,wave=x=>calm?0:Math.sin(t*7-x*.028)*5*(m.go?1:.4);q.save();q.translate(m.x,m.y);
  const p=new Path2D();for(let i=0;i<=n;i++){const x=-14+i/n*(w+28);p[i?'lineTo':'moveTo'](x,wave(x))}for(let i=n;i>=0;i--){const x=-2+i/n*(w+36);p.lineTo(x+10,34+wave(x))}p.closePath();q.fillStyle='#00000022';q.save();q.translate(6,16);q.fill(p);q.restore();snip(q,p,'#fffaf0',9);q.fillStyle=lin(q,0,34,'#fffdf6','#f3e6cc');q.fill(p);
  q.strokeStyle='#d9c49a';q.lineWidth=2.6;q.beginPath();q.moveTo(-12,wave(-12)+1);q.lineTo(w*.5+4,22+wave(w*.5));q.lineTo(w+12,wave(w+12)+1);q.stroke();q.save();q.translate(w*.5+4,18+wave(w*.5));q.scale(1.35,.8);q.lineWidth=5;q.strokeStyle='#fff';q.stroke(heartP);q.fillStyle=RED;q.fill(heartP);q.restore();
  q.save();q.translate(w-6,17+wave(w));q.transform(1,0,.3,.72,0,0);q.fillStyle='#fff';q.fillRect(-15,-13,30,27);q.fillStyle='#8fd07a';q.fillRect(-12,-10,24,21);q.fillStyle='#2f6f3a';el(q,-4,-2,4.4,4.4);el(q,5,-2,4.4,4.4);q.fillStyle='#fff';el(q,-4,-2,2,2);el(q,5,-2,2,2);q.restore();q.restore();
  if(m.go==1&&!calm&&Math.random()<.5)bits.push({x:m.x+R(0,20),y:m.y+R(4,30),vx:R(-60,0),vy:R(-10,50),l:R(.4,1),c:pick(['#fff','#ffd6e2','#fff3a8']),r:R(3,7),a:0,k:5,g:20});
}
/* a water bear. They're real, they're half a millimeter long, and nothing upsets them */
function bear(q,f){
  const d=sgn(f.vx||-1),w=t*7+f.ph;q.save();q.translate(f.x,f.y+18);q.scale(d*1.12,1.12);
  const p=new Path2D('M-31 -8C-36 -30 -14 -37 2 -34C17 -33 27 -30 33 -23C41 -21 42 -10 34 -9C26 -2 -22 -1 -31 -8Z');
  for(let i=0;i<4;i++){const x=-22+i*14,a=Math.sin(w+i*1.7)*4;q.fillStyle='#fff';rrect(q,x-7+a*.4,-13,14,17,6);q.fill();q.fillStyle='#e8956a';rrect(q,x-5+a*.4,-12,10,14,5);q.fill();for(const k of[-2.6,0,2.6])line(q,'#8a4a34',1.4,x+k+a*.4,1,x+k*1.5+a*.4+1,4)}
  snip(q,p,lin(q,-36,0,'#ffd9b0','#f4a878'),7);q.strokeStyle='#d9825c80';q.lineWidth=2;for(const x of[-15,0,15]){q.beginPath();q.moveTo(x,-34);q.quadraticCurveTo(x+5,-18,x,-4);q.stroke()}q.fillStyle='#ffffff60';el(q,-8,-29,13,3.4,-.05);
  q.fillStyle='#f7b98c';el(q,37,-15,5.4,6);q.fillStyle='#8a4a3c';el(q,39.5,-15,2,2.8);q.fillStyle='#2a1a22';el(q,26,-22,2.7,3.2);q.fillStyle='#fff';el(q,25.2,-23.2,.9,1);q.fillStyle='#ff9f9f90';el(q,22,-14,4,2.4);q.restore();
}

/* ================= the small hours ================= */
LOOK['1s']={dirt:'#6b4a34',dirt2:'#7f5a40',stone:'#c9b79a',g:['#b6e86a','#5fae48','#86cc56'],stem:'#4f9a48',leaf:'#6cba58'};
ELSE.small={i:1,li:'1s',track:'small',
 jobs:()=>[
  ()=>strip('bg1sfar',1400,1240,(q,w,h)=>{for(let i=0;i<17;i++){const x=(i+rnd(i*3)*.7)/17*w,W=70+rnd(i*5)*76,H=560+rnd(i*7)*700,b=(rnd(i*11)-.5)*330;wrap(q,w,x,420,()=>blade(q,0,h+20,W,H,b,['#c8ea8c','#bce486','#d2ef98','#b2dd7e'][i%4],'#ffffff12'))}q.fillStyle=lin(q,h-520,h,'#9ad47a00','#7cc468');q.fillRect(0,h-520,w,520)},.45),
  ()=>strip('bg1smid',1700,1240,(q,w,h)=>{
   for(const[x,H,s]of[[260,1010,1],[1130,1130,1.25]])wrap(q,w,x,260,()=>{/* a daisy, from underneath */blade(q,0,h+10,30,H,60,'#5fae58','#9fdc84');q.save();q.translate(60,h-H);q.scale(s,s);for(let i=0;i<17;i++){const a=i/17*TAU;q.save();q.scale(1,.42);q.rotate(a);q.fillStyle=i%2?'#ffffff':'#eef3ff';q.beginPath();q.moveTo(-14,-20);q.bezierCurveTo(-30,-90,-22,-170,0,-176);q.bezierCurveTo(22,-170,30,-90,14,-20);q.fill();q.strokeStyle='#c4d2ee';q.lineWidth=3;q.stroke();q.restore()}q.fillStyle=lin(q,-24,30,'#8fd05a','#4f9a48');q.beginPath();q.ellipse(0,6,46,22,0,0,TAU);q.fill();q.restore()});
   for(let i=0;i<8;i++){const x=(i+rnd(i*3+7)*.6)/8*w,W=54+rnd(i*5)*44,H=420+rnd(i*7+3)*640,b=(rnd(i*11+4)-.5)*380;wrap(q,w,x,440,()=>{blade(q,0,h+20,W,H,b,lin(q,h-H,h,'#a6e06a',['#4fa254','#5fb25a','#3f9450'][i%3]),'#dcffb038');for(let k=0;k<2;k++){const u=.3+rnd(i*13+k)*.55,yy=h-H*u,xx=b*u*u+(k%2?1:-1)*W*.34*(1-u);if(rnd(i+k*5)>.6)dewdrop(q,xx,yy,9+rnd(i*17+k)*17)}})}},.7),
  ()=>strip('bg1snear',1500,460,(q,w,h)=>{const f=roll(w,[[1,26,0],[3,22,2],[8,7,1]]),y=x=>230+f(x);
   for(const[x,s]of[[190,1.1],[980,1.15]])wrap(q,w,x,150,()=>{/* clover */const b=y(x)+20;line(q,'#3f8f4c',13*s,0,b,-14*s,b-90*s,0,b-150*s);for(const a of[-2.2,-.95,-1.57+3.1]){q.save();q.translate(0,b-152*s);q.rotate(a+1.57);q.scale(s,s*.8);q.fillStyle=lin(q,-96,0,'#8fdc6a','#3f9a50');q.beginPath();q.moveTo(0,4);q.bezierCurveTo(-60,-14,-66,-88,-26,-92);q.quadraticCurveTo(-4,-92,0,-74);q.quadraticCurveTo(4,-92,26,-92);q.bezierCurveTo(66,-88,60,-14,0,4);q.fill();q.strokeStyle='#d8ffb840';q.lineWidth=4;q.beginPath();q.moveTo(-34,-52);q.quadraticCurveTo(0,-74,34,-52);q.stroke();q.restore()}});
   land(q,w,h,y,'#6fbe58','#2f7a48');for(let i=0;i<110;i++){const x=rnd(i)*w,b=y(x)+rnd(i*3)*20;q.strokeStyle=['#7fce5e','#5fae52','#8ad468'][i%3];q.lineWidth=3;q.lineCap='round';q.beginPath();q.moveTo(x,b+8);q.lineTo(x+(rnd(i*5)-.5)*9,b-8-rnd(i*7)*12);q.stroke()}
   for(let i=0;i<5;i++)dewdrop(q,rnd(i*9)*(w-60)+30,y(rnd(i*9)*(w-60)+30)+30+rnd(i*4)*80,6+rnd(i*2)*11)}),
  ()=>soft('bg1sblade',240,940,(q,w,h)=>{blade(q,70,h+8,86,900,90,'#2f7a40','#5aa85a');blade(q,150,h+8,60,620,-70,'#3f8f48','#7cc46a')},14,.2,'b')],
 sky(q){const v=sceneV;fillSky(q,'#fffbd0','#dff5a0','#a8dc80');const x=v.w*.7-cam.x*.004%40,y=v.top+v.h*.12;stamp(q,glow('#fff6b0',260),x,y,1.5);rays(q,x,y,'#ffffff12',10);
  if(!calm)for(let i=0;i<6;i++){const s=.4+rnd(i*3)*1.5,X=((i*137+t*5*s-cam.x*.03*s)%(v.w+240)+v.w+240)%(v.w+240)-120,Y=v.top+((i*211-t*8*s-cam.y*.06)%(v.h+200)+v.h+200)%(v.h+200)-100;q.globalAlpha=.2+.14*Math.sin(t*.8+i);stamp(q,spr('bokeh'+i%3,120,120,k=>{k.fillStyle=['#fffce0','#f4ffb8','#ffe0ea'][i%3];el(k,60,60,54,54);k.strokeStyle='#ffffff';k.lineWidth=3;k.beginPath();k.arc(60,60,53,0,TAU);k.stroke()},.5),X,Y,s)}q.globalAlpha=1},
 back(q){
  const z=zoneAt(P.x)||L.zones[0],v=sceneV;pan(q,cache.get('bg1sfar'),.1,650-1240,.1);
  /* that isn't a hill. That's Franklin */
  {const X=v.w*.7+(z.a*T-cam.x)*.17,Y=(v.h>v.w?330:350)-cam.y*.17,blink=(t*.31)%1>.965?1:0,lx=cl((P.x-cam.x-X)/300,-1,1);if(X>-420){z.frank=[X,Y];q.save();q.translate(X,Y);q.scale(6.6,6.6);q.globalAlpha=.96;
   q.fillStyle=lin(q,-46,20,'#a6d97c','#86c46c','#78b866');q.beginPath();q.moveTo(-62,40);q.bezierCurveTo(-60,-34,60,-34,62,40);q.fill();for(const d of[-1,1]){q.fillStyle='#98d074';el(q,d*21,-20,15.5,15);q.fillStyle='#eef4c6';el(q,d*21,-21,11.6,11.2);if(blink){q.fillStyle='#8cc86c';el(q,d*21,-21,12,11.6);line(q,'#5f9a58',1.4,d*21-10,-17,d*21,-13,d*21+10,-17)}else{q.fillStyle='#4a6a4c';el(q,d*21+lx*4,-20+cl((P.y-cam.y-Y)/400,-.6,1)*3,6.4,4.4);q.fillStyle='#fff';el(q,d*21+lx*4-2,-22,1.5,1.3)}}
   line(q,'#5f9a58',1.7,-36,10,0,22,36,10);q.fillStyle='#5fa45a50';for(const[a,b]of[[-40,4],[33,-2],[8,-12],[-8,0]])el(q,a,b,4.6,3);q.restore();q.globalAlpha=1}}
  pan(q,cache.get('bg1smid'),.3,640-1240,.3);pan(q,cache.get('bg1snear'),.56,250);under(q,250+458-cam.y*.56,hazed('bg1snear','#2f7a48'))},
 front(q,v){const c=cache.get('bg1sblade');if(!c)return;const p=1.7,gap=1700,off=cam.x*p;for(let n=Math.floor((off-300)/gap);n*gap-off<v.w+100;n++){const x=n*gap+rnd(n)*300-off,far=Math.abs(x+110-(P.x-cam.x));q.globalAlpha=.42*cl((far-70)/170,.12,1);q.drawImage(c,x,v.top+v.h-(v.h>v.w?760:520),240,940*(v.h>v.w?.86:.6))}q.globalAlpha=1},
 air(q,v){const z=zoneAt(P.x);if(z?.hello&&z.frank){const a=t-z.hello,s=a<4.2?BUBBLES.bigfrank[0]:a<8.4?BUBBLES.bigfrank[1]:null;if(s)bubble(q,cl(z.frank[0],150,v.w-150),z.frank[1]-245,s,a<4.2?a:a-4.2,1.25)}}
};
