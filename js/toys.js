'use strict';
/* Flower Guy: things to play with.
   Big seeds that want kicking into flowerpots, and grow into something he can bounce on.
   A kite that somebody let go of.
   And stars that fell asleep over the water. Everybody he wakes takes its place in the sky. */

/* ================= seeds and pots ================= */
const SEEDR=25;
function stepToys(dt){
  for(const s of L.seeds){
    if(s.in)continue;const near_=Math.abs(s.x-P.x)<T*18;if(!near_&&!s.vx&&!s.vy)continue;
    s.vy=Math.min(s.vy+1500*dt,900);s.sq=Math.max(0,(s.sq||0)-dt*4);s.cool=(s.cool||0)-dt;const r=SEEDR;
    /* walls, and then the floor */
    let nx=s.x+s.vx*dt;if(solid(Math.floor((nx+sgn(s.vx)*r)/T),Math.floor((s.y-6)/T))){s.vx*=-.62;nx=s.x;if(Math.abs(s.vx)>70)Snd.fx.bonk?.(.6)}s.x=nx;
    let ny=s.y+s.vy*dt;const ty=Math.floor((ny+r)/T);if(s.vy>=0&&[-.5,0,.5].some(k=>cell(Math.floor((s.x+k*r)/T),ty))&&s.y+r<=ty*T+14){ny=ty*T-r;if(s.vy>150){Snd.fx.bonk?.(Math.min(1,s.vy/700));s.sq=Math.min(1,s.vy/600);s.vy*=-.56}else s.vy=0;s.vx*=Math.pow(.42,dt)}else if(s.vy<0&&solid(Math.floor(s.x/T),Math.floor((ny-r)/T))){s.vy*=-.4;ny=s.y}s.y=ny;s.rot=(s.rot||0)+s.vx*dt/r;if(Math.abs(s.vx)<5&&!s.vy)s.vx=0;
    if(s.y>ROWS*T+260){s.x=s.x0;s.y=s.y0-T*4;s.vx=s.vy=0;puff(s.x,s.y,'#fff',12,200);Snd.fx.pop();continue}
    /* him */
    if(mode=='play'&&!P.fell&&!P.cut&&s.cool<=0){const cy=cl(s.y,P.y-P.h-P.n,P.y-6),dx=s.x-P.x,dy=s.y-cy,d=Math.hypot(dx,dy);
      if(d<r+17){const on=P.vy>90&&P.y<s.y+6;s.cool=.12;
        if(on){jump(jumpHeld()?920:680);P.boost=1;s.sq=1;s.vy=Math.max(s.vy,0);s.vx+=dx*3;Snd.fx.drum((s.n=(s.n||0)+1)%6);puff(s.x,s.y-r,'#fff',5,140)}
        else{const k=sgn(dx||P.face),v=Math.abs(P.vx);s.vx=k*(150+v*1.12);s.vy=Math.min(s.vy,-(250+v*1.05+(P.vy<-100?190:0)));s.sq=.6;Snd.fx.bonk?.(.9);puff(s.x-k*r,s.y,'#ffe9b0',5,150);if(!s.kicked){s.kicked=1;Dir.line('seed')}}}}
    /* anybody it rolls into joins in */
    if(Math.abs(s.vx)>90)for(const f of L.foes)if(!f.dead&&!f.in&&f.kind!='bag'&&Math.hypot(f.x-s.x,f.y-s.y)<r+20){kill(f);s.vy=-260}
    for(const p of L.pots)if(!p.on&&s.vy>0&&Math.abs(s.x-p.x)<62&&s.y>p.y-104&&s.y<p.y-40){s.in=1;plantSeed(p)}
    /* it knows where it wants to go */
    for(const p of L.pots)if(!p.on&&s.vy>0&&Math.abs(s.x-p.x)<120&&s.y<p.y-60&&s.y>p.y-300)s.vx+=((p.x-s.x)*4.2-s.vx)*Math.min(1,dt*5);
  }
  for(const p of L.pots)if(p.on){const k=smooth(cl((t-p.on-.35)/1.1,0,1));p.m.y=p.m.y0=lerp(p.y-70,p.y-p.tall*T,k);p.m.off=k<.9;if(k>0&&k<1)Snd.fx.rise(k)}
}
/* down it goes, and up it comes */
function plantSeed(p){
  p.on=t;Snd.fx.pop();Snd.fx.gold();confetti(p.x,p.y-90,30);spill(p.x,p.y-90,10);jolt(.12,.04);save.stats.pots=(save.stats.pots||0)+1;ev('potted');say(p.x,p.y-150,'Planted!',LEM,1.5);
  act(function*(){yield 1.5;const h=growPetal();if(h)say(p.x,p.y-p.tall*T-60,'Petal!',TINT[h][1],1.2);for(let k=0;k<9;k++){const a=k/9*TAU;L.hearts.push({x:p.x+Math.cos(a)*T*1.5,y:p.y-(p.tall+4.6)*T+Math.sin(a)*T*1.5,late:1})}Snd.fx.power()});
}
const toys=(b,L,plat,X,Y)=>({
  seed(dx,y=L.h){L.seeds.push({x:X(dx+.5),y:Y(y)-SEEDR,x0:X(dx+.5),y0:Y(y)-SEEDR,vx:0,vy:0,k:L.seeds.length})},
  pot(dx,y=L.h,tall=5.2){const m=plat('daisy',dx-1.05,y+1,3.1,{z:0,left:9,off:1,pot:1,land(m){m.z=1;jump(1120);P.boost=1;P.boosted=0;if(!SIM){Snd.fx.cloud?.();spill(m.x+m.w/2,m.y-20,2)}}});m.reset=()=>{};L.pots.push({x:X(dx+.5),y:Y(y),tall,m,k:L.pots.length})},
  stars(...p){const s=L.gary={n:0,of:p.length,on:[],m:[]};p.forEach(([x,y],k)=>{s.m.push(plat('cloud',x,y,2.5,{z:0,star:k,land(m){m.z=1;jump(1010);P.boost=1;P.boosted=0;if(!SIM)wakeStar(m)}}));const n=p[k+1];b.h(n?(x+n[0])/2+.8:x+.8,Math.max(y,n?.[1]||0)+3.3)})}
});
/* it was only pretending to be asleep */
function wakeStar(m){
  const s=L.gary,x=m.x+m.w/2,y=m.y+38;Snd.fx.star?.(m.star);navigator.vibrate?.(12);if(m.lit!=null){puff(x,m.y,'#fff3b0',5,120);return}
  m.lit=t;s.on[m.star]=1;s.n++;save.stats.stars=(save.stats.stars||0)+1;spill(x,m.y-20,2);say(x,m.y-64,['Hm?','Oh!','Is it time?','Five more minutes.','I\u2019m up, I\u2019m up.','Who\u2019s there?','Ooh.','Good evening.'][m.star%8],'#fff3b0',1.3);
  for(let i=0;i<14;i++){const a=i/14*TAU,v=R(90,190);bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(.6,1.1),c:pick(['#fff3b0','#ffffff','#ffd56a']),r:R(6,11),a:0,k:5,g:60})}
}

