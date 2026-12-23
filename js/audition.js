'use strict';
/* Flower Guy: the audition. The first two minutes of the game: a dark stage, one light, and seven things to learn.
   Nothing in here can hurt him. It is built like a scene, and has a number like one, but it isn't on the call sheet. */
const AUD=7;

/* ================= words ================= */
SCENES[AUD]={slug:'INT. A STAGE. EARLIER.',name:'The Audition',track:'audition',amb:{studio:.04},no:'NUMBER 44'};
LINES[AUD]={
 thanks:'Thank you, forty three. Very still. We\u2019ll let you know.',
 next:'Next, please. Number forty four.||That\u2019s you.',
 why:'We\u2019ve seen a lot of flowers today. What we need is one who can walk.',
 walk:by('Put your left thumb anywhere on the left, and lean it to the right.','Hold down the right arrow key.'),
 walked:'He walks.|Gary, write that down. He walks.',
 jump:by('Now, a jump. Tap anywhere on the right. Hold it a little longer to go higher.','Now, a jump. Press Space. Hold it a little longer to go higher.'),
 jumped:'You lifted your chin a bit, just then.|Everybody does.',
 float:by('That\u2019s a gap. Jump, and don\u2019t lift your thumb. His petals will do the rest.','That\u2019s a gap. Jump, and keep holding Space. His petals will do the rest.'),
 fell:'That\u2019s what the mattress is for.|Again. Jump, and don\u2019t let go until you\u2019re across.',
 floated:'You held on.|So did he.',
 stretch:by('It\u2019s very dark in here. There\u2019s a light cord above him. Stand under it, and hold the Stretch button.','It\u2019s very dark in here. There\u2019s a light cord above him. Stand under it, and hold the up arrow.'),
 lit:'There we are.||We painted all that ourselves.',
 bite:by('Now, see the bell? Stretch up into it, and he\u2019ll bite.|Yes. With his face.','Now, see the bell? Stretch up into it, and he\u2019ll bite.|Yes. With his face.'),
 bitten:'Forty three flowers, and not one of them bit anything.',
 bop:'That\u2019s a stunt beetle. Land on his head. He\u2019s been training for this.',
 bumped:'Other way up. Land on top of him.',
 bopped:'Beautiful. He\u2019ll be telling people about that for weeks.',
 table:'All right. Stand on the mark. That\u2019s everything we need.',
 dance:by('One more thing. He has two petals left, and every petal is a dance. Hold the Dance button, slide up to the petal, and let go.','One more thing. He has two petals left, and every petal is a dance. Hold E, press the up arrow, and let go.'),
 danced:'That cost him a petal.|It was worth it. Hearts will grow it back.',
 gary:'Gary, how did he do?||He\u2019s still writing down, walks.',
 part:'The others were very good. But you\u2019re the only one who looked up.|You\u2019ve got the part.',
 sign:'I just need a signature. It\u2019s a short contract. Nobody\u2019s ever read it.',
 signed:'That\u2019s lovely. I can\u2019t read a word of it.',
 set:'See you on set.'
};
const CONTRACT=['He does what you do.','You feel what he feels. Mostly in the stomach.','Falling is included.','The Director is not in the game. Please stop looking.','Nobody gets paid, except the beetles.'];
/* what the hand says, next to the thing to press: [thumbs, keys, which keys] */
const COACH={
 walk:['Lean to the right','to walk',['\u2190','\u2192'],1],
 jump:['Tap to jump','to jump',['Space'],0],
 float:['Hold to float','keep holding to float',['Space'],0,1],
 stretch:['Hold to stretch','hold to stretch',['\u2191'],0,1],
 bite:['Hold, under the bell','hold, under the bell',['\u2191'],0,1],
 dance:['Hold, slide up, let go','hold E, press \u2191, let go',['E','\u2191'],0,1]
};

