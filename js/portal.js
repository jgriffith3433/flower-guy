'use strict';
/* Flower Guy: the way out of every scene. A heart, standing in the garden, with something groovy going on inside.
   He strikes a pose, dives in, and dances all the way through to the other side. */
const LOVE=new Path2D('M0 15C-22 0 -18 -15 -8 -15C-3 -15 0 -11 0 -8C0 -11 3 -15 8 -15C18 -15 22 0 0 15Z');
const MOD=['#ff3d8b','#ff8a1f','#ffd21f','#19c3b2','#8a3ffc','#ff6fb0','#ffe9c9'];
const CHEER=['Peachy!','Groovy!','Far out!','Dreamy!','Dandy!','Outta sight!','Blooming lovely!'];
/* hearts inside hearts inside hearts, all of them on their way out. S is how big the biggest one is */
function drawLove(q,S,n,sp,turn=0,off=0){
  const T_=performance.now()/1000,g=1.62,ph=((calm?.15:1)*T_*sp)%1,c=Math.floor((calm?.15:1)*T_*sp);
  for(let i=n;i>=0;i--){const s=S*Math.pow(g,-(n-i)+ph-1);if(s<.02)continue;q.save();q.rotate(turn*(Math.sin(T_*.7+i*.5)*.16+(n-i)*.09));q.scale(s,s);q.fillStyle=MOD[((i-c+off)%7+7)%7];q.fill(LOVE);
    if(s*17>26){q.strokeStyle='#ffffff';q.lineWidth=.7;q.globalAlpha=.3;q.stroke(LOVE);q.globalAlpha=1}q.restore()}
}
/* a flower the way somebody drew them on a van in 1967 */
const vanFlower=(c,d)=>spr('van'+c+d,90,90,q=>{q.translate(45,45);q.fillStyle=c;q.strokeStyle='#fff';q.lineWidth=4;for(let i=0;i<5;i++){q.save();q.rotate(i/5*TAU);q.beginPath();q.arc(0,-22,15.5,0,TAU);q.stroke();q.restore()}for(let i=0;i<5;i++){q.save();q.rotate(i/5*TAU);q.beginPath();q.arc(0,-22,15.5,0,TAU);q.fill();q.restore()}q.fillStyle=c;el(q,0,0,18,18);q.fillStyle=d;el(q,0,0,11,11)});
const goalAt=()=>({x:L.goal+T*.9,y:L.goalY-T*2.35});
function drawGoal(q){
  const g=goalAt(),near=cl(1.6-Math.abs(P.x-g.x)/420,0,1),b=calm?1:1+Math.sin(t*3.1)*.03+(calm?0:Math.sin(t*9)*.012*near);
  q.save();q.translate(g.x,g.y);stamp(q,glow('#ff8fc8',200),0,0,1.5+near*.3);
  if(!calm){q.save();q.rotate(t*.24);for(let i=0;i<12;i++){q.rotate(TAU/12);const e=q.createLinearGradient(60,0,265,0);e.addColorStop(0,MOD[i%6]+'34');e.addColorStop(1,MOD[i%6]+'00');q.fillStyle=e;poly(q,0,0,265,-28,265,28);q.fill()}q.restore()}
  /* a stand of turned earth and flowers, so that it belongs in the garden */
  for(let i=0;i<9;i++){const x=(i-4)*17,k=vanFlower(MOD[i%6],i%2?'#fff':'#ffd21f');q.save();q.translate(x,T*2.35-7-Math.abs(i-4)*-1);q.rotate(Math.sin(t+i)*.12);q.scale(.34,.34);q.drawImage(k,-45,-45,90,90);q.restore()}
  q.save();q.scale(b,2-b);q.fillStyle='#ffffff';q.save();q.scale(6.9,6.9);q.fill(LOVE);q.restore();q.fillStyle='#2b1030';q.save();q.scale(6.15,6.15);q.fill(LOVE);q.restore();
  q.save();q.beginPath();q.scale(6,6);q.clip(LOVE);q.scale(1/6,1/6);drawLove(q,7.4,5,.9+near*.8,1);q.restore();
  q.strokeStyle='#ffffff';q.lineWidth=.7;q.save();q.scale(6.15,6.15);q.stroke(LOVE);q.restore();
  q.save();q.rotate(-.5);q.fillStyle='#ffffffb0';el(q,-44,-74,20,9);q.restore();q.restore();
  /* small things that got too close */
  if(!calm)for(let i=0;i<5;i++){const k=(t*.42+i/5)%1,a=i*2.4+k*3.6,r=150*(1-k);q.save();q.translate(Math.cos(a)*r,Math.sin(a)*r*.9);q.rotate(a*2);q.globalAlpha=Math.min(1,k*4)*(1-k*.5);const s=.1*(1-k*.6);q.scale(s,s);q.drawImage(petalSpr('rose','#fff',HUES[i%7]),-130,-150,260,270);q.restore()}
  q.restore();
}
/* ================= going through ================= */
const TRIP=4.3;                                                                       // seconds from touching it to the scoreboard
const Portal={
  on:0,w:0,word:'',hue:0,
  enter(){this.on=1;this.w=0;this.word=CHEER[Run.i%CHEER.length];const g=goalAt(),x0=P.x,y0=P.y;P.fever=P.magnet=0;P.dance=null;P.plant=0;P.glide=0;P.hook=null;P.face=1;P.vx=P.vy=0;P.n=0;
    P.puppet=dt=>{const w=Portal.w,k=smooth(cl((w-.62)/.62,0,1));P.ground=1;P.vx=P.vy=0;if(w<.62){P.x+=(g.x-T*2.1-P.x)*Math.min(1,dt*7);P.y+=(L.goalY-P.y)*Math.min(1,dt*12)}else{P.x=lerp(P.x,g.x,Math.min(1,dt*(3+k*12)));P.y=lerp(P.y,g.y+38*(1-k),Math.min(1,dt*(3+k*12)))-Math.sin(k*Math.PI)*3}P.tiny=1-k*.93;P.spin+=dt*4}},
  step(dt){if(!this.on)return;const a=this.w;this.w+=dt;if(a<.62&&this.w>=.62)Snd.fx.boost();if(a<1.1&&this.w>=1.1){Snd.fx.groove?.();flash=.5}this.hue=Math.floor(Math.max(0,this.w-1.1)/.72)},
  leave(){this.on=0;if(P){P.puppet=null;P.tiny=1}}
};
/* the inside: it opens like an iris, in the shape of a heart, until there isn't anything else */
function drawTrip(q,v){
  const w=Portal.w,k=cl((w-.92)/.62,0,1);if(k<=0)return;const g=goalAt(),cx=lerp(g.x-cam.x,v.w/2,smooth(k)),cy=lerp(g.y-cam.y,v.top+v.h/2,smooth(k)),big=Math.hypot(v.w,v.h)/14,S=lerp(6,big*1.75,k*k*k),done=mode=='results'?1:0,m=Math.min(v.w,v.h),T_=performance.now()/1000;
  q.save();if(k<1){q.translate(cx,cy);q.save();q.scale(S*1.06,S*1.06);q.fillStyle='#fff';q.fill(LOVE);q.restore();q.scale(S,S);q.clip(LOVE);q.scale(1/S,1/S);q.translate(-cx,-cy)}
  q.fillStyle='#8a3ffc';q.fillRect(-4,v.top-4,v.w+8,v.h+8);q.save();q.translate(v.w/2,v.top+v.h*(v.h>v.w?.47:.5));drawLove(q,big*1.75,9,done?.3:.8,1);
  /* softer towards the edges, so that the brightest thing in there is him */
  q.fillStyle=rad(q,0,0,Math.hypot(v.w,v.h)*.56,'#2a103a0c','#2a103a4c','#2a103a86');q.fillRect(-v.w,-v.h,v.w*2,v.h*2);
  /* flowers off the side of somebody's van */
  if(!calm)for(let i=0;i<8;i++){const z=((T_*(done?.12:.3)+i/8)%1),a=i*2.39+z*.7,r=z*z*Math.hypot(v.w,v.h)*.62,s=.18+z*1.25;q.save();q.translate(Math.cos(a)*r,Math.sin(a)*r);q.rotate(T_*(i%2?1.2:-1)+i);q.globalAlpha=Math.min(1,z*5)*(done?.4:.75);q.scale(s,s);q.drawImage(vanFlower(MOD[i%6],i%3?'#fff':'#ffd21f'),-45,-45,90,90);q.restore()}
  /* and him, all the way down, a bit later than himself */
  if(!done){const hs=danceAll(),h=hs[Portal.hue%hs.length],u=((w-1.1)%.72)/.72,z=m/250*(1+.05*Math.sin(T_*9.7)),fr=fullRing();for(let e=calm?0:3;e>=0;e--){const ww=w-e*.085,hh=hs[Math.floor(Math.max(0,ww-1.1)/.72)%hs.length],uu=(Math.max(0,ww-1.1)%.72)/.72;q.save();q.globalAlpha=e?.34-.08*e:1;const s=z*(1+e*.3)*outBack(cl((w-1.05)*2.6,0,1));q.rotate(Math.sin(T_*1.6-e*.3)*.2);q.scale(s,s);guy(q,{x:0,y:52,vx:0,vy:0,face:1,sq:0,step:0,n:0,ring:fr,pose:POSE[hh](uu,uu*2),spin:T_*1.2,ground:1,ouch:0,happy:1,fly:0,fit:save.fit,out:e?MOD[(e+Portal.hue)%6]:'#fff',h:88,lx:0,ly:0});q.restore()}}
  q.restore();
  if(!done&&w>1.5){const a=outBack(cl((w-1.5)*2.4,0,1)),z=m/390;q.save();q.translate(v.w/2,v.top+v.h*(v.h>v.w?.2:.215));q.rotate(-.06+Math.sin(T_*4)*.03);q.scale(a*z,a*z);q.textAlign='center';for(let e=4;e>=0;e--){q.save();q.translate(0,e*6);lettering(q,Portal.word,0,0,76,e?MOD[(e+1)%6]:'#fff',e?'#2b1030':'#2b1030');q.restore()}q.restore()}
  if(done){q.fillStyle='#1a0a26a8';q.fillRect(-4,v.top-4,v.w+8,v.h+8)}
  q.restore();
}
/* the other end of it, closing behind him */
function drawArrive(q){
  const a=Run.time;if(a>1.5||L.late)return;const s=(1-smooth(cl((a-.5)/1,0,1)))*4.6;if(s<.05)return;q.save();q.translate(L.start[0]-6,L.start[1]-62);stamp(q,glow('#ff8fc8',130),0,0,s/4.6*1.3);q.save();q.scale(s*1.12,s*1.12);q.fillStyle='#fff';q.fill(LOVE);q.restore();q.scale(s,s);q.clip(LOVE);q.scale(1/s,1/s);drawLove(q,s*1.25,5,-1.2,1);q.restore();
}
