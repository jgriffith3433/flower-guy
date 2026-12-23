'use strict';
/* Flower Guy: the encore.
   One button and sixteen roses. Every rose is a note, and the tune only gets played if somebody catches them. */

/* which beat, and which note. It's the tune from the title */
const ROSES=[[0,67],[1,69],[1.5,72],[2,76],[4,74],[5,72],[5.5,69],[6,67],[8,65],[9,69],[9.5,72],[10,74],[12,71],[13,74],[13.5,76],[14,72]],BEAT=60/100,FLY=2.4,GRAB=.2;
const STRIKE=[{arms:[-2.4,-.3],legs:[[-14,0],[17,0]],n:0,rot:-.13},{arms:[-.3,-2.4],legs:[[-17,0],[14,0]],n:0,rot:.13},{arms:[-2.1,-2.1],legs:[[-22,0],[22,0]],n:8,rot:0},{arms:[.4,-1.7],legs:[[-10,0],[26,-18]],n:0,rot:-.2},{arms:[-1.7,.4],legs:[[-26,-18],[10,0]],n:0,rot:.2},{arms:[-1.2,-1.2],legs:[[-12,0],[12,0]],n:30,rot:0},{arms:[-2.9,-2.9],legs:[[-7,0],[7,0]],n:0,rot:.1},{arms:[-1.9,-.9],legs:[[-24,0],[12,-10]],n:4,rot:-.24}];
const CHEER2=['Ooh!','Aah!','Bravo!','Again!','Look at him!','That\u2019s my flower!','Yes!','More!'];
STORY[4].encore=function(){
  const m=prop('mark');if(St.encore||L.encore||!m)return;act(function*(){
   yield ()=>P.ground&&!lock;film(1);P.puppet=dt=>{const d=m.x-P.x;P.ground=1;P.vx=Math.abs(d)>4?sgn(d)*210:0;P.x+=Math.sign(d)*Math.min(Math.abs(d),210*dt);P.step+=Math.abs(P.vx)*dt/16;if(P.vx)P.face=sgn(d)};
   Snd.track(null,0,.8);yield ()=>Math.abs(m.x-P.x)<4;P.face=1;P.vx=0;Snd.fx.slam?.();const E=L.encore={on:0,up:0,n:0,s:[],b:-9,last:-1,got:0,lit:t,pose:-1,streak:0};L.cam={get x(){return m.x-sceneV.w/2},get y(){return P.y-sceneV.top-sceneV.h*(sceneV.h>sceneV.w?.5:.57)}};L.zoom=sceneV.h>sceneV.w?1.16:1.42;
   yield .7;Dir.line('encore',{must:1});for(let k=0;k<1;k+=1/40){E.up=smooth(k);yield 1/40}yield hush;yield .2;
   cine=0;lock=1;L.hints.push(E.hint={x:m.x,y:P.y+58,k:'catch'});E.t0=t+BEAT*4;let was=keys.jump||keys.up;
   P.puppet=dt=>{lock=1;P.vx=0;P.ground=1;P.sq+=(0-P.sq)*Math.min(1,dt*9);const now_=keys.jump||keys.up,tap=now_&&!was;was=now_;E.b=(t-E.t0)/BEAT;
    const f=Math.floor(E.b);if(f>E.last&&f<17){E.last=f;Snd.fx.beat(f);E.hop=t}
    if(tap){let k=-1,d=GRAB;ROSES.forEach((r,i)=>{const e=Math.abs(E.b-r[0])*BEAT;if(!E.s[i]&&e<d){d=e;k=i}});if(k>=0)grabRose(E,k);else if(E.b>-1){E.pose=(E.pose+1)%8;P.sq=.12}}
    ROSES.forEach((r,i)=>{if(!E.s[i]&&(E.b-r[0])*BEAT>GRAB){E.s[i]=-1;E.at=t;E.streak=0;Snd.fx.bonk?.(.5);P.ouch=.25;puff(P.x+roseHand(i)*44,P.y-96,'#ff6a86',4,110)}});
    const j=Math.max(0,1-(t-(E.hit??-9))*4.6);P.force={pose:E.pose<0?null:{...STRIKE[E.pose],y:-34*j*(2-j)*(j>0?1:0)*.8},lx:0,ly:.1,happy:E.streak>1?1:0,face:E.pose%2?-1:1}};
   yield ()=>E.b>16.2;
   /* a bow. From here on nothing but the script decides how he stands */
   film(1);P.puppet=()=>{P.vx=0;P.ground=1;P.sq*=.9};E.hint.x=-1e6;P.force={pose:{arms:[.9,.9],legs:[[-14,0],[14,0]],n:-6,rot:.42},happy:1,lx:0,ly:.9};Snd.fx.applause();const all=E.got==ROSES.length;say(P.x,P.y-190,all?'Every single one!':E.got+' of '+ROSES.length,GOLD,2);if(all)Snd.fx.award();
   for(let i=0;i<(all?26:14);i++){E.rain??=[];E.rain.push({x:P.x+R(-300,300),y:P.y-R(420,760),v:R(260,420),a:R(0,6),k:i})}yield 1.3;P.force={pose:{arms:[-2.2,-2.2],legs:[[-14,0],[14,0]],n:0,rot:0},happy:1};confetti(P.x,P.y-170,all?50:20);yield .7;Dir.line(all?'encoreall':'encoresome',{must:1});yield hush;yield .4;
   St.encore=1;spill(P.x,P.y-120,6+E.got);if(all){const h=growPetal();if(h)say(P.x,P.y-150,'Petal back!',TINT[h][1],1.4)}
   for(let k=1;k>0;k-=1/30){E.up=smooth(k);yield 1/40}L.zoom=1;L.cam=null;P.puppet=P.force=null;P.face=1;L.encore=null;film(0);Snd.track('studio',1,.5)});
};
STORY[4].respawn=(f=>function(full){if(L.encore){L.encore=null;L.cam=null;L.zoom=1;P.puppet=P.force=null;lock=0;for(const c of L.cues)if(c.enc)c.done=0}f.call(this,full)})(STORY[4].respawn);
const roseHand=i=>i%2?1:-1;
function grabRose(E,i){
  E.s[i]=1;E.hit=t;E.got++;E.streak++;E.pose=(E.pose+1+(E.streak>8?2:0))%8;P.sq=.34;gain(1,P.x+roseHand(i)*44,P.y-100);Snd.fx.tune(ROSES[i][1]);navigator.vibrate?.(16);const x=P.x+roseHand(i)*46,y=P.y-98;
  for(let k=0;k<9;k++){const a=k/9*TAU;bits.push({x,y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,l:R(.3,.6),c:pick(['#ff6a86','#ffb0c4','#fff']),r:R(5,9),a:0,k:5,g:60})}
  L.hoops.push({x,y,c:MOD[i%6],r:96,t:.1});if(i%3==2)say(P.x+R(-210,210),P.y+20,CHEER2[(i/3|0)%8],'#fff',1);if(E.streak==8)Snd.fx.applause();
}