/* ================= the stage ================= */
LOOK[AUD]={dirt:'#1d0f13',dirt2:'#2a161b',stone:'#5a3a3e',g:['#8fd05a','#5fa83c','#74bd49'],stem:'#4f9140',leaf:'#62ab4a'};
KINDS[AUD]=['daisy','poppy','tulip','cornflower','buttercup','cosmos'];
HOOKC[AUD]=['#ffd27a','#d9902a'];
PLACE[AUD]={
 jobs:()=>[
  ()=>strip('bg7drop',1260,640,meadowCloth,.8),
  ()=>strip('bg7curtain',360,900,(q,w,h)=>{
   for(let x=0;x<w;x+=2){const a=x/w*TAU,k=.5+.5*Math.sin(a*6+Math.sin(a*2)*1.1);q.fillStyle=mix('#4a0d1a','#c62d40',k*k*.92+.04);q.fillRect(x,0,2,h)}
   q.fillStyle=lin(q,0,h,'#00000060','#00000018','#00000000','#00000048');q.fillRect(0,0,w,h);
   q.fillStyle=lin(q,h-40,h-24,'#f6d584','#c08a2c');q.fillRect(0,h-40,w,15);for(let x=0;x<w;x+=8)line(q,x%16?'#d9a441':'#b07a22',4.6,x+4,h-24,x+4,h-6)}),
  ()=>strip('bg7pelmet',420,200,(q,w)=>{for(let i=-1;i<4;i++){const x=i*140;q.fillStyle=lin(q,0,150,'#7a1626','#c62d40','#8a1a2c');q.beginPath();q.moveTo(x,-4);q.lineTo(x+140,-4);q.quadraticCurveTo(x+132,96,x+70,132);q.quadraticCurveTo(x+8,96,x,-4);q.fill();for(let k=1;k<5;k++){q.strokeStyle=k%2?'#00000030':'#ffffff1c';q.lineWidth=4;q.beginPath();q.moveTo(x+k*5,0);q.quadraticCurveTo(x+70,k*50,x+140-k*5,0);q.stroke()}
   q.strokeStyle='#e6b551';q.lineWidth=7;q.beginPath();q.moveTo(x,-4);q.quadraticCurveTo(x+8,96,x+70,132);q.quadraticCurveTo(x+132,96,x+140,-4);q.stroke();q.fillStyle='#e6b551';el(q,x,40,9,12);for(let k=-2;k<3;k++)line(q,'#d9a441',3,x+k*3,48,x+k*4,86)}}),
  /* the front row. Some of the seats are taken. */
  ()=>strip('bg7seats',880,190,(q,w,h)=>{for(let i=0;i<8;i++){const x=i*110+55,m='#0a0508';
    if(i==1){q.save();q.translate(x,36);q.fillStyle=m;ring(q,8,.2,()=>el(q,0,-22,11,17));el(q,0,0,16,16);q.restore();q.fillRect(x-4,40,8,60)}
    if(i==4){q.fillStyle=m;el(q,x,52,30,22);el(q,x-17,30,11,11);el(q,x+17,30,11,11)}
    if(i==6){q.fillStyle=m;el(q,x,50,16,14);line(q,m,3,x-5,38,x-13,24);line(q,m,3,x+5,38,x+13,24);el(q,x-13,23,3.6,3.6);el(q,x+13,23,3.6,3.6)}
    q.fillStyle='#12070b';rrect(q,x-50,62,100,150,28);q.fill();q.fillStyle=lin(q,66,h,'#3a121d','#1c090f');rrect(q,x-44,68,88,140,23);q.fill();q.fillStyle='#ffffff0c';rrect(q,x-34,76,68,16,8);q.fill()}})],
 sky(q){const v=sceneV,f=7*T-cam.y,c=cache.get('bg7drop'),o=((cam.x*.35)%c.w+c.w)%c.w;q.fillStyle='#160b10';q.fillRect(0,v.top,v.w,v.h);
  for(let x=-o;x<v.w;x+=c.w){q.drawImage(c,x,f-600,c.w+.7,c.h);for(let k=0;k<4;k++)line(q,'#5a4538',2,x+160+k*315,v.top-10,x+160+k*315,f-600)}
  q.fillStyle='#6b4a2c';q.fillRect(0,f-608,v.w,12);q.fillStyle='#ffffff20';q.fillRect(0,f-608,v.w,3)},
 back(q){const v=sceneV,f=7*T-cam.y,u=smooth(L?.rise||0),c=cache.get('bg7curtain'),p=cache.get('bg7pelmet');
  if(u<1){const o=((cam.x*.5)%c.w+c.w)%c.w;for(let x=-o;x<v.w;x+=c.w)q.drawImage(c,x,f+8-c.h-u*820,c.w+.7,c.h)}
  const top=Math.min(v.top-6,f-880),o=((cam.x*.62)%p.w+p.w)%p.w;for(let x=-o;x<v.w;x+=p.w)q.drawImage(p,x,Math.max(v.top-60,top),p.w+.7,p.h)},
 spot:{mirror:1},front:[]};
