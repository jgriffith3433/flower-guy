'use strict';
/* Flower Guy: petals and dances.
   He starts with two. Every friend gives him one more, in a color of its own, and every color is a dance.
   Dancing uses up the petal it was danced with. Hearts grow it back. The words are in script.js. */

/* light, middle and dark of every color */
const TINT={pink:['#ffe3ec','#ff9dbb','#d8447c'],yellow:['#fff8c0','#ffd23a','#e0940f'],orange:['#ffe4bd','#ff9b3d','#d2540f'],red:['#ffc9c0','#f4584a','#a81c2a'],violet:['#ecdcff','#a877f2','#5b2eb0'],blue:['#dcf0ff','#66aefc','#285ccb'],white:['#ffffff','#f1f5fc','#aebcd8']};
const HUES=Object.keys(TINT);                                                          // also their places on the wheel, clockwise from the top
const GIVES={boost:'yellow',plant:'blue',sun:'orange',fluff:'white',grip:'red',net:'violet'};   // the petal that comes with each move
const BORN=2,RINGN=8;
const learned=()=>MOVES.filter(k=>save.can[k]).length;
const ownPetals=()=>BORN+learned()+up('petals');
const maxPet=()=>Math.min(12,rookie()?BORN:ownPetals()+(Run?.sewn||0));                  // one or two more are sewn on for somebody who is having a hard time
const hasHue=h=>h=='pink'||MOVES.some(k=>save.can[k]&&GIVES[k]==h);
/* the color of each place round his head. Anybody can repaint them. Until then it's pink, and after that it's whoever gave it to him */
function hueAt(i){
  if(rookie()||i>=ownPetals())return'pink';const r=save.ring??=[];
  if(!r[i]||!hasHue(r[i]))r[i]=i<BORN?'pink':HUES.find(h=>hasHue(h)&&h!='pink'&&!r.includes(h))||'pink';return r[i];
}
const fullRing=(n=rookie()?BORN:ownPetals())=>Array.from({length:Math.min(12,n)},(_,i)=>hueAt(i));
/* what is on his head right now: a color for each petal, and 0 where one is missing */
const wearing=()=>Array.from({length:maxPet()},(_,i)=>P&&!P.has[i]?0:hueAt(i));
/* the number of petals is counted, never stored, so a lost one always leaves a gap of its own */
const countPetals=p=>{let n=0;for(let i=maxPet()-1;i>=0;i--)if(p.has[i])n++;return n};
function setPetals(p,n){
  let c=countPetals(p);const m=maxPet();
  for(let i=m-1;i>=0&&c>n;i--)if(p.has[i]){p.has[i]=0;c--;if(p==P&&!SIM&&mode=='play')shed(hueAt(i))}
  for(let i=0;i<m&&c<n;i++)if(!p.has[i]){p.has[i]=1;c++}
}
/* one comes loose, and takes its time about it */
function shed(h,n=1,v=150){for(let i=0;i<n;i++)bits.push({x:P.x+R(-14,14),y:P.y-P.h-P.n+R(-16,16),vx:R(-1,1)*v,vy:R(-1.6,-.5)*v,l:R(1.5,2.6),c:h,r:R(.8,1.15),a:R(0,6),k:3,g:150})}
/* a petal grows back: the color he asked for, if it's missing, or else the first gap */
function growPetal(h){
  const m=maxPet();let i=-1;if(h)for(let k=0;k<m;k++)if(!P.has[k]&&hueAt(k)==h){i=k;break}
  if(i<0)for(let k=0;k<m;k++)if(!P.has[k]){i=k;break}
  if(i<0)return null;P.has[i]=1;P.grew=t;Snd.fx.power();puff(P.x,P.y-P.h,TINT[hueAt(i)][1],10,220);return hueAt(i);
}