/* ================= what it looks like ================= */
const RIM='#6b6478';                                         // the light from the stage, on the backs of their heads
const roseSpr=()=>spr('throwrose',90,150,q=>{q.translate(45,45);line(q,'#fff',13,0,20,-5,60,2,94);line(q,'#3f9a50',6,0,20,-5,60,2,94);for(const[x,y,a]of[[-3,52,-.7],[2,66,.7]]){q.save();q.translate(x,y);q.rotate(a);snip(q,new Path2D('M0 0C6 -14 24 -14 30 0C24 10 6 10 0 0Z'),'#5fb25a',5);q.restore()}q.drawImage(bloomSpr('paperrose'),-44,-46,88,88)});
/* somebody's head, from behind. Everybody came */
const headSpr=k=>spr('bg4head'+k,150,170,q=>{
  q.translate(75,80);const c=['#26324a','#3a2a44','#243c38','#40302a','#2c2c48'][k%5],p=new Path2D('M-46 90C-52 20 -44 -22 0 -24C44 -22 52 20 46 90Z');
  if(k==0){for(const s of[-1,1])snip(q,new Path2D(`M${s*24-17} -24a17 17 0 1 0 34 0a17 17 0 1 0 -34 0`),c,4,RIM)}else if(k==1){for(const s of[-1,1]){line(q,RIM,7,s*12,-20,s*18,-46,s*28,-54);line(q,c,4.5,s*12,-20,s*18,-46,s*28,-54);q.fillStyle=RIM;el(q,s*28,-54,6.6,6.6);q.fillStyle=c;el(q,s*28,-54,5,5)}}
  else if(k==2){for(let i=0;i<9;i++){const a=i/9*TAU;snip(q,new Path2D(`M${Math.cos(a)*32} ${Math.sin(a)*32-4}m-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0`),c,4,RIM)}q.fillStyle=c;for(let i=0;i<9;i++){const a=i/9*TAU;el(q,Math.cos(a)*32,Math.sin(a)*32-4,17,17)}}
  else if(k==3){snip(q,new Path2D('M-38 -14C-36 -52 36 -52 38 -14Z'),'#8a6a1e',4,RIM)}else{for(const s of[-1,1])snip(q,new Path2D(`M${s*14} -20L${s*22} -60L${s*34} -58L${s*30} -14Z`),c,4,RIM)}
  snip(q,p,c,4.5,RIM);if(k==3){q.fillStyle='#b98e2a';q.fill(new Path2D('M-38 -14C-36 -52 36 -52 38 -14Z'))}q.fillStyle='#ffffff14';el(q,-16,14,14,30,.2)},1.4);