/* the pots on the stage, with something in them that opens when he comes past */
PROP.pot=(q,p)=>{q.save();q.translate(p.x,p.y);potShape(q);q.restore()};
PROP.queue=(q,p)=>[['tulip',41],['cornflower',42],['paperrose',43]].forEach(([k,n],i)=>{q.save();q.translate(p.x+(i-1)*78,p.y);q.scale(1.15,1.15);drawFlower(q,{x:0,y:-26,k,s:1.1,b:1,push:0,tilt:0},LOOK[0],0);potShape(q);q.save();q.translate(0,-13);q.rotate((i-1)*.07);q.fillStyle='#fffdf4';q.fillRect(-14,-10,28,20);q.fillStyle=INK;q.font='800 16px '+TYPE;q.textAlign='center';q.fillText(n,0,5.4);q.restore();
  if(i==2){line(q,'#c8ccd4',1.4,8,-66,22,-56);q.save();q.translate(26,-46);q.rotate(.24+Math.sin(t*1.3)*.08);q.fillStyle='#ffe27a';q.fillRect(-13,-11,26,22);q.fillStyle=INK;q.font='800 10px '+TYPE;q.fillText('$2',0,4);q.restore()}q.restore()});
PROP.tape=(q,p)=>{const on=L.coach==p.k;q.save();q.translate(p.x,p.y);if(on)stamp(q,glow('#fff3a8',70),0,-4,1+Math.sin(t*4)*.12);q.scale(1.25,.46);q.fillStyle='#fffbe0';q.rotate(.62);q.fillRect(-32,-7,64,14);q.rotate(-1.24);q.fillRect(-32,-7,64,14);q.restore();
  if(on&&!calm){const y=p.y-64+Math.sin(t*5)*7;q.fillStyle=LEM;q.strokeStyle='#fff';q.lineWidth=3;poly(q,p.x-13,y-16,p.x+13,y-16,p.x,y+6);q.stroke();q.fill()}};
/* where it is decided. The chair is empty. It is always empty. */
PROP.table=(q,p)=>{q.save();q.translate(p.x,p.y);q.save();q.translate(20,-14);chair(q,1.5);q.restore();
  q.fillStyle='#5a3a24';q.fillRect(-116,-54,232,9);q.fillStyle=lin(q,-46,0,'#e8e2d0','#c9bfa6');q.beginPath();q.moveTo(-112,-46);q.lineTo(112,-46);q.lineTo(112,-6);for(let x=112;x>-112;x-=16)q.quadraticCurveTo(x-8,3,x-16,-6);q.fill();q.fillStyle='#8a3a4a';q.font='800 21px '+TYPE;q.textAlign='center';q.fillText('CASTING',0,-19);
  /* a lamp, some water, and a pile of photographs of flowers standing still */
  line(q,'#2b2f36',4,92,-54,92,-92,72,-106);q.fillStyle='#2f7f5a';poly(q,58,-104,80,-116,86,-98,66,-88);q.fill();stamp(q,glow('#ffe39a',46),66,-84,.9);q.fillStyle='#ffffff50';q.fillRect(52,-76,15,22);q.fillStyle='#9fd4e8a0';q.fillRect(52,-68,15,14);line(q,'#e2475a',2,60,-60,68,-84);
  for(let i=0;i<4;i++){q.save();q.translate(6+i*2,-58-i*3);q.rotate((i-1.5)*.07);q.fillStyle=i%2?'#fff':'#eceff2';q.fillRect(-20,-3,40,5);q.restore()}
  /* Gary, taking notes */
  snail(q,{x:-72,y:-54,gary:1,d:1,s:1.05});q.save();q.translate(-20,-60);q.rotate(-.06);q.fillStyle='#fffdf4';q.fillRect(-24,-44,50,46);q.fillStyle='#e2475a';q.fillRect(-24,-44,50,6);for(let i=0;i<3;i++){q.fillStyle='#9fb6d8';q.fillRect(-20,-27+i*9,42,1)}q.fillStyle='#2b3a5a';q.font='800 12px '+TYPE;q.textAlign='left';q.fillText('he walk'.slice(0,1+Math.floor(L.done||0)),-19,-28);q.save();q.translate(-14+Math.min(6,L.done||0)*7,-30);q.scale(.12,.12);pencil(q,0,0,-.7+Math.sin(t*9)*.05);q.restore();q.restore();q.restore()};