/* ================= the dances ================= */
/* where his arms, legs, hips and head are. u goes from 0 to 1, b counts the beats. Arms: 0 is straight out, -1.4 is up */
const snap=x=>{const f=x-Math.floor(x);return smooth(cl(f*3.2,0,1))};
const POSE={
 pink(u,b){const s=Math.sin(b*Math.PI);return{x:s*10,y:-Math.abs(Math.cos(b*Math.PI))*5,rot:s*.1,arms:[s>0?-1.35:.5,s>0?.5:-1.35],n:10+8*Math.abs(s),head:-s*.3,legs:[[9+s*3,-4],[-9+s*3,-4]]}},
 yellow(u,b){const s=Math.sin(u*TAU*11);return{x:Math.sin(u*TAU)*24+s*4,y:-Math.abs(Math.sin(u*TAU*2))*12,sx:Math.cos(u*TAU)<0?-1:1,rot:s*.15,arms:[-.6+s*.6,-.6-s*.6],head:s*.12,legs:[[8,-4-Math.max(0,s)*7],[-8,-4-Math.max(0,-s)*7]]}},
 orange(u,b){const k=Math.floor(b)%2,e=snap(b),a=k?1-e:e;return{x:lerp(-7,10,a),rot:lerp(-.1,.15,a),y:-Math.sin(e*Math.PI)*5,arms:[lerp(1.2,-1.4,a),lerp(.2,.95,a)],head:lerp(.12,-.22,a),legs:[[lerp(8,17,a),-4],[-8,-4]],n:lerp(0,9,a)}},
 red(u,b){const k=Math.floor(b)%2,f=b-Math.floor(b),l=Math.sin(Math.min(1,f*1.5)*Math.PI),z=k?1:-1;return{rot:z*.17*l,x:-z*7*l,y:-l*5,sy:1-(f>.66?.12:0),arms:[-.35-l*.7,-.35-l*.7],head:z*.1*l,legs:[[12+(k?6*l:0),-4-(k?24*l:0)],[-12-(k?0:6*l),-4-(k?0:24*l)]]}},
 violet(u,b){if(u>.78)return{arms:[-1.45,.2],rot:-.08,legs:[[10,-4],[-13,-10]],head:-.16,n:8};const s=Math.sin(b*Math.PI);return{x:26-u*66,rot:.12,arms:[-1.2,.7+s*.3],legs:[[13+s*13,-4-Math.max(0,s)*5],[-3-s*13,-4-Math.max(0,-s)*5]],head:.1+s*.06}},
 blue(u,b){if(u>.72){const k=(u-.72)/.28;return{sy:1-.34*smooth(k),arms:[.9,.9],legs:[[13,-4],[-13,-4]]}}const a=u*TAU*3;return{y:-Math.abs(Math.sin(a))*9,rot:Math.sin(a)*.12,arms:[Math.sin(a)*1.5-.2,-Math.sin(a)*1.5-.2],head:Math.sin(a)*.18,legs:[[8+Math.sin(a)*7,-4],[-8+Math.sin(a)*7,-4]]}},
 white(u,b){const s=smooth(Math.min(1,u*1.3));return{sx:Math.cos(u*TAU*4),y:-s*30-Math.sin(u*TAU*4)*2,arms:[-1.25,-1.25],legs:[[15,-15],[0,-1]],n:12*s,rot:0}}
};
const DANCET=1.3,BEATS=4;
const danceAll=()=>HUES.filter(hasHue);
/* the last petal stays on. He needs one to be a flower */
const canDance=h=>mode=='play'&&!lock&&!cine&&!clapper&&P&&!P.dance&&!P.fell&&!P.cut&&!P.puppet&&!L.hold&&P.pet>1&&(!h||wearing().includes(h));
function dance(h){
  if(!canDance(h)){if(mode=='play'&&P&&!P.dance){Snd.fx.no?.();P.shy=t;if(P.pet<2)say(P.x,P.y-P.h-46,'He needs his last petal','#fff',1.2)}return false}
  const w=wearing(),i=w.lastIndexOf(h);P.has[i]=0;P.hook=null;P.plant=0;P.glide=0;P.swim=0;P.boost=0;P.carry=null;P.vx=P.vy=0;
  P.dance={k:h,t:0};L.mob=0;L.party={k:h,t:0,x:P.x,y:P.y};save.stats.dances=(save.stats.dances||0)+1;(save.danced??={})[h]=(save.danced[h]||0)+1;
  shed(h,9,240);Snd.fx.dance(h);navigator.vibrate?.(18);ev('dance',h);return true;
}
function stepDance(dt){
  const D=P.dance;D.t+=dt;const u=D.t/DANCET,b=Math.floor(u*BEATS);P.vx=P.vy=0;P.inv=Math.max(P.inv,.3);P.happy=.3;P.ouch=0;P.fly-=0;
  if(b!=D.b){D.b=b;if(D.k=='red'&&b>0&&b<BEATS){jolt(.12,0);puff(P.x,P.y,'#e9dcc0',6,200)}}
  if(!D.done&&u>.86){D.done=1;MAGIC[D.k]();P.air=0;P.hx=P.x}
  if(u>=1){P.dance=null;P.inv=1.5}
}
/* what each of them is for */
const MAGIC={
 pink(){let n=0;for(const f of L.decor){const d=Math.abs(f.x-P.x);if(d<T*10&&Math.abs(f.y-P.y)<T*6&&!f.on){openFlower(f);f.b=-d/700;n++;if(n%2)spill(f.x,f.y-30,1,d/700)}}spill(P.x,P.y-90,Math.max(3,6-n));hoop(P.x,P.y-60,PINK,T*10)},
 yellow(){P.magnet=2.6;hoop(P.x,P.y-60,GOLD,T*13);spill(P.x,P.y-110,5)},
 orange(){P.fever=8;hoop(P.x,P.y-60,'#ff9b3d',T*6);say(P.x,P.y-150,'Fever!',GOLD,1.4)},
 red(){jolt(.4,.06);Snd.fx.slam();hoop(P.x,P.y-10,RED,T*13);for(const f of L.foes){const d=Math.hypot(f.x-P.x,f.y-P.y);if(!f.dead&&d<T*13&&f.kind!='bag'&&!f.in&&!f.bossy)f.doom=d/1500}
   const X=Math.floor(P.x/T),Y=Math.floor((P.y-4)/T);for(let x=X-5;x<=X+5;x++)for(let y=Y-4;y<=Y+3;y++){const c=cell(x,y);if(c==5)smash(x,y);else if(c==8)burst(x,y);else if(c==3)bonk(x,y)}},
 violet(){L.frozen=6;flash=.35;hoop(P.x,P.y-60,'#a877f2',T*14);say(P.x,P.y-150,'Nobody move','#ecdcff',1.6)},
 blue(){jump(1540);P.boost=1;P.leap=1;Snd.fx.spring();Snd.fx.splash();for(let i=0;i<18;i++)bits.push({x:P.x+R(-20,20),y:P.y,vx:R(-190,190),vy:R(-420,-90),l:R(.5,.9),c:'#bfe2ff',r:R(4,9),a:0,k:2,g:1100})},
 white(){P.fly=6.5;P.lid=P.y-T*12;P.vy=-420;say(P.x,P.y-150,'Hold jump to fly!','#ffd6f4',1.5);Snd.fx.fairy()}
};
const hoop=(x,y,c,r)=>L.hoops.push({x,y,c,r,t:0});
/* hearts that jump out of something, look around, and come to him */
function spill(x,y,n,wait=0){if(SIM)return;for(let i=0;i<n;i++){const a=-Math.PI/2+(n>1?(i/(n-1)-.5)*2.2:0)+R(-.15,.15),v=R(230,400);L.loose.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:-wait-i*.02})}if(L.loose.length>90)L.loose.splice(0,L.loose.length-90)}
function stepLoose(dt){
  for(const h of L.loose){h.t+=dt;if(h.t<0)continue;
    if(h.t<.42){h.vy+=900*dt;h.vx*=1-dt*1.4}else{const dx=P.x-h.x,dy=P.y-60-h.y,d=Math.hypot(dx,dy)||1,v=Math.min(1100,260+(h.t-.42)*1500);h.vx+=(dx/d*v-h.vx)*Math.min(1,dt*11);h.vy+=(dy/d*v-h.vy)*Math.min(1,dt*11);if(d<42||h.t>5){h.got=1;take(h)}}
    h.x+=h.vx*dt;h.y+=h.vy*dt}
  if(L.loose.length)L.loose=L.loose.filter(h=>!h.got);
  for(const o of L.hoops)o.t+=dt;if(L.hoops.length)L.hoops=L.hoops.filter(o=>o.t<.9);
  if(L.party&&(L.party.t+=dt)>DANCET+.5)L.party=null;
}
/* everybody stands still, and carries on afterwards as if nothing had happened */
const RATE={wasp:1.9,spider:1.7,mole:1,pike:1};
function hold(dt){L.frozen-=dt;for(const f of L.foes)if(f.ph!=null)f.ph-=(RATE[f.kind]||0)*dt;for(const m of L.plats)if(m.k=='leaf')m.ph-=1.25*dt;if(L.frozen<=0)Snd.fx.shut()}