/* ================= the pictures ================= */
const seedSpr=k=>spr('bigseed'+k,80,80,q=>{q.translate(40,40);const c=[['#ffd98a','#d9923a','#8a5220'],['#ffb6cc','#e0608a','#8a2450'],['#bfe6ff','#5aa0dc','#2a5a94']][k%3];snip(q,new Path2D('M0 -29C24 -26 30 4 22 18C14 30 -14 30 -22 18C-30 4 -24 -26 0 -29Z'),rad(q,-8,-10,46,...c),8);q.strokeStyle=c[2]+'70';q.lineWidth=2.4;for(const x of[-9,0,9]){q.beginPath();q.moveTo(x*.3,-26);q.quadraticCurveTo(x*1.7,0,x,24);q.stroke()}q.fillStyle='#ffffff70';el(q,-9,-13,5,8,.5);smile(q,1,2,1.05,'#4a2a18')});
function drawSeed(q,s){if(s.in)return;const k=s.sq||0;q.save();q.translate(s.x,s.y+k*5);q.scale(1+k*.22,1-k*.22);q.rotate(s.rot||0);q.drawImage(seedSpr(s.k),-40,-40,80,80);q.restore();if(!s.kicked&&!calm){const u=(t*.8)%1;q.globalAlpha=1-u;q.strokeStyle='#fff';q.lineWidth=3;q.beginPath();q.arc(s.x,s.y,SEEDR+6+u*22,0,TAU);q.stroke();q.globalAlpha=1}}
const potSpr=k=>spr('bigpot'+k%3,150,120,q=>{q.translate(75,112);const c=[['#ff9a6a','#c4502a'],['#8ad0c0','#2f8a86'],['#c9a0ff','#7a48c8']][k%3];snip(q,new Path2D('M-50 -66L-38 0L38 0L50 -66Z'),lin(q,-66,0,...c),9);snip(q,new Path2D('M-60 -88L60 -88L56 -62L-56 -62Z'),lin(q,-88,-62,mix(c[0],'#ffffff',.25),c[0]),9);q.save();q.setLineDash([7,6]);q.strokeStyle='#ffffffa0';q.lineWidth=2.4;q.lineCap='round';q.beginPath();q.moveTo(-50,-75);q.lineTo(50,-75);q.stroke();q.restore();q.save();q.translate(0,-32);q.scale(1.1,1.1);q.fillStyle='#ffffffd8';q.fill(heartP);q.restore()});
function drawPotBack(q,p){q.fillStyle='#3a2018';el(q,p.x,p.y-88,55,9)}
function drawPotFront(q,p){const k=p.on?Math.max(0,1-(t-p.on)*2.4):0;q.save();q.translate(p.x,p.y);q.scale(1+k*.12*Math.sin(t*30),1-k*.12*Math.sin(t*30));q.drawImage(potSpr(p.k),-75,-112,150,120);q.restore();
  if(!p.on&&!calm&&L.seeds.some(s=>!s.in&&Math.abs(s.x-p.x)<T*13)){const y=p.y-128+Math.sin(t*4)*7;q.fillStyle='#fff';poly(q,p.x-19,y-12,p.x+19,y-12,p.x,y+15);q.fill();q.fillStyle=PINK;poly(q,p.x-12,y-8,p.x+12,y-8,p.x,y+8);q.fill()}}