STORYART[AUD]={
 behind(q,v,seen){
  for(const m of L.gates)if(seen(m.x,120)){const c=cache.get('bg7curtain'),u=smooth(m.up)*10.5*T;q.save();q.beginPath();q.rect(m.x-60,m.y-14*T,120,14*T+4);q.clip();q.drawImage(c,0,c.height*.35,c.width*.36,c.height*.65,m.x-44,m.y-u-12*T,88,12*T);q.restore()}
  const k=L.cord;if(seen(k.x,60)){const on=L.coach=='stretch',s=Math.sin(t*1.7)*5*(1+k.z),y=k.y+k.z*34;line(q,'#e8dcc0',3,k.x,cam.y+v.top-20,k.x+s*.4,y-90,k.x+s,y-14);if(on)stamp(q,glow('#ffe27a',70),k.x+s,y,1.1+Math.sin(t*4)*.15);q.fillStyle='#b98528';q.beginPath();q.arc(k.x+s,y-15,5,0,TAU);q.fill();heart(q,k.x+s,y,1.05+(on?Math.sin(t*4)*.1:0),L.lit?RED:GOLD)}},
 front(q,v,seen){
  /* footlights, and a mattress that he sinks into */
  for(let x=2;x<L.x;x+=4){const c=L.col[x];if(c?.length!=5||c[4]!=1||!seen(x*T,40))continue;const X=x*T+24,Y=7*T;q.fillStyle='#ffe9b0';q.globalAlpha=.5+.12*Math.sin(t*2+x);poly(q,X-9,Y+4,X+9,Y+4,X+34,Y-46,X-34,Y-46);q.fillStyle=lin(q,Y-46,Y+4,'#ffe9b000','#ffe9b066');q.fill();q.globalAlpha=1;q.fillStyle='#8a6a2a';q.beginPath();q.arc(X,Y+9,11,Math.PI,0);q.fill();q.fillStyle='#ffe9b0';q.beginPath();q.arc(X,Y+8,6,Math.PI,0);q.fill()}
  const m=L.soft;if(seen(m.x,240)){const z=m.z||0;q.save();q.translate(m.x,m.y);const d=x=>z*16*Math.exp(-(((x-(m.at||0))/70)**2));q.fillStyle=lin(q,-24,10,'#ffc4d4','#f58aa8');q.beginPath();q.moveTo(-m.w,8);q.lineTo(-m.w,-16);for(let x=-m.w;x<=m.w;x+=10)q.lineTo(x,-20+d(x)+Math.abs(Math.sin(x*.045))*3);q.lineTo(m.w,8);q.closePath();q.fill();q.fillStyle='#ffffff70';for(let x=-m.w+18;x<m.w;x+=35)el(q,x,-11+d(x)*.6,3,3);q.fillStyle='#8a2a4a';q.font='800 19px '+TYPE;q.textAlign='center';q.fillText('SOFT. PROBABLY.',0,3+z*4);q.restore()}},
 air(q,v){
  const d=1-smooth(L.lights),x=L.beam[0]-cam.x,y=L.beam[1]-cam.y;
  if(d>.01){
   const e=q.createRadialGradient(x,y,60,x,y,lerp(290,1100,1-d));e.addColorStop(0,'rgba(9,4,8,0)');e.addColorStop(.45,'rgba(9,4,8,'+.34*d+')');e.addColorStop(1,'rgba(9,4,8,'+.83*d+')');q.fillStyle=e;q.fillRect(0,v.top,v.w,v.h);
   q.globalCompositeOperation='lighter';q.globalAlpha=d;const bx=x+v.w*.1+Math.sin(t*.5)*10,by=v.top-20;q.fillStyle=lin(q,by,y+80,'#fff3c83c','#fff3c812');poly(q,bx-14,by,bx+14,by,x+118,y+62,x-118,y+62);q.fill();q.fillStyle='#fff3c81c';el(q,x,y+64,120,20);
   if(!calm)for(let i=0;i<12;i++){const k=(t*.05+rnd(i))%1,px=lerp(bx,x,k)+(rnd(i*3)-.5)*220*k,py=lerp(by,y+50,k);q.fillStyle='#fff6d8';q.globalAlpha=d*.5*Math.sin(k*Math.PI);el(q,px+Math.sin(t+i)*6,py,1.7,1.7)}q.globalAlpha=1;q.globalCompositeOperation='source-over'}
  const c=cache.get('bg7seats'),s=v.h>v.w?.95:.8,o=((cam.x*1.22)%(c.w*s)+c.w*s)%(c.w*s);for(let X=-o;X<v.w;X+=c.w*s)q.drawImage(c,X,v.top+v.h-c.h*s*(v.h>v.w?1:.72),c.w*s+.7,c.h*s)}
};

