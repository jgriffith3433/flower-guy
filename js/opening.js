'use strict';
/* Flower Guy: how it starts. A picture book made of cut paper.
   A seed, somebody who taps on it, a petal for every color there is, and then the wind. */
const BLOOM=['pink','pink','yellow','blue','orange','white','red','violet'];
const seed={n:0,k:0,tap:-9,open:0,look:0,ring:[...BLOOM],loose:[],wind:0,feet:0,x:0,step:0};
function prologue(){
  mode='prologue';Dir.ready(0,Object.values(PROLOGUE));Snd.track('title',.05);Object.assign(seed,{n:0,k:0,tap:-9,open:0,look:0,ask:0,ring:[...BLOOM],loose:[],wind:0,feet:0,x:0,step:0,walk:0,sad:0,peek:0,wait:null});
  const by=id=>{const s=PROLOGUE[id];Dir.say(typeof s=='function'?s():s,{p:2,must:1})},
    /* he waits for a tap. If nobody does it, a finger shows where, and after a while it happens by itself */
    tap=n=>()=>{if(seed.n>=n){seed.wait=null;return true}if(Dir.busy)seed.wait=t;else if(t-(seed.wait??=t)>12)tapSeed();return seed.n>=n};
  act(function*(){
    yield .9;by('a');yield hush;yield .35;by('b');yield hush;by('c');seed.ask=1;yield tap(1);yield .5;by('d');yield hush;by('e');yield tap(2);yield .5;by('f');yield tap(3);yield .4;by('g');yield tap(4);yield ()=>seed.k>3.1;
    Snd.fx.power();for(let k=0;k<1;k+=1/60){seed.open=k;yield 1/50}seed.open=1;seed.openAt=t;Snd.fx.gold();Snd.grow(.6);yield .9;by('h');yield hush;yield .9;seed.look=1;by('i');yield hush;yield 1.5;by('j');yield hush;yield .9;
    /* the wind */
    seed.look=0;Snd.place({wind:.3});by('k');for(let k=0;k<1;k+=1/40){seed.wind=k;yield 1/30}yield hush;Snd.grow(.1);
    for(let i=7;i>1;i--){seed.loose.push({h:seed.ring[i],i,t});seed.ring[i]=0;Snd.fx.lost?.(7-i);yield .24}
    yield .5;by('l');yield hush;for(let k=1;k>0;k-=1/50){seed.wind=k;yield 1/30}seed.wind=0;Snd.place({});seed.sad=1;yield 1.1;by('m');yield hush;yield .7;
    /* and then he looks down */
    seed.peek=1;yield .5;Dir.say(PROLOGUE.n,{p:2,must:1});yield .2;yield ()=>Dir.at>0;yield .25;seed.sad=0;seed.feet=.5;seed.popAt=t;Snd.fx.pop();yield .6;seed.feet=1;seed.popAt=t;Snd.fx.pop();Snd.fx.boost();yield hush;yield .7;
    seed.peek=0;by('o');Snd.grow(.8);yield .35;seed.walk=1;yield hush;yield ()=>seed.x>sceneV.w/2+90;yield .3;leave()});
  const leave=()=>{if(!skip.isConnected)return;skip.remove();acts=[];Dir.hush();Snd.place({});const old=save.intro;save.intro=1;persist();if(old||save.open>1)slate(()=>UI.title(),1);else go(0)};
  const skip=UI.btn('Skip',leave,'b skip');document.body.append(skip);
}