/* ================= a kite. He stands on the bar that hangs under it ================= */
const kiteSpr=()=>spr('kite',240,280,q=>{q.translate(120,140);snip(q,new Path2D('M0 -120L84 -24L0 118L-84 -24Z'),'#fff',12);for(const[p,c]of[['M0 -120L84 -24L0 -24Z','#ff6a86'],['M0 -120L-84 -24L0 -24Z','#ffd23a'],['M84 -24L0 118L0 -24Z','#5ac0f0'],['M-84 -24L0 118L0 -24Z','#8a6af0']]){q.fillStyle=c;q.fill(new Path2D(p))}q.strokeStyle='#ffffffb0';q.lineWidth=3;q.setLineDash([9,7]);q.beginPath();q.moveTo(0,-112);q.lineTo(0,110);q.moveTo(-78,-24);q.lineTo(78,-24);q.stroke();q.setLineDash([]);q.fillStyle='#fff';el(q,-21,-38,11,12);el(q,21,-38,11,12);q.fillStyle='#1e1f21';el(q,-18,-36,5,6);el(q,24,-36,5,6);q.strokeStyle='#1e1f21';q.lineWidth=4;q.lineCap='round';q.beginPath();q.arc(1,-14,14,.3,2.84);q.stroke()},1.5);
function kite(q,m){
  const x=m.x+m.w/2,y=m.y,sw=calm?0:Math.sin(t*1.7)*.09,kx=x+Math.sin(t*1.3)*16,ky=y-T*5.4;
  /* its tail */for(const[c,w]of[['#fff',7],['#ff9ab0',3]]){q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(kx,ky+110);for(let i=1;i<9;i++)q.lineTo(kx-i*21-(m.go==1?i*7:0),ky+104+Math.sin(t*5-i*.8)*13+i*7);q.stroke()}for(let i=2;i<9;i+=2){const X=kx-i*21-(m.go==1?i*7:0),Y=ky+104+Math.sin(t*5-i*.8)*13+i*7;q.fillStyle=MOD[i/2%6];q.save();q.translate(X,Y);q.rotate(Math.sin(t*4+i)*.5);poly(q,0,0,-14,-9,-14,9);q.fill();poly(q,0,0,14,-9,14,9);q.fill();q.restore()}
  for(const s of[-1,1]){line(q,'#fff',5,x+s*m.w*.44,y+4,kx+s*30,ky+30);line(q,'#a5764a',2,x+s*m.w*.44,y+4,kx+s*30,ky+30)}q.save();q.translate(kx,ky);q.rotate(sw+(m.go==1?.2:0));q.drawImage(kiteSpr(),-120,-140,240,280);q.restore();
  q.fillStyle='#fff';rrect(q,m.x-7,y-5,m.w+14,19,9);q.fill();q.fillStyle=lin(q,y,y+12,'#f0c07a','#b9793a');rrect(q,m.x-3,y-1,m.w+6,11,5);q.fill();
}