/* ================= the layout ================= */
PLAN[AUD]=(b,L)=>{
 const pot=(dx,k,y=L.h)=>{b.prop('pot',dx,{y});L.decor.push({x:b.X(dx+.5),y:b.Y(y)-24,k,s:1.05,b:0,push:0,tilt:0})},gate=dx=>{for(let y=5;y<16;y++)b.L.col[L.s+dx][y]=7;L.gates.push({x:b.X(dx+.5),y:b.Y(5),tx:L.s+dx,up:0})};
 L.noFour=1;L.thin=()=>2;L.gates=[];L.at={};
 b.at(6.6,5);
 b.g(19,5);b.prop('queue',2.1);b.prop('tape',14.5,{k:'walk'});L.at.walk=b.X(14.6);pot(17,'daisy');
 b.g(10,5);b.b(3,5,2,1);b.b(5,5,2,2);b.h(5,7.2,2);L.at.jump=b.X(-1.5);L.at.jumped=b.X(7.2);
 b.g(6,5);pot(1,'poppy');L.at.float=b.X(.6);
 b.g(8,1);b.h(0,8.4,8,1.2);L.soft={x:b.X(4),y:b.Y(1),w:T*4};L.at.floated=b.X(8.2);L.at.pit=[b.X(0),b.X(8)];
 b.g(11,5);L.cord={x:b.X(5.5),y:b.Y(9.05),z:0};L.at.stretch=b.X(1.4);pot(3,'tulip');gate(9);
 b.g(9,5);b.h(1,5,3);L.at.bite=b.X(.4);b.hook(6.4,9.7);
 b.g(7,11);b.h(1,11,4);L.at.bitten=b.X(.5);
 b.g(16,5);L.at.bop=b.X(1);pot(3,'cornflower');b.e(9,5,{stunt:1,vx:-44});gate(14);
 b.g(18,5);L.at.end=b.X(1);pot(2.4,'cosmos');b.prop('tape',6,{k:'end'});L.mark=b.X(6.5);b.prop('table',10.6);pot(14.6,'buttercup');
};