PROP.mark=(q,p)=>{q.save();q.translate(p.x,p.y+3);q.scale(1.3,.5);q.rotate(.78);q.fillStyle='#ffe27a';q.fillRect(-24,-5,48,10);q.rotate(-1.56);q.fillRect(-24,-5,48,10);q.restore()};
STORYART[4].mid=(f=>function(q,v,seen){f.call(this,q,v,seen);
  const E=L.encore;if(!E)return;const k=E.up,x=P.x,y=P.y,X=cam.x-60,Y=cam.y+v.top-60,h=E.b>0&&E.b<16?Math.max(0,1-(t-(E.hop||0))*3):0;
  q.fillStyle='rgba(8,8,16,'+.66*k+')';q.fillRect(X,Y,v.w+120,v.h+120);q.save();q.globalAlpha=k;
  /* the light, and the sun that somebody painted behind him */
  q.save();q.translate(x,y-92);q.rotate(calm?0:t*.16);for(let i=0;i<14;i++){q.rotate(TAU/14);q.fillStyle=i%2?'#ffffff12':MOD[(i/2+(E.got>>2))%6]+(E.streak>3?'50':'26');poly(q,0,0,430,-52,430,52);q.fill()}q.restore();
  q.fillStyle=lin(q,Y,y,'#fff8d800','#fff4c848');poly(q,x-34,Y,x+34,Y,x+150,y+4,x-150,y+4);q.fill();q.fillStyle='#fff4c850';el(q,x,y+3,150+h*12,17);
  q.strokeStyle='#ffffff';q.globalAlpha=k*(.35+h*.5);q.lineWidth=4;q.setLineDash([12,11]);q.beginPath();q.arc(x,y-92,78+h*12,0,TAU);q.stroke();q.restore()})(STORYART[4].mid);
STORYART[4].front=(q,v)=>{
  const E=L.encore;if(!E)return;const k=E.up,x=P.x,y=P.y;
  /* the roses */
  for(let i=0;i<ROSES.length;i++){const s=E.s[i],b=E.b-ROSES[i][0],u=1+b/FLY,d=roseHand(i),x0=x+d*Math.min(430,v.w*.62),y0=y+210;if(u<=0||s==1)continue;
   if(s==-1){const a=(E.b-ROSES[i][0])*BEAT-GRAB;if(a>.9)continue;q.save();q.globalAlpha=1-a/.9;q.translate(x+d*(46+a*90),y-98-Math.sin(Math.min(1,a*2)*Math.PI)*40+a*a*330);q.rotate(d*a*7);q.scale(.62,.62);q.drawImage(roseSpr(),-45,-60,90,150);q.restore();continue}
   const w=Math.min(u,1.12),X=lerp(x0,x+d*46,w),Y=lerp(y0,y-98,w)-Math.sin(cl(w,0,1)*Math.PI)*190;q.save();q.translate(X,Y);q.rotate(d*(1-w)*5.4);const z=.62+.16*w;q.scale(z,z);q.drawImage(roseSpr(),-45,-60,90,150);q.restore();
   if(b>-1.2){const r=cl(-b/1.2,0,1);q.globalAlpha=1-r;q.strokeStyle='#fff';q.lineWidth=4;q.beginPath();q.arc(x+d*46,y-98,26+r*52,0,TAU);q.stroke();q.globalAlpha=1}}
  if(E.rain)for(const r of E.rain){r.y+=r.v/60;r.a+=.05;if(r.y>y-4){r.y=y-4;r.v=0;r.a=1.2+r.k%3}q.save();q.translate(r.x,r.y);q.rotate(r.a);q.scale(.5,.5);q.drawImage(roseSpr(),-45,-60,90,150);q.restore()}
  /* the back of everybody's head */
  const n=Math.ceil(v.w/104)+2,h=E.b>0&&E.b<17?Math.max(0,1-(t-(E.hop||0))*3.2):Math.max(0,Math.sin(t*7))*.4*(E.rain?1:0);
  const y0=y+(v.h>v.w?150:118),rows=cl(Math.ceil((cam.y+v.top+v.h-y0-60)/58),2,8);
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++){const j=i*2+row*3,X=cam.x-60+i*108+(row%2)*54,z=.92+row*.1,jump_=h*(12+(j*7%5)*5)*(E.streak>5||E.rain?1.9:1)/(1+row*.3);q.save();q.translate(X,y0+row*(46+row*3)+(1-k)*(330+row*90)-jump_);q.scale(z,z);q.rotate(((j*13)%5-2)*.03+(calm?0:Math.sin(t*2+j)*.03));q.drawImage(headSpr(rnd(i*7+row*31+3)*5|0),-75,-80,150,170);q.restore()}
};