/* ================= the stars, awake and asleep ================= */
const starEdge=r=>{const p=new Path2D();for(let i=0;i<=60;i++){const a=i/60*TAU-Math.PI/2,d=r*(.77+.23*Math.cos((a+Math.PI/2)*5));p.lineTo(Math.cos(a)*d,Math.sin(a)*d)}p.closePath();return p};
const starSpr=up=>spr('bedstar'+up,140,140,q=>{q.translate(70,72);snip(q,starEdge(56),up?rad(q,-10,-14,66,'#fffbe0','#ffdf6a','#ffb43a'):rad(q,-10,-14,66,'#d5dcff','#9aa8e6','#6b7ac2'),10);q.save();q.setLineDash([6,6]);q.strokeStyle='#ffffffa8';q.lineWidth=2;q.stroke(starEdge(46));q.restore();
  q.strokeStyle=q.fillStyle=up?'#5a3410':'#2b356e';q.lineWidth=3.4;q.lineCap='round';if(up){for(const s of[-1,1]){el(q,s*13,-4,4.6,6);q.save();q.fillStyle='#fff';el(q,s*13+1.6,-6,1.7,2);q.restore()}q.beginPath();q.arc(0,3,9,.25,2.9);q.stroke();q.fillStyle='#ff8a6a90';for(const s of[-1,1])el(q,s*24,6,6,4)}
  else{for(const s of[-1,1]){q.beginPath();q.arc(s*13,-5,6,.2,2.94);q.stroke()}el(q,1,9,3.4,4);/* its nightcap */const c=new Path2D('M-25 -30C-16 -56 18 -60 40 -30C28 -38 26 -26 25 -24C8 -34 -10 -36 -25 -30Z');snip(q,c,'#ff9ab8',5);q.fillStyle='#fff';el(q,42,-26,7,7)}});