/* ================= what happens ================= */
STORY[AUD]={
 begin(){
  Object.assign(L,{lights:0,rise:0,lit:0,done:0,coach:null,coachT:0,beam:[5.2*T,7*T-60],aim:null});Aud.start();const S=this;
  act(function*(){yield*S.first();yield*S.second()})
 },
 *first(){const S=this,A=L.at;
   film(1);L.aim=[5*T,7*T-56];yield 1;Dir.line('thanks',{must:1});yield hush;yield .35;Snd.fx.tok();L.aim=null;yield .55;Dir.line('next',{must:1});P.force={wave:1};yield hush;P.force=null;Dir.line('why',{must:1});yield hush;film(0);
   yield*S.lesson('walk',()=>P.x>A.walk,'walked');
   yield ()=>P.x>A.jump;Aud.reveal('noj');
   yield*S.lesson('jump',()=>P.x>A.jumped&&P.y<8*T,'jumped');
   yield ()=>P.x>A.float;yield*S.lesson('float',()=>P.x>A.floated&&P.ground&&P.y<8*T,'floated');
   yield ()=>P.x>A.stretch;Aud.reveal('nos');
   yield*S.lesson('stretch',()=>L.lit);yield*S.lightsOn();
 },
 *second(){const S=this,A=L.at;
   yield ()=>P.x>A.bite;yield*S.lesson('bite',()=>P.x>A.bitten&&P.y<2*T,'bitten');
   yield ()=>P.x>A.bop;yield*S.lesson('bop',()=>L.foes.every(f=>f.dead||f.shell),'bopped');S.open(1);
   yield ()=>P.x>A.end;yield*S.finale();
 },
 /* say it, show it, wait until it has been done, and be pleased about it */
 *lesson(k,done,after){Dir.line(k,{must:1});L.coach=k;L.coachT=t;L.told=t;yield done;L.coach=null;Coach.show(null);L.done++;this.cheer();Dir.chop();yield .45;if(after)Dir.line(after,{must:1})},
 cheer(){Snd.fx.applause();Snd.fx.power();P.happy=1.1;puff(P.x,P.y-90,GOLD,14,300);puff(P.x,P.y-90,PINK,10,260,1);navigator.vibrate?.(20)},
 *lightsOn(){
  Snd.fx.boom();for(let k=1;k<4;k++){yield .34;Snd.fx.tok();Snd.fx.slate();L.lights=k/3;flash=.16}
  const n=act(function*(){for(let u=0;u<1;u+=1/80){L.rise=u;Snd.fx.rise(u);yield 1/60}L.rise=1});Snd.grow(.9);yield ()=>n.done;STORY[AUD].open(0);Snd.fx.gold();Dir.line('lit',{must:1})},
 open(i){const m=L.gates[i];act(function*(){Snd.fx.ride();for(let u=0;u<1;u+=1/34){m.up=u;yield 1/60}m.up=1;for(let y=5;y<16;y++)L.col[m.tx][y]=0})},
 step(dt){
  /* the person on the light is a bit slow */
  const a=L.aim||[P.x,P.y-56-P.n*.5];L.beam[0]+=(a[0]-L.beam[0])*Math.min(1,dt*4.2);L.beam[1]+=(a[1]-L.beam[1])*Math.min(1,dt*4.2);
  const k=L.cord;k.z+=(0-k.z)*Math.min(1,dt*6);
  if(!L.lit&&L.coach=='stretch'&&P.n>50&&Math.abs(P.x-k.x)<44&&P.y-P.h-P.n<k.y+26){L.lit=1;k.z=1;Snd.fx.bite();puff(k.x,k.y,GOLD,16,240,1)}
  /* the mattress */
  const m=L.soft,low=P.y>9.4*T&&P.x>L.at.pit[0]&&P.x<L.at.pit[1];m.z=(m.z||0)+((low&&P.ground?.55:0)-(m.z||0))*Math.min(1,dt*7);if(low)m.at=P.x-m.x;
  if(low&&P.ground&&!L.sunk){L.sunk=1;m.z=1.5;Snd.fx.land();const S=this;act(function*(){lock=1;yield .3;lock=0;S.bounce()});if(L.coach=='float'&&!L.fellOnce){L.fellOnce=1;Dir.chop();act(function*(){yield .5;Dir.line('fell',{must:1})})}}if(!low||!P.ground&&P.y<9*T)L.sunk=0;
  /* the hand shows what to do, and steps back as soon as he is doing it */
  const c=L.coach,w=c&&COACH[c]?c:c=='bop'&&t-L.told>7?'jump':null;Coach.show(w&&!cine?w:null);
  if(w)Coach.rest(w=='dance'?Wheel.on||P.dance:w=='walk'?Math.abs(dirNow())>.3:w=='jump'?!P.ground:w=='float'?P.glide:P.n>20);
  Coach.near(c=='stretch'?Math.abs(P.x-k.x)<T*1.5:c=='bite'?L.hooks.some(h=>Math.abs(h.x-P.x)<T*1.4):c=='float'?P.x>L.at.float+T:1);
 },
 /* the mattress sends him straight back for another go */
 bounce(){const x=L.soft.x-T*5.2,v=1190,air=v/G+Math.sqrt(2*(v*v/2/G-4*T)/G);Snd.fx.spring();L.soft.z=-1.2;jump(v);P.boost=1;P.vx=(x-P.x)/air;P.drift=air*.97;P.happy=.8;puff(P.x,P.y,'#ffc4d4',8,200)},
 respawn(){},
 /* a beetle in a helmet can't hurt anybody */
 bump(x){P.inv=.9;P.vy=-300;P.vx=(P.x<x?-1:1)*250;P.ouch=.35;Snd.fx.squeak();Snd.fx.stomp();if(!L.bumped){L.bumped=1;Dir.chop();act(function*(){yield .3;Dir.line('bumped',{must:1})})}},
 *finale(){
  L.coach='end';Dir.line('table',{must:1});yield ()=>P.x>L.mark-T*.6&&P.ground;L.coach=null;film(1);while(Math.abs(P.x-L.mark)>2){P.x+=cl(L.mark-P.x,-2.6,2.6);P.step+=.12;P.face=sgn(L.mark-P.x);yield 1/60}P.face=1;Snd.fx.save();yield hush;yield .3;
  Dir.line('dance',{must:1});yield hush;film(0);Aud.reveal('nod');P.has.fill(1);L.coach='dance';yield ()=>P.dance;L.coach=null;yield ()=>!P.dance;film(1);L.done=7;this.cheer();Snd.fx.applause(60);yield .5;Dir.line('danced',{must:1});yield hush;
  L.zoom=1.18;yield .3;Dir.line('gary',{must:1});yield hush;yield .4;Dir.line('part',{must:1});yield 1;yield hush;this.cheer();Snd.fx.win();P.sq=.4;yield 1;Dir.line('sign',{must:1});yield hush;
  Aud.contract();yield ()=>L.signed;yield .3;Dir.line('signed',{must:1});yield hush;Dir.line('set',{must:1});yield hush;yield .2;Aud.finish(2)}
};