/* ================= the wheel: hold Dance, lean towards a petal, let go ================= */
let slowmo=1;
const Wheel={
  on:0,sel:null,id:null,x:0,y:0,at:0,stay:0,kx:0,ky:0,
  ang:h=>-Math.PI/2+HUES.indexOf(h)/HUES.length*TAU,
  list:()=>wearing().filter(Boolean),
  open(id,x=0,y=0){if(this.on)return;if(!canDance()){dance();return}Object.assign(this,{on:1,sel:null,id,x,y,at:performance.now(),stay:0,kx:0,ky:0});slowmo=.1;Snd.fx.paper();const own=this.list();if(new Set(own).size==1)this.only=own[0];else this.only=null;ev('wheel')},
  /* lean this way */
  lean(dx,dy,min=20){if(!this.on)return;if(Math.hypot(dx,dy)<min){this.sel=null;return}const a=Math.atan2(dy,dx),have=this.list();let best=null,b=9;for(const h of HUES){const d=Math.abs(Math.atan2(Math.sin(a-this.ang(h)),Math.cos(a-this.ang(h))));if(d<b){b=d;best=h}}
    if(!have.includes(best))best=null;if(best!=this.sel){this.sel=best;if(best){Snd.fx.tick();navigator.vibrate?.(6)}}},
  /* where it is on the screen, for a finger */
  spot(){const s=Math.min(innerWidth,innerHeight);return{x:innerWidth/2,y:innerHeight*(innerHeight>innerWidth?.4:.46),r:s*.36}},
  touch(x,y){const c=this.spot(),d=Math.hypot(x-c.x,y-c.y);if(d>c.r*1.3){this.close();return}if(d<c.r*.22&&this.only){this.sel=this.only}else this.lean(x-c.x,y-c.y,c.r*.22);if(this.sel)this.release();else this.close()},
  release(){if(!this.on)return;const s=this.sel;if(s){this.close();dance(s)}else if(performance.now()-this.at<330&&!this.stay)this.stay=performance.now();else if(!this.stay||performance.now()-this.stay>260)this.close()},
  close(){this.on=0;this.sel=null;this.id=null;slowmo=1},
  tick(){if(this.on&&(mode!='play'||lock||cine||P.fell||P.cut||this.stay&&performance.now()-this.stay>5000))this.close()}
};