/* one of them, on its string, and the thread that joins it to the next */
function bedStar(q,m){
  const s=L.gary,up=m.lit!=null,k=m.z,x=m.x+m.w/2,y=m.y+38,top=cam.y+sceneV.top-20,n=s.m[m.star+1];line(q,'#ffffff40',1.6,x,top,x,y-40);
  if(up&&n&&n.lit!=null){const u=smooth((t-Math.max(m.lit,n.lit))*2),a=n.x+n.w/2,b=n.y+38,X=lerp(x,a,u),Y=lerp(y,b,u);thread(q,x,y,(x+X)/2,(y+Y)/2+30*u,X,Y,1)}
  if(up)stamp(q,glow('#ffe27a',90),x,y,1.15+(calm?0:Math.sin(t*2.4+m.star)*.06));
  q.save();q.translate(x,y+k*9);q.scale(1+k*.2,1-k*.26);q.rotate(calm?0:Math.sin(t*(up?2.2:.9)+m.star)*(up?.09:.05));q.drawImage(starSpr(up?1:0),-70,-72,140,140);q.restore();
  if(!up&&!calm)for(let i=0;i<2;i++){const u=(t*.42+i*.5+m.star*.3)%1;q.globalAlpha=Math.sin(u*Math.PI)*.8;q.fillStyle='#dfe6ff';q.font=(12+u*9)+'px '+BIG;q.fillText('z',x+34+u*16+Math.sin(u*6)*4,y-38-u*38)}q.globalAlpha=1;
}
function thread(q,x,y,cx,cy,X,Y,k){q.save();q.globalAlpha*=.3;line(q,'#fff0a8',11*k,x,y,cx,cy,X,Y);q.restore();q.save();q.setLineDash([9*k,8*k]);line(q,'#fff3b8',3.4*k,x,y,cx,cy,X,Y);q.restore()}

