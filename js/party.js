'use strict';
/* Flower Guy: nobody gets hurt in this garden. Anybody he lands on joins in.
   Beetles spin on their backs, snails turn into record players, and wasps give up being wasps.
   And the pinatas, which are made of paper, hang from nowhere in particular, and are full of hearts. */

/* ================= joining in ================= */
function join(f){
  if(SIM)return;L.jig.push({k:f.kind,x:f.x,y:f.y,vy:-300,vx:(f.x-P.x||1)>0?60:-60,t:0,n:L.jig.length,f:{...f,dead:0}});if(L.jig.length>26)L.jig.shift();
  /* three with one dance */
  if(L.mob!=null&&++L.mob==3)ev('bowling');
}
function stepJig(dt){
  for(const j of L.jig){j.t+=dt;
    if(j.k=='wasp'||j.k=='pike'){j.y-=dt*(40+j.t*26);j.x+=Math.sin(j.t*2.4+j.n)*70*dt+24*dt;continue}
    if(j.k=='spider'){j.y+=Math.sin(j.t*3)*40*dt;continue}
    if(!j.on){j.vy+=1500*dt;const y=j.y+j.vy*dt,g=groundUnder(j.x,j.y-4);if(g!=null&&j.vy>0&&y+18>=g){j.y=g-18;if(j.vy>240)j.vy*=-.35;else j.on=1}else j.y=y;const nx=j.x+j.vx*dt;if(!solid(Math.floor((nx+sgn(j.vx)*18)/T),Math.floor(j.y/T)))j.x=nx}}
  if(L.jig.some(j=>j.t>7&&(j.k=='wasp'||j.k=='pike')||j.y>ROWS*T+300))L.jig=L.jig.filter(j=>!(j.t>7&&(j.k=='wasp'||j.k=='pike')||j.y>ROWS*T+300));
  stepPins(dt);
}
const note=(q,x,y,s,c)=>{q.save();q.translate(x,y);q.scale(s,s);q.fillStyle=c;el(q,-4,7,5,3.8,-.4);q.fillRect(-.6,-9,2.4,16);q.beginPath();q.moveTo(1.6,-9);q.quadraticCurveTo(9,-6,7,2);q.quadraticCurveTo(7,-3,1.6,-4);q.fill();q.restore()};
const notes=(q,x,y,tt,n=2,c=0)=>{if(calm)return;for(let i=0;i<n;i++){const k=(tt*.55+i/n)%1;q.globalAlpha=Math.sin(k*Math.PI);note(q,x+Math.sin(k*5+i*3)*18+(i-.5)*16,y-k*62,1.05,MOD[(i+c+Math.floor(tt*.55+i/n))%6])}q.globalAlpha=1};
function drawJig(q,seen){
  for(const j of L.jig){if(!seen(j.x,80))continue;const b=j.t*3.1,bt=Math.abs(Math.sin(b*Math.PI));
    if(j.k=='wasp'||j.k=='pike'){q.globalAlpha=cl((7-j.t)*1.4,0,1);q.save();q.translate(j.x,j.y);q.rotate(Math.sin(j.t*3)*.3);wings(q,.95,.35+.65*Math.abs(Math.sin(t*13+j.n)),MOD[(j.n*2+1)%6],'#fff6fb');q.fillStyle='#2a1a22';el(q,0,0,2.6,11);line(q,'#2a1a22',1.6,0,-10,-5,-18);line(q,'#2a1a22',1.6,0,-10,5,-18);q.restore();q.globalAlpha=1;continue}
    q.save();q.translate(j.x,j.y);
    if(j.k=='beetle'){const spin=j.t%7<3.4;q.translate(0,18);if(spin){/* on his back, and very good at it */q.translate(0,-22);q.rotate(Math.PI+Math.sin(j.t*1.7)*.2);q.scale(Math.cos(j.t*11+j.n),1);q.translate(0,-4)}else{q.translate(Math.sin(b*Math.PI)*7,-bt*13);q.rotate(Math.sin(b*Math.PI)*.22)}foeDraw(q,{...j.f,x:0,y:-18,vx:spin?1:Math.floor(b)%2?60:-60})}
    else if(j.k=='spider'){q.rotate(Math.sin(j.t*4)*.5);foeDraw(q,{...j.f,x:0,y:0})}
    else{q.translate(0,-bt*12);q.rotate(Math.sin(b*Math.PI)*.18);foeDraw(q,{...j.f,x:0,y:0,up:1,w:0,vx:Math.floor(b)%2?60:-60})}
    q.restore();notes(q,j.x,j.y-26,j.t+j.n,2,j.n)}
}