/* ================= everything around it: buttons, the hand, and the contract ================= */
const Aud={
 start(){this.clear();document.body.classList.add('aud','noj','nos','nod');const s=this.skip=UI.btn('Skip',()=>this.finish(1),'b skip');document.body.append(s)},
 reveal(c){if(document.body.classList.contains(c)){document.body.classList.remove(c);Snd.fx.spring();spots=null}},
 clear(){Coach.show(null);this.skip?.remove();this.skip=null;this.box?.remove();this.box=null;document.body.classList.remove('aud','noj','nos','nod')},
 /* 1: skipped, 2: got the part */
 finish(n){if(this.going)return;this.going=1;const first=!save.aud;save.aud=Math.max(save.aud||0,n);if(n==2)award('part');persist(1);acts=[];Dir.hush();lock=1;slate(()=>{this.going=0;this.clear();L=null;P=null;UI.title();if(first&&n==2)Snd.grow(.8)},n<2,n==2?'You got the part':null)},
 contract(){
  const{el,btn}=UI,c=el('canvas',{width:640,height:170,'aria-label':'Draw your signature here'}),q=c.getContext('2d'),S=[];let cur=null;
  const at=e=>{const r=c.getBoundingClientRect();return[+cl((e.clientX-r.left)/r.width,0,1).toFixed(3),+cl((e.clientY-r.top)/r.height,0,1).toFixed(3)]},paint=()=>{q.clearRect(0,0,640,170);signature(q,S,0,0,640,170,7)};
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture?.(e.pointerId);cur=[at(e)];S.push(cur);hint.hidden=true;ok.disabled=false;paint()};
  c.onpointermove=e=>{if(!cur)return;const p=at(e),l=cur[cur.length-1];if(Math.hypot((p[0]-l[0])*640,(p[1]-l[1])*170)<5||S.reduce((n,s)=>n+s.length,0)>420)return;cur.push(p);Snd.fx.scratch();paint()};
  c.onpointerup=c.onpointercancel=()=>{cur=null};
  const done=()=>{if(!S.length||L?.signed)return;save.sig=S;persist(1);ok.disabled=true;box.classList.add('hired');Snd.fx.slam();navigator.vibrate?.(60);setTimeout(()=>{Snd.fx.applause();box.classList.add('bye')},1300);setTimeout(()=>{box.remove();if(L)L.signed=1},1750)};
  const ok=btn('Sign it',done,'b.go',{disabled:true}),hint=el('span.here',{},touchy()?'Sign here, with your finger':'Sign here, with the mouse');
  const box=this.box=el('div.contract',{role:'dialog','aria-label':'The contract'},el('div.deed',{},el('h2.type',{},'CONTRACT'),el('p',{},'between the Director and Number 44'),el('ol',{},CONTRACT.map(s=>el('li',{},s))),el('div.sigbox',{},el('b',{},'\u2715'),c,hint),el('div.row',{},ok,btn('Just put an X',()=>{if(S.length&&S[0].x)return;S.length=0;S.push([[.4,.2],[.47,.5],[.56,.84]],[[.57,.18],[.48,.5],[.39,.86]]);hint.hidden=true;Snd.fx.scratch();paint();ok.disabled=false;done()})),el('i.stamp',{},'HIRED')));
  document.body.append(box);Snd.fx.paper();this.sign=()=>{S.push([[.1,.5],[.9,.5]]);save.sig=S;box.remove();L.signed=1};
 }
};
/* a signature is a list of strokes, each a list of points from 0 to 1 */
function signature(q,S,x,y,w,h,lw=5,c='#22305f'){
 q.strokeStyle=q.fillStyle=c;q.lineWidth=lw;q.lineCap=q.lineJoin='round';const X=p=>x+p[0]*w,Y=p=>y+p[1]*h;
 for(const s of S){if(s.length<2){el(q,X(s[0]),Y(s[0]),lw*.6,lw*.6);continue}q.beginPath();q.moveTo(X(s[0]),Y(s[0]));for(let i=1;i<s.length-1;i++)q.quadraticCurveTo(X(s[i]),Y(s[i]),(X(s[i])+X(s[i+1]))/2,(Y(s[i])+Y(s[i+1]))/2);const e=s[s.length-1];q.lineTo(X(e),Y(e));q.stroke()}
}
/* a hand on the real buttons, or the real keys, doing it first */
const Coach={
 k:null,box:null,
 show(k){
  if(k==this.k)return;this.k=k;this.box?.remove();this.box=null;const B=document.body.classList;for(const c of['walk','jump','float','stretch','dance'])B.remove('c-'+c);if(!k)return;
  const{el}=UI,C=COACH[k],how=k=='bite'?'stretch':k;
  if(touchy()){
   B.add('c-'+how);spots=null;measure();const tall=innerHeight>innerWidth,p=how=='walk'?{x:save.set.swap?innerWidth-92:92,y:innerHeight-(tall?98:86)}:spots?.[how=='stretch'?'s':how=='dance'?'d':'j']||{x:0,y:0};
   this.box=el('div.coach.k-'+how+(p.x>innerWidth/2?'.r':''),{'aria-hidden':'true',style:'left:'+p.x+'px;top:'+p.y+'px'},el('i'),el('span',{html:'<svg width="58" height="75" viewBox="0 0 60 78"><path d="M22 5c5 0 8 3.400 8 8v23l13 2.600c8 1.600 12 6 11 13.400l-2 13c-1 7-6 11-13 11H28c-5 0-9-2-12-6L5 54c-2.500-4-1.700-7 1.300-8.600 3-1.600 6-.8 8 2L14 13c0-4.600 3-8 8-8z" fill="#fff" stroke="#1e1f21" stroke-width="4.500" stroke-linejoin="round"/></svg>'}),el('b',{},C[0]));
  }else this.box=el('div.coach.keys.k-'+how,{'aria-hidden':'true'},el('div',{},C[2].map((s,i)=>el('kbd'+(i==C[3]?'.on':''),{},s))),el('b',{},C[1]));
  document.body.append(this.box)},
 rest(on){this.box?.classList.toggle('off',!!on)},
 near(on){this.box?.classList.toggle('far',!on)}
};