/* ---------- so that is what the moon was ---------- */
const GARY=[[-106,52],[-54,68],[6,72],[62,63],[96,30],[104,-14],[86,-60],[130,-56]],JOIN=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[5,7]];
/* o.at: when each star went up. o.moon: when he turned out to be a snail */
function garyMajor(q,x,y,R0,o,floor=0){
  const k=R0/52,age=i=>o.at?o.at[i]==null?-1:t-o.at[i]:9,m=o.at?o.moon?cl((t-o.moon)*1.1,0,1):0:1,at=i=>{const u=outBack(cl(age(i)*1.7,0,1)),sw=calm?0:Math.sin(t*1.3+i)*2*k;return[x+GARY[i][0]*k,lerp(y+floor,y+GARY[i][1]*k+sw,u)]};
  if(m>0){q.save();q.globalAlpha*=.3*m;q.strokeStyle='#b8ccff';q.lineCap=q.lineJoin='round';q.lineWidth=36*k;q.beginPath();for(let i=0;i<6;i++)q.lineTo(...at(i));q.stroke();q.lineWidth=11*k;for(const e of[6,7]){q.beginPath();q.moveTo(...at(5));q.lineTo(...at(e));q.stroke()}q.restore();
    /* the shell */q.save();q.translate(x,y);q.strokeStyle='#8194d6';q.lineCap='round';q.lineWidth=6.5*k;q.setLineDash([11*k,9*k]);q.beginPath();for(let i=0;i<=90*smooth(m);i++){const u=i/90,a=-.6+u*TAU*1.75,d=(5+u*36)*k;q.lineTo(Math.cos(a)*d,Math.sin(a)*d)}q.stroke();q.restore()}
  for(const[a,b]of JOIN)if(age(a)>.4&&age(b)>.4){const[A,B]=at(a),[C,D]=at(b),u=smooth((Math.min(age(a),age(b))-.4)*3),X=lerp(A,C,u),Y=lerp(B,D,u);thread(q,A,B,(A+X)/2,(B+Y)/2+(b<5?5*k:0),X,Y,Math.max(.7,k*.62))}
  for(let i=0;i<8;i++){if(age(i)<0)continue;const[a,b]=at(i),e=i>5&&m>.5,z=(e?.3:.27)*k*(1+.5*Math.max(0,1-Math.abs(age(i)-.45)*3));stamp(q,glow('#ffe27a',90),a,b,z*2);q.save();q.translate(a,b);q.rotate(calm?0:Math.sin(t*1.6+i*2)*.16);q.scale(z,z);q.drawImage(starSpr(1),-70,-72,140,140);q.restore();
    if(e){q.fillStyle='#fff';el(q,a,b,12.5*k,12.5*k);q.fillStyle=INK;const w=(t+i*.03)%4.2<.13;el(q,a+Math.sin(t*.7)*3*k,b+2*k,5.6*k,w?1*k:6.6*k)}}
  if(m>.5){const[c,d]=at(4);q.globalAlpha*=cl((m-.5)*2,0,1);/* his scarf */line(q,'#fff',19*k,c-17*k,d-2*k,c+2*k,d+10*k,c+19*k,d-6*k);line(q,'#ff4668',12*k,c-17*k,d-2*k,c+2*k,d+10*k,c+19*k,d-6*k);line(q,'#fff',16*k,c-10*k,d+4*k,c-20*k,d+16*k,c-14*k,d+27*k);line(q,'#ff4668',10*k,c-10*k,d+4*k,c-20*k,d+16*k,c-14*k,d+27*k);q.globalAlpha=1}
}
/* the camera looks up, above the top of the scene */
function drawTilt(q,v){
  const p=L.tilt,k=p.k;if(k<=0)return;base();
  if(k<1&&!calm){const c=canvasOf('turn',W,H),r=c.getContext('2d');r.setTransform(1,0,0,1,0,0);r.drawImage(cv,0,0);q.setTransform(1,0,0,1,0,0);q.drawImage(c,0,k*H);base()}
  q.save();if(calm)q.globalAlpha=k;else q.translate(0,(k-1)*v.h);q.fillStyle=lin(q,v.top,v.top+v.h,'#02030d','#0a1236','#060a20');q.fillRect(0,v.top,v.w,v.h+1);
  for(let i=0;i<170;i++){q.globalAlpha=.3+.6*Math.abs(Math.sin(t*.7+i*1.3));q.fillStyle=i%6?'#fff':'#ffe6b8';const r=.8+rnd(i)*1.7;el(q,rnd(i*5+2)*v.w,v.top+rnd(i*3)*v.h,r,r)}q.globalAlpha=1;
  for(let i=0;i<9;i++){const x=(i+.5)/9*v.w+R2(i)*30,l=v.h*(.06+rnd(i*7)*.16),s=.13+rnd(i)*.1,sw=calm?0:Math.sin(t*.8+i)*6;line(q,'#ffffff38',1.4,x,v.top-10,x+sw,v.top+l);q.save();q.translate(x+sw,v.top+l+50*s);q.scale(s,s);q.globalAlpha=.75;q.drawImage(starSpr(1),-70,-72,140,140);q.restore()}
  const R0=Math.min(v.w*.165,v.h*.17),x=v.w/2-R0*.2,y=v.top+v.h*.43;line(q,'#ffffff58',2,x,v.top-10,x,y-R0);stamp(q,glow('#cfdcff',230),x,y,R0/52*.95);q.fillStyle='#fff';el(q,x,y,R0+6,R0+6);q.fillStyle=rad(q,x-R0*.27,y-R0*.27,R0*1.35,'#ffffff','#e6ecff','#b9c6ee');el(q,x,y,R0,R0);
  garyMajor(q,x,y,R0,p,v.h*.7);
  if(p.name){const s='Gary Major',u=t-p.name,ws=(q.font='100px '+BIG,[...s].map(c=>q.measureText(c).width/100+.05)),W1=ws.reduce((a,b)=>a+b,0),z=Math.min(84,v.w*.8/W1);let a=-W1/2;[...s].forEach((c,i)=>{const e=outBack(cl(u*2.4-i*.12,0,1));if(e>0){q.save();q.translate(v.w/2+(a+ws[i]/2)*z,v.top+v.h*(v.h>v.w?.68:.8)+(calm?0:Math.sin(t*2.2+i*.5)*4));q.scale(e,e);lettering(q,c,0,0,z,i%2?'#ffe27a':'#fff8d8');q.restore()}a+=ws[i]})}
  q.restore();base();
}
const R2=i=>rnd(i*11+3)*2-1;