/* ================= the picture ================= */
/* a paper hand. The tip of its finger is at 0, 0 */
const HANDP=new Path2D('M-12 12C-12 -4 12 -4 12 12L12 50C18 44 30 46 32 54C38 50 48 52 50 60C58 56 68 62 67 72L64 104C62 124 50 134 32 134L14 134C0 134 -8 128 -16 116L-38 84C-44 74 -32 64 -24 72L-12 84Z');
const grain=()=>spr('papergrain',256,256,q=>{const im=q.getImageData(0,0,256,256),d=im.data;for(let i=0;i<d.length;i+=4){const n=rnd(i*.37)*255;d[i]=d[i+1]=d[i+2]=n>127?255:0;d[i+3]=Math.abs(n-127)*.17}q.putImageData(im,0,0)},1);
/* a hill, torn out of paper: a white edge, and a row of stitches */
function paperHill(q,v,y,f,c1,c2,seed_){
  const p=new Path2D();p.moveTo(-30,v.top+v.h+40);for(let x=-30;x<=v.w+30;x+=14)p.lineTo(x,y+f(x)+(rnd(x*.13+seed_)-.5)*2.4);p.lineTo(v.w+30,v.top+v.h+40);p.closePath();
  q.save();q.translate(0,-7);q.fillStyle='#00000026';q.fill(p);q.restore();snip(q,p,lin(q,y-40,y+260,c1,c2),11);q.save();q.setLineDash([13,10]);q.lineWidth=3;q.lineCap='round';q.strokeStyle='#ffffff8c';q.beginPath();for(let x=-30;x<=v.w+30;x+=14)q.lineTo(x,y+f(x)+17);q.stroke();q.restore();
}
const paperCloud=i=>spr('papercloud'+i,230,120,q=>{q.translate(115,64);const p=new Path2D();for(const[x,y,r]of[[-62,8,25],[-30,-12,35],[14,-18,39],[56,2,29],[0,14,32]])p.addPath(new Path2D(disc(x,y,r)));snip(q,p,i%2?'#f4f8ff':'#ffffff',12);q.fillStyle=lin(q,-50,46,'#ffffff','#d9e6f6');q.fill(p)});
function drawPrologue(q,v){
  const x0=v.w/2,gy=v.top+v.h*.74,u=Math.min(1.3,v.w/400,v.h/620),wide=v.w>v.h;const dt=cl(t-(seed.tk??t),0,.06);seed.tk=t;seed.k+=(seed.n-seed.k)*(1-Math.exp(-dt*3.4));const k=seed.k,grow=cl(k-1,0,2)/2,day=smooth(k/3.4),W=seed.wind,sway=(i,a=1)=>calm?0:(Math.sin(t*(1.1+W*7)+i)*(.03+W*.05)+W*.34)*a;
  /* night, and then it's morning */
  q.fillStyle=lin(q,v.top,gy,mix('#141a44','#5bb8e8',day),mix('#2b2f6e','#a8e0f0',day),mix('#57468c','#fff0c4',day));q.fillRect(-9,v.top-9,v.w+18,v.h+18);
  if(day<1)for(let i=0;i<40;i++){const x=rnd(i*3)*v.w,y=v.top+rnd(i*7)*v.h*.6;q.globalAlpha=(1-day)*(.5+.5*Math.sin(t*2+i));if(i%7==0){line(q,'#ffffff50',1.4,x,v.top-9,x,y-9);spark(q,x,y,11,'#fff3b0')}else spark(q,x,y,2+rnd(i)*3,'#fff')}q.globalAlpha=1;
  /* the sun is on a stick, like everybody's */
  {const x=v.w*(wide?.8:.78),y=lerp(gy+80,v.top+v.h*(wide?.24:.2),smooth(cl(k/3.2,0,1)));line(q,'#fff',13,x,y,x+10,gy+60);line(q,'#c9985a',7,x,y,x+10,gy+60);q.save();q.translate(x,y);stamp(q,glow('#ffe9a0',190),0,0,1.1);q.rotate(calm?0:t*.12);const p=new Path2D();for(let i=0;i<=28;i++){const a=i/28*TAU,r=i%2?66:50;p[i?'lineTo':'moveTo'](Math.cos(a)*r*u,Math.sin(a)*r*u)}p.closePath();snip(q,p,lin(q,-60,60,'#ffe27a','#ffb02e'),10);q.restore();q.save();q.translate(x,y);q.fillStyle='#ffd34a';el(q,0,0,41*u,41*u);const e=seed.open>=1||k<.5?0:0;q.strokeStyle='#8a5a10';q.lineWidth=3.6;q.lineCap='round';for(const s of[-1,1]){q.beginPath();if(W>.3){q.moveTo(s*14-7,-9);q.lineTo(s*14+6,-3);q.lineTo(s*14-7,3)}else q.arc(s*14,-3,6,.2,2.9);q.stroke()}q.beginPath();if(W>.3)q.arc(0,17,7,0,TAU);else q.arc(0,6,12,.4,2.74);q.stroke();q.restore()}
  for(let i=0;i<4;i++){const S=v.w+360,X=((i*S/4+rnd(i)*70+t*(7+W*230))%S+S)%S-180,Y=v.top+v.h*(.1+(i*.37%1)*.26)+Math.sin(t*.8+i)*5,s=(.62+rnd(i*5)*.4)*u;q.globalAlpha=.35+.65*day;line(q,'#ffffff90',1.8,X,v.top-9,X,Y-30*s);q.save();q.translate(X,Y);q.rotate(Math.sin(t*(.8+W*6)+i)*(.03+W*.08));q.drawImage(paperCloud(i%2),-115*s,-64*s,230*s,120*s);q.restore()}q.globalAlpha=1;
  const dusk=(a,b)=>mix(a,b,.25+.75*day);
  paperHill(q,v,gy-118*u,x=>Math.sin(x*.011+1)*26+Math.sin(x*.027)*8,dusk('#26305e','#a6dcae'),dusk('#26305e','#7cc49a'),3);
  for(const[fx,s]of[[.1,.9],[.24,.62],[.9,.8]]){const x=v.w*fx,y=gy-70*u;line(q,'#fff',17*s,x,y+20,x+3,y-80*s);line(q,dusk('#2e2440','#a5764a'),10*s,x,y+20,x+3,y-80*s);const p=new Path2D();for(const[a,b,r]of[[0,-128,44],[-34,-100,33],[34,-100,34],[0,-84,34]])p.addPath(new Path2D(disc(x+a*s+sway(fx*9,40),y+b*s,r*s)));snip(q,p,dusk('#2f4468','#5fb45c'),11);q.fillStyle='#ffffff20';el(q,x-12*s+sway(fx*9,40),y-132*s,20*s,14*s)}
  paperHill(q,v,gy-52*u,x=>Math.sin(x*.009+3)*22+Math.sin(x*.03+1)*6,dusk('#2d3a62','#7ecb74'),dusk('#22305a','#4fa55a'),7);
  /* the others. They stay where they are */
  const them=[['tulip',-.4,1.5],['daisy',-.27,1.9],['cornflower',.27,1.7],['sunflower',.41,1.55]];them.forEach(([kind,fx,s],i)=>{const x=x0+fx*Math.min(v.w,620)*(wide?1.1:1),b=cl(day*1.6-.5,0,1)*(1-.0*W);q.save();q.translate(x,gy+6);q.rotate(sway(i*2,.7));q.scale(u*s*.92,u*s*.92);drawFlower(q,{x:0,y:0,k:kind,s:1.05,b,push:0,tilt:0},{...LOOK[0],stem:dusk('#20394e','#4f9140'),leaf:dusk('#28465a','#62ab4a')},0);q.restore()});
  paperHill(q,v,gy,x=>Math.sin(x*.012)*5,dusk('#3a2c44','#9a6a44'),dusk('#1d1526','#5f3d2a'),11);
  for(let i=0;i<46;i++){q.fillStyle=i%3?'#ffffff24':'#00000026';el(q,rnd(i)*v.w,gy+34+rnd(i*3)*v.h*.24,2+rnd(i*5)*6,2+rnd(i*7)*4)}
  q.save();q.translate(x0+seed.x,gy);q.scale(u,u);const hit=Math.max(0,1-(t-seed.tap)*3);
  if(!seed.feet){q.save();q.rotate(sway(5,.5));
   if(k>.4){q.lineCap='round';for(let i=0;i<5;i++){const L_=cl(k-.4,0,1)*(60+i*14),a=(i-2)*.5;line(q,'#e8cfa8',3.4-i%2,0,44,Math.sin(a)*L_*.4,50+L_*.5,Math.sin(a)*L_,50+Math.cos(a)*L_)}}
   if(grow>0){const h=grow*150;for(const[c,w]of[['#fff',19],['#4f9140',10]])line(q,c,w,0,34,-9*Math.sin(grow*3),-h*.5,0,-h);line(q,'#8fd05a',3,-2,34,-2-9*Math.sin(grow*3),-h*.5,-2,-h);if(grow>.4){const m=(grow-.4)*1.6;for(const s of[-1,1])snip(q,new Path2D(`M0 ${-h*.35}Q${s*30*m} ${-h*.35-34*m} ${s*62*m} ${-h*.35-14*m}Q${s*30*m} ${-h*.35+6} 0 ${-h*.35}Z`),'#62ab4a',7)}
    if(k>2.4&&seed.open<=.02){const m=cl(k-2.4,0,1);q.fillStyle='#fff';el(q,0,-h-16*m,26*m,37*m);q.fillStyle='#62ab4a';el(q,0,-h-14*m,20*m,30*m);q.fillStyle='#ff9dbb';el(q,0,-h-34*m,9*m,14*m)}}
   if(k<2.6){q.save();q.translate(0,30+hit*3);q.scale(1+hit*.12,1-hit*.1);stamp(q,glow('#ffe9a0',90),0,0,1.1+Math.sin(t*3)*.1);snip(q,new Path2D('M0 -24C16 -14 18 14 0 22C-18 14 -16 -14 0 -24Z'),rad(q,-5,-6,26,'#f0cf98','#b98a50','#7a5428'),7);line(q,'#5a3c1c70',2,0,-18,3,0,0,16);if(k>.5){eyeball(q,-5,-2,3.4,0,0);eyeball(q,6,-2,3.4,0,0)}q.restore()}
   if(seed.open>0){const o=seed.open;q.save();q.translate(0,-174);q.scale(.46,.46);q.translate(-345,-560);seed.lx=(seed.lx||0)+((seed.look?cl((pointer.x*v.w-x0)/(v.w*.3),-1,1):W>.3?.7:0)-(seed.lx||0))*.14;seed.ly=(seed.ly||0)+((seed.look?cl((v.top+pointer.y*v.h-(gy-190*u))/(v.h*.3),-1,1):seed.peek?1.5:seed.sad?.7:0)-(seed.ly||0))*.14;
     face(q,{ring:seed.ring,open:o<1?o:null,spin:calm?0:W*Math.sin(t*9)*.05,lw:13,eye:1.15,lx:seed.lx,ly:seed.ly,shut:o<.9?2:W>.5&&t%.5<.2?1:t%3.7<.12?1:0,wow:W>.15&&W<.98||o>=.9&&t-seed.openAt<2.6&&t-seed.openAt>1.6,sad:seed.sad&&!seed.peek,happy:t-seed.tap<1&&o>=1});q.restore()}
   q.restore();
   /* soil, in front of whatever he hasn't noticed yet */
   if(seed.open>0){const p=new Path2D('M-50 24C-38 -2 38 -2 50 24C34 52 -34 52 -50 24Z');snip(q,p,dusk('#3a2c44','#8a5c3a'),7)}
  }else{
   /* he has feet */
   const a=t-seed.popAt,j=Math.max(0,1-a*2.6),up=Math.abs(Math.sin(a*7))*j*30;if(seed.walk){seed.x+=dt*172*u;seed.step+=dt*11.4}
   if(seed.feet<1){const p=new Path2D('M-50 24C-38 -2 38 -2 50 24C34 52 -34 52 -50 24Z');q.save();q.scale(2.3,2.3);guy(q,{x:-2,y:6-up*.3,vx:0,vy:0,face:1,sq:j*.2,step:0,n:0,ring:seed.ring,spin:0,ground:1,ouch:0,happy:0,wow:1,fly:0,fit:'rose',out:'#fff',h:88,lx:.1,ly:1.2,pose:{legs:[[-7,3],[22,-13+Math.sin(t*14)*3]],rot:.05,arms:[-.35,-.35]}});q.restore();snip(q,p,'#8a5c3a',7)}
   else{q.save();q.scale(2.3,2.3);guy(q,{x:-2,y:-up,vx:seed.walk?250:0,vy:0,face:1,sq:j*.25,step:seed.step,n:0,ring:seed.ring,spin:0,ground:seed.walk||up<1?1:0,ouch:0,happy:1,fly:0,fit:'rose',out:'#fff',h:88,lx:seed.peek?.1:.5,ly:seed.peek?1.2:0,pose:seed.walk?null:{legs:[[-9+Math.sin(t*12)*3,-4],[11-Math.sin(t*12)*3,-4]],arms:[-.45+Math.sin(t*12)*.35,-.45-Math.sin(t*12)*.35]}});q.restore()}
   if(a<.7)for(let i=0;i<12;i++){const g=a*(1+rnd(i)),X=(rnd(i*3)-.5)*230*g,Y=-190*g*rnd(i*7)+420*g*g*.7;q.globalAlpha=1-a/.7;q.fillStyle=i%2?'#8a5c3a':'#5f3d2a';el(q,X,Y+8,5+rnd(i)*5,4+rnd(i*2)*4)}q.globalAlpha=1}
  {const w=seed.ask&&seed.n<4&&seed.wait!=null?cl((t-seed.wait-1.1)*2.5,0,1):0;if(w>0){const b=calm?.4:Math.abs(Math.sin(t*2.7)),y=30;q.save();q.globalAlpha=w;for(let i=0;i<2;i++){const m=calm?.5:(t*.86+i*.5)%1;q.globalAlpha=w*(1-m)*.9;q.strokeStyle='#fff';q.lineWidth=4;q.beginPath();q.arc(0,y,22+m*52,0,TAU);q.stroke()}
   q.globalAlpha=w;q.translate(12,y+20+b*20);q.rotate(-.16);q.scale(.86,.86);snip(q,HANDP,lin(q,0,130,'#eef0a8',LEM),9);q.strokeStyle='#a3ad54';q.lineWidth=3.4;q.lineCap='round';for(const[x,a,c]of[[12,54,78],[32,58,78],[50,64,82]]){q.beginPath();q.moveTo(x,a);q.lineTo(x,c);q.stroke()}q.restore();q.globalAlpha=w;lettering(q,touchy()?'Tap':'Click',-74,y+92,30,'#fff');q.globalAlpha=1}}
  if(t-seed.tap<.7){const m=(t-seed.tap)/.7;q.globalAlpha=1-m;q.strokeStyle='#fff';q.lineWidth=4;q.beginPath();q.arc(0,seed.open?-170:30,24+m*70,0,TAU);q.stroke();q.globalAlpha=1}
  /* there they go */
  for(const l of seed.loose){const a=t-l.t,th=placeOf(l.i,8);if(a>2.6)continue;const X=Math.sin(th)*58+a*a*300+a*150,Y=-174-Math.cos(th)*58-a*a*40-Math.sin(a*4+l.i)*30;q.save();q.translate(X,Y);q.rotate(th+a*(2+l.i%3)+Math.sin(a*5)*.6);q.scale(.46,.46*(.6+.4*Math.abs(Math.cos(a*4+l.i))));q.drawImage(petalSpr('rose','#fff',l.h),-130,-150,260,270);q.restore()}
  q.restore();
  /* the wind, which is only paper too */
  if(W>.05&&!calm){q.lineCap='round';for(let i=0;i<13;i++){const s=(t*(1.1+rnd(i)*.8)+rnd(i*7))%1,x=lerp(-260,v.w+100,s),y=v.top+v.h*(.12+rnd(i*3)*.62)+Math.sin(s*8+i)*16;q.globalAlpha=W*.85*Math.sin(s*Math.PI);for(const[c,w]of[['#ffffff',9],['#cfe6f6',4]]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+60,y-14,x+120,y+14,x+180,y);if(i%3==0)q.arc(x+184,y-17,17,1.4,-2.6,true);q.stroke()}}
   for(let i=0;i<12;i++){const s=(t*(.7+rnd(i*5))+rnd(i))%1,x=lerp(-40,v.w+40,s),y=v.top+v.h*(.2+rnd(i*9)*.6)+Math.sin(s*9+i)*40;q.globalAlpha=W;q.save();q.translate(x,y);q.rotate(t*5+i);q.fillStyle='#fff';el(q,0,0,12,6.5);q.fillStyle=['#8fd05a','#ffb84a','#5fae48'][i%3];el(q,0,0,9,4);q.restore()}q.globalAlpha=1}
  /* it's paper all the way through */
  {const c=grain();q.globalAlpha=.5;for(let x=0;x<v.w;x+=256)for(let y=v.top;y<v.top+v.h;y+=256)q.drawImage(c,x,y,256,256);q.globalAlpha=1}
}