/* ================= pinatas ================= */
const PIN=150;
function stepPins(dt){
  for(const p of L.pins){if(p.got)continue;p.cool-=dt;p.va+=(-p.a*17-p.va*.55)*dt;p.a+=p.va*dt;p.z=Math.max(0,p.z-dt*4);const x=p.x+Math.sin(p.a)*PIN,y=p.y-PIN+Math.cos(p.a)*PIN;p.bx=x;p.by=y;
    if(p.cool>0||mode!='play'||P.fell||P.cut)continue;const top=P.y-P.h-P.n,cy=cl(y,top+6,P.y-10);if(Math.hypot(P.x-x,cy-y)>50)continue;
    const d=sgn(P.vx||x-P.x||1);p.va+=d*(3.4+Math.abs(P.vx)/95);p.cool=.32;p.z=1;p.hp--;if(P.vy<-80)P.vy*=.55;Snd.fx.whack?.();jolt(.08,.03);confetti(x,y,p.hp>0?9:34);
    if(p.hp>0)spill(x,y,3);else{p.got=t;spill(x,y,12);Snd.fx.pop();Snd.fx.gold();L.hoops.push({x,y,c:GOLD,r:120,t:.1});save.stats.pins=(save.stats.pins||0)+1;ev('pinata')}}
}
function confetti(x,y,n){if(SIM)return;n=Math.ceil(n*.6);for(let i=0;i<n;i++){const a=R(0,TAU),v=R(90,360);bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-140,l:R(.7,1.5),c:MOD[i%6],r:R(5,9),a:R(0,6),k:4,g:520})}}
/* papier mache: a star, a fish or a moon, covered in little paper fringes */
const PINP=[(()=>{const p=new Path2D();for(let i=0;i<10;i++){const a=-Math.PI/2+i/10*TAU,r=i%2?21:44;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();return p})(),new Path2D('M40 0C26 -30 -16 -32 -28 -5L-46 -23C-41 -8 -41 8 -46 23L-28 5C-16 32 26 30 40 0Z'),new Path2D('M14 -42C-26 -40 -42 -14 -36 12C-30 36 -4 48 22 38C-2 30 -14 14 -12 -8C-10 -24 0 -36 14 -42Z')];
const pinSpr=k=>spr('pin'+k,120,120,q=>{q.translate(60,60);const p=PINP[k%3];q.lineJoin='round';q.strokeStyle='#fff';q.lineWidth=11;q.stroke(p);q.save();q.clip(p);for(let r=0;r<12;r++){const y=50-r*9;q.fillStyle=MOD[(r+k*2)%6];q.fillRect(-56,y-9,112,10);q.beginPath();for(let x=-56;x<56;x+=7){q.moveTo(x,y);q.lineTo(x+3.5,y+7);q.lineTo(x+7,y)}q.fill()}q.fillStyle='#ffffff2c';el(q,-16,-20,20,14,-.6);q.restore();
  q.fillStyle='#fff';const e=k%3==1?[[17,-5]]:k%3==2?[[-22,-4]]:[[-8,-4],[9,-4]];for(const[x,y]of e){q.fillStyle='#fff';el(q,x,y,7,7);q.fillStyle='#1e1f21';el(q,x+1,y+1,3.6,3.6)}q.strokeStyle='#1e1f21';q.lineWidth=2.6;q.lineCap='round';q.beginPath();if(k%3==1)q.arc(25,6,5,.4,2.2);else if(k%3==2)q.arc(-24,10,6,.3,2.2);else q.arc(0,7,6,.3,2.8);q.stroke()});
function drawPins(q,seen){
  for(const p of L.pins){if(p.got||!seen(p.x,240))continue;const x=p.bx??p.x,y=p.by??p.y;line(q,'#fff6',5,p.x,p.y-PIN-700,p.x,p.y-PIN,x,y-34);line(q,'#e9d9b0',2.4,p.x,p.y-PIN-700,p.x,p.y-PIN,x,y-34);
    q.save();q.translate(x,y);q.rotate(-p.a*.8);const s=1+p.z*.16;q.scale(s,2-s);for(const[a,b,c]of[[-24,26,0],[0,34,1],[24,26,2]])for(let k=0;k<4;k++)line(q,MOD[(c*2+k)%6],2.4,a+k*2-3,b,a+k*2-5+Math.sin(t*3+k+a)*3,b+15,a+k*2-3+Math.sin(t*3+k+a+1)*6,b+28);q.drawImage(pinSpr(p.k),-60,-60,120,120);q.restore()}
}
/* a drum. He's the stick */
const drumSpr=gl=>spr('drum'+gl,104,84,q=>{q.translate(52,80);const a=gl?['#2a8f86','#0f4f55']:['#ff5a6e','#a91f4a'],g=gl?'#8affdc':'#ffd23a';q.fillStyle=lin(q,-56,0,...a);q.beginPath();q.moveTo(-40,-56);q.quadraticCurveTo(-36,-26,-24,0);q.lineTo(24,0);q.quadraticCurveTo(36,-26,40,-56);q.closePath();q.lineJoin='round';q.strokeStyle='#fff';q.lineWidth=7;q.stroke();q.fill();
  q.strokeStyle=g;q.lineWidth=3;q.beginPath();for(let i=0;i<=8;i++){const u=i/8,y=i%2?-5:-46;q[i?'lineTo':'moveTo'](lerp(-36,36,u)*(i%2?.68:1),y)}q.stroke();q.fillStyle=g;q.fillRect(-26,-6,52,5);q.fillStyle='#fff';q.beginPath();q.ellipse(0,-56,45,12,0,0,TAU);q.fill();q.fillStyle=gl?'#c8fff0':'#fff3da';q.beginPath();q.ellipse(0,-57,39,9,0,0,TAU);q.fill();q.fillStyle=gl?'#7ff0d0':'#f3d9a8';q.beginPath();q.ellipse(0,-57,17,4,0,0,TAU);q.fill()});
