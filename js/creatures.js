'use strict';
/* Flower Guy: everybody else. Friends, enemies, the crew and the Director. */

const wing=(q,x,y,a,b,r,c='#e9f6ffb8')=>{q.fillStyle=c;q.strokeStyle='#ffffffd8';q.lineWidth=1;q.beginPath();q.ellipse(x,y,a,b,r,0,TAU);q.fill();q.stroke()};
const eyeball=(q,x,y,r,dx=0,dy=0,c='#111')=>{q.fillStyle='#fff';el(q,x,y,r,r*1.12);q.fillStyle=c;el(q,x+dx,y+dy,r*.5,r*.6);q.fillStyle='#fff';el(q,x+dx-r*.15,y+dy-r*.22,r*.16,r*.16)};

/* ---------- bees ---------- */
function bee(q,b){
  q.save();q.translate(b.x,b.y+(b.on?0:Math.sin(t*2+b.x)*2));q.scale((b.f||1)*(b.s||1.15),b.s||1.15);if(b.rot)q.rotate(b.rot);
  const fl=b.on?Math.sin(t*(b.cold?18:55))*.55:.2;wing(q,-3,-13,6,11,-.5+fl);wing(q,4,-13,6,11,.35+fl);
  if(b.pot){ /* One, Two and Three: the early drawings */
    const k=b.pot;q.fillStyle=rad(q,-4,-5,20,'#dcae74','#b98249','#8a5a2e');q.beginPath();q.moveTo(-15,0);q.bezierCurveTo(-17,-12,-4,-14,4,-11);q.bezierCurveTo(15,-13,19,-2,15,5);q.bezierCurveTo(10,14,-12,13,-15,0);q.fill();
    q.fillStyle='#7a4d2690';for(const[x,y]of[[-8,-4],[2,6],[9,-5]])el(q,x,y,2,1.4);
    if(k>1){q.save();q.globalAlpha=k==2?.45:.9;q.fillStyle='#3a2413';q.fillRect(-7,-11,3.5,21);if(k>2)q.fillRect(1,-12,3.5,23);q.restore()}
    eyeball(q,11,-3,k==1?2.2:3,.8,k==2?1:0);if(k>2){line(q,'#3a2413',1.4,12,-10,14,-15);line(q,'#3a2413',1.4,9,-10,9,-15)}line(q,'#5a3a1c',1.4,11,4,13,5.5,15.5,3.5);q.restore();return}
  q.save();q.beginPath();q.ellipse(-2,0,14,10.5,0,0,TAU);q.fillStyle=b.cold?rad(q,-4,-5,17,'#e8d9a0','#c9ae6a','#8d7a52'):rad(q,-4,-5,17,'#ffe27a','#f7b322','#c97a10');q.fill();q.clip();q.fillStyle='#3a2413';q.fillRect(-9,-12,5,24);q.fillRect(0,-12,4.6,24);q.restore();
  q.fillStyle='#ffe9ab';for(let i=0;i<7;i++)el(q,8+Math.cos(i)*3,-1+Math.sin(i*1.8)*6,3.4,3.4);
  q.fillStyle='#3a2413';el(q,13,-1,7,7);line(q,'#3a2413',1.6,15,-7,17,-13,21,-13);line(q,'#3a2413',1.6,12,-7,12,-14,16,-16);
  if(b.on&&!b.shut){q.fillStyle='#fff';el(q,15.5,-2.4,2.9,3.4);q.fillStyle='#111';el(q,16.4+(b.lx||0),-2+(b.ly||0),1.5,2)}else line(q,'#fff',1.4,13,-2,15.5,0,18,-2);
  q.fillStyle='#ff8fa0';el(q,12,2.6,1.8,1.2);q.restore();
  if(!b.on||b.zzz){q.textAlign='center';q.fillStyle='#fff';const k=(t*9)%12;q.globalAlpha=1-k/14;q.font='18px '+BIG;q.fillText('z',b.x+16,b.y-20-k);q.font='13px '+BIG;q.fillText('z',b.x+26,b.y-32-k);q.globalAlpha=1}
}
function hive(q,x,y,s=1){
  q.save();q.translate(x,y);q.scale(s,s);q.rotate(calm?0:Math.sin(t*.8)*.02);line(q,'#6b4a26',5,0,-14,0,2);
  for(let i=0;i<7;i++){const w=[26,40,50,54,50,40,24][i],yy=6+i*15;q.fillStyle=lin(q,yy-10,yy+10,'#f3c25a','#c98622');el(q,0,yy,w,11);q.fillStyle='#8a541430';el(q,0,yy+7,w*.96,4)}
  q.fillStyle='#3a200c';el(q,0,66,13,12);q.fillStyle='#00000040';el(q,0,64,13,10);q.restore();
}

/* ---------- small friends ---------- */
function butterfly(q,b){if(b.off>0)return;q.save();q.translate(b.x,b.y+Math.sin(t*2.4+b.x)*9);stamp(q,glow('#fff2b0',44),0,0);wings(q,.95,.35+.65*Math.abs(Math.sin(t*7)),'#ff9a2e','#ffd877');q.fillStyle='#2a1a22';el(q,0,0,2.6,12);line(q,'#2a1a22',1.3,0,-10,-2,-18,-7,-20);line(q,'#2a1a22',1.3,0,-10,2,-18,7,-20);q.restore()}
function ladybug(q,b){
  const up=b.got?(t-b.got)**2*260:0;if(up>700)return;
  q.save();q.translate(b.x,b.y-up);q.scale(1.3,1.3);if(b.got){wing(q,-14,-12,12,5,.6+Math.sin(t*60)*.3);wing(q,12,-12,12,5,-.6-Math.sin(t*60)*.3)}
  for(const x of[-8,0,8])line(q,'#241a1a',2,x,-3,x+Math.sin(t*5+x)*1.5,1);
  q.fillStyle='#241a1a';el(q,13,-8,6,6);line(q,'#241a1a',1.3,15,-12,18,-17);q.fillStyle='#fff';el(q,15,-9.5,2.2,2.6);q.fillStyle='#111';el(q,15.7,-9.2,1.1,1.4);
  q.fillStyle=rad(q,-4,-15,20,'#ff7b62','#dc2a22','#96121a');q.beginPath();q.moveTo(-15,-2);q.bezierCurveTo(-16,-23,12,-23,12,-2);q.closePath();q.fill();
  q.fillStyle='#241a1a';for(const[x,y,r]of[[-8,-8,2.6],[-1,-14,2.6],[5,-7,2.5],[-3,-5,1.8]])el(q,x,y,r,r);q.restore();
}

/* ---------- Gary, and snails who are not Gary. Origin is on the ground. ---------- */
function snail(q,f){
  const G=f.gary,d=f.d||sgn(f.vx||-1);q.save();q.translate(f.x,f.y);q.scale(d*(f.s||1),f.s||1);
  const sk=f.sketch,skin=sk?'#fbfaf4':lin(q,-16,0,G?'#d9cfae':'#e6c89a',G?'#9a8f6a':'#a98052'),ink='#4a5058';
  if(!f.shell){
    q.fillStyle=skin;q.beginPath();q.moveTo(-28,0);q.quadraticCurveTo(-20,-9,0,-9);q.quadraticCurveTo(13,-9,15,-21);q.quadraticCurveTo(22,-30,29,-21);q.quadraticCurveTo(31,-4,20,0);q.closePath();q.fill();if(sk){q.strokeStyle=ink;q.lineWidth=2;q.stroke()}
    for(const x of[20,27]){const w=Math.sin(t*3+x)*(G?.5:1);line(q,sk?ink:G?'#cfc49c':'#c9a372',sk?1.8:3.4,x,-22,x+3,-34+w);q.fillStyle='#2b1c12';el(q,x+3,-35+w,2.7,2.7)}
    if(G){line(q,sk?ink:'#5c4a2a',1.6,24,-14,28,-14);if(!sk){q.fillStyle='#e2475a';rrect(q,12.5,-14,12,5,2.5);q.fill();q.beginPath();q.moveTo(14,-11);q.lineTo(8,-3+Math.sin(t*2)*1);q.lineTo(14,-1);q.lineTo(17,-10);q.fill()}}
    else{line(q,'#5c3d22',1.7,24,-13,26,-16,29,-14);line(q,'#5c3d22',1.8,20,-25,27,-22)}
  }
  q.translate(-3,-17);if(f.play>0){q.scale(1.12,1.12);q.rotate(t*6.5)}
  q.fillStyle=sk?'#fbfaf4':G?rad(q,-5,-7,24,'#a8d4d8','#5a8fa8','#36506e'):rad(q,-5,-7,24,'#f0a86a','#b5623a','#6e3222');el(q,0,0,18,17);if(sk){q.strokeStyle=ink;q.lineWidth=2;q.stroke()}
  q.strokeStyle=sk?ink:G?'#263a54a0':'#5a2718a0';q.lineWidth=2.4;q.beginPath();for(let i=0;i<60;i++){const a=i*.24,r=15.5-i*.25;q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}q.stroke();
  q.restore();
  if(f.hat=='snorkel'){q.save();q.translate(f.x+d*26,f.y-30);q.strokeStyle='#ff9a2e';q.lineWidth=3.5;q.beginPath();q.moveTo(0,8);q.lineTo(0,-16);q.stroke();q.fillStyle='#2b5a78c0';rrect(q,-9,-9,18,10,4);q.fill();q.restore()}
  if(f.hat=='set'){q.save();q.translate(f.x+d*24,f.y-24);q.strokeStyle='#22252b';q.lineWidth=3;q.beginPath();q.arc(0,-2,10,Math.PI,0);q.stroke();q.fillStyle='#22252b';rrect(q,-13,-5,6,9,2);q.fill();q.restore()}
}

/* ---------- the enemies ---------- */
function foeDraw(q,f){
  if(f.skin=='bear'){bear(q,f);return}if(f.skin=='alarm'){alarm(q,f);return}
  if(f.kind=='snail'){const on=f.play>0;snail(q,{...f,y:f.y+18+(on?-Math.abs(Math.sin(t*9.7))*4:0)});if(on){/* the needle */line(q,'#fff',6,f.x+30,f.y+16,f.x+31,f.y-8,f.x+9,f.y-4);line(q,'#5a4a6a',3,f.x+30,f.y+16,f.x+31,f.y-8,f.x+9,f.y-4);q.fillStyle='#5a4a6a';el(q,f.x+30,f.y+16,5,3);notes(q,f.x,f.y-22,t,3)}return}
  q.save();q.translate(f.x,f.y);const d=Math.sign(f.vx||(P?P.x:0)-f.x)||1;
  if(f.kind=='spider'){
    line(q,'#ffffff90',1.4,0,L?.dark?Math.max(-900,(ROWS-L.dark+1)*T-f.y):-900,0,-12);
    for(const s of[-1,1])for(let i=0;i<4;i++){const a=-.9+i*.5,w=Math.sin(t*5+i)*2;line(q,'#2d2230',2.6,s*9,-2+i*3,s*(22+i),-20+i*9+w,s*(27-i*2),a*8+10+i*5+w)}
    q.fillStyle=rad(q,-5,-7,24,'#8a6494','#44304f','#231727');el(q,0,-3,18,16);q.fillStyle='#d8b4e2';poly(q,0,-14,5,-8,0,-2,-5,-8);q.fill();
    q.fillStyle='#382640';el(q,0,9,11,8.5);eyeball(q,-4.5,7,3.4,.5,1,'#c01f2e');eyeball(q,4.5,7,3.4,.5,1,'#c01f2e');line(q,'#1a1020',2,-9,2,-2,5);line(q,'#1a1020',2,9,2,2,5);
  }else if(f.kind=='wasp'){
    q.scale(d*1.2,1.2);const fl=Math.sin(t*60)*.5;wing(q,-5,-14,5,15,-.8+fl);wing(q,1,-14,5,14,-.3+fl);
    q.rotate(.25+(f.tilt||0));q.save();q.beginPath();q.moveTo(1,-4);q.bezierCurveTo(-8,-12,-22,-6,-27,7);q.bezierCurveTo(-16,10,-4,8,1,3);q.closePath();q.fillStyle='#f0641e';q.fill();q.clip();q.fillStyle='#25161a';for(const x of[-7,-14,-21])q.fillRect(x,-14,3.6,28);q.restore();
    q.fillStyle='#25161a';poly(q,-25,4,-35,12,-24,8);q.fill();el(q,6,-2,7,6);q.fillStyle='#f0641e';el(q,15,-3,7,6.5);
    eyeball(q,17,-4,3.4,1.2,.4,'#8e0f1a');line(q,'#25161a',2.2,12,-10,20,-6.5);line(q,'#25161a',1.5,15,-9,19,-15,24,-14);for(const x of[2,7,11])line(q,'#25161a',1.7,x,3,x-1,9,x-5,12);
  }else if(f.kind=='mole')mole(q,f);
  else{ /* stag beetle; in the studio they wear headsets */
    q.translate(0,18);q.scale(d*1.1,1.1);for(let i=0;i<3;i++){const w=Math.sin(t*14+i*2)*4;line(q,'#1c1a2b',2.6,-12+i*10,-7,-14+i*12,-5,-15+i*12+w,1)}
    const c=f.crew?['#5c6472','#343a46','#1b1f28']:['#7fd0c0','#2b6d78','#142a45'];
    q.fillStyle=rad(q,-6,-20,30,...c);q.beginPath();q.moveTo(-21,-4);q.bezierCurveTo(-22,-30,10,-30,11,-5);q.closePath();q.fill();line(q,'#0d1c30',1.4,-19,-8,-5,-16,10,-10);q.fillStyle='#ffffff50';el(q,-9,-19,6,2.4,-.3);
    if(f.crew){q.fillStyle='#fff';q.font='800 7px '+BODY;q.textAlign='center';q.save();q.scale(d,1);q.fillText('CREW',d*-6,-11);q.restore()}
    q.fillStyle='#1c2440';el(q,14,-9,8,7.5);eyeball(q,16.5,-11,3,.9,.5,'#8e0f1a');line(q,'#0c1020',2.2,11.5,-16,19,-13);
    line(q,'#6b2f22',3.4,20,-7,31,-8,29,-18);line(q,'#6b2f22',2.6,20,-4,28,-1,31,-7);
    if(f.stunt){q.fillStyle='#e2475a';q.beginPath();q.arc(13,-12,11,Math.PI*.98,Math.PI*2.02);q.fill();q.fillStyle='#fff';q.fillRect(11,-23,4,11);line(q,'#2b2f36',2,4,-11,9,-3);q.strokeStyle='#c49a54';q.lineWidth=2.6;q.beginPath();q.moveTo(-15,-8);q.quadraticCurveTo(-5,-30,6,-8);q.stroke()}
    if(f.crew){q.strokeStyle='#e8e8ec';q.lineWidth=2.4;q.beginPath();q.arc(13,-11,9.5,Math.PI*1.1,-.1);q.stroke();q.fillStyle='#e8e8ec';rrect(q,8,-13,6,8,2);q.fill();line(q,'#e8e8ec',1.6,11,-6,16,-1,21,-4)}
  }
  q.restore();
}
/* Keith. up: how far out of the ground he is, 0 to 1 */
function mole(q,f){
  const k=f.up||0;q.translate(0,18);
  q.fillStyle='#5a4246';q.beginPath();q.moveTo(-34,1);q.quadraticCurveTo(-22,-12-f.w*4,0,-13-f.w*5);q.quadraticCurveTo(22,-12-f.w*4,34,1);q.fill();q.fillStyle='#7a5c5c';for(let i=0;i<7;i++)el(q,-24+i*8,-5-(i%3)*3-f.w*2,4,2.6);
  if(k<.03)return;
  q.save();q.beginPath();q.rect(-50,-90,100,84);q.clip();q.translate(0,(1-k)*52);
  q.fillStyle=rad(q,-6,-38,40,'#7a7484','#4c4656','#2c2834');q.beginPath();q.moveTo(-21,4);q.bezierCurveTo(-25,-52,25,-52,21,4);q.fill();
  q.fillStyle='#f3a8b4';el(q,0,-24,7,5);q.fillStyle='#fff';el(q,-2,-26,2,1.4);
  for(const s of[-1,1]){q.strokeStyle='#e8e2d0';q.lineWidth=2;q.fillStyle='#cfe8ff60';q.beginPath();q.arc(s*8,-32,6.5,0,TAU);q.fill();q.stroke();line(q,'#1a1720',1.8,s*8-3,-32,s*8,-30,s*8+3,-32);for(let i=0;i<3;i++)line(q,'#cfc8d8',.9,s*8,-22+i*2,s*20,-25+i*4);
    q.fillStyle='#f0a0ae';q.save();q.translate(s*19,-10);q.rotate(s*.5);el(q,0,0,8,5.5);for(let i=-1;i<2;i++)line(q,'#fff',1.8,s*6,i*3,s*10,i*4);q.restore()}
  q.fillStyle=lin(q,-60,-40,'#ffe15a','#e8a81c');q.beginPath();q.moveTo(-20,-41);q.bezierCurveTo(-18,-62,18,-62,20,-41);q.closePath();q.fill();q.fillRect(-23,-43,46,4);q.fillStyle='#fff8d0';el(q,0,-51,5,5);
  q.restore();
}

/* ---------- the pond ---------- */
function frog(q,f){
  const s=f.s||1,z=f.z||0,c=f.c||['#a4dc72','#4f9f49','#2c6636'],lk=cl(((P?P.x:0)-f.x)/160,-1,1)*(f.d||1);
  q.save();q.translate(f.x,f.y);q.scale((f.d||1)*s*(1+z*.32),s*(1-z*.42));
  for(const d of[-1,1]){q.fillStyle=c[1];el(q,d*24,-12,13,15,d*.5);q.fillStyle=c[2];el(q,d*28,-2.5,14,4.4)}
  q.fillStyle=rad(q,-7,-28,42,...c);q.beginPath();q.moveTo(-27,-3);q.bezierCurveTo(-33,-42,33,-42,27,-3);q.quadraticCurveTo(0,4,-27,-3);q.fill();
  const pf=1+.1*Math.sin(t*5+f.x);q.fillStyle='#f2f3c4';q.beginPath();q.ellipse(0,-11,18*pf,9.5*pf,0,0,TAU);q.fill();
  q.fillStyle=c[2]+'70';for(const[x,y]of[[-15,-26],[9,-31],[17,-20]])el(q,x,y,3.4,2.4);
  for(const d of[-1,1]){q.fillStyle=c[2];el(q,d*11,-1.5,8,3.4);q.fillStyle=c[1];el(q,d*13,-36,9.5,9.5);q.fillStyle='#fdfbe6';el(q,d*13,-37,7,7);q.fillStyle='#16202a';if(z>.4)line(q,'#16202a',2,d*13-5,-37,d*13+5,-37);else el(q,d*13+lk*2.4,-37,4,2.7)}
  if(f.talk){q.fillStyle='#6e2430';el(q,0,-19,12,5+Math.sin(t*16)*2)}else line(q,'#23502b',2.3,-18,-22,0,-15,18,-22);
  if(f.tie){q.fillStyle='#d9344f';poly(q,0,-6,-9,-11,-9,-1);q.fill();poly(q,0,-6,9,-11,9,-1);q.fill();q.fillStyle='#8f1a30';el(q,0,-6,2.6,3)}
  if(f.pearls){q.fillStyle='#fff';for(let i=-3;i<4;i++)el(q,i*5,-5+Math.abs(i)*-1.4,2.3,2.3);q.save();q.translate(16,-46);q.scale(.5,.5);FL.cosmos.d(q);q.restore()}
  if(f.brolly){q.save();q.translate(-24,-20);q.rotate(-.12);line(q,'#5a4030',3,0,8,0,-54);q.fillStyle=lin(q,-86,-48,'#ff6a7a','#c22846');q.beginPath();q.moveTo(-46,-48);q.bezierCurveTo(-42,-92,42,-92,46,-48);for(let i=0;i<4;i++)q.quadraticCurveTo(34.5-i*23,-58,23-i*23,-48);q.fill();q.strokeStyle='#8f1a3080';q.lineWidth=1.4;for(const x of[-23,0,23]){q.beginPath();q.moveTo(0,-81);q.quadraticCurveTo(x*.9,-70,x,-50);q.stroke()}line(q,'#5a4030',3,0,-80,0,-88);q.restore()}
  if(f.letter){q.save();q.translate(26,-16);q.rotate(.1);letter(q);q.restore()}
  q.restore();
}
const letter=q=>{q.fillStyle='#fffdf2';q.strokeStyle='#c9b48a';q.lineWidth=1.2;rrect(q,-13,-9,26,18,2);q.fill();q.stroke();q.beginPath();q.moveTo(-12,-8);q.lineTo(0,2);q.lineTo(12,-8);q.stroke();q.save();q.translate(0,2);q.scale(.26,.26);q.fillStyle=RED;q.fill(heartP);q.restore()};
/* Carol. rot is the way she is pointing, open is her mouth */
function carol(q,x,y,rot,open=0,s=1){
  q.save();q.translate(x,y);q.rotate(rot);q.scale(s,s*(Math.cos(rot)<0?-1:1));
  const w=Math.sin(t*9)*5;q.fillStyle='#f28a4a';q.beginPath();q.moveTo(-34,0);q.bezierCurveTo(-50,-6,-62,-26+w,-70,-22+w);q.bezierCurveTo(-62,-6,-62,6,-70,22+w);q.bezierCurveTo(-58,24,-48,8,-34,0);q.fill();
  q.beginPath();q.moveTo(-14,-18);q.quadraticCurveTo(-8,-40,16,-34);q.quadraticCurveTo(10,-24,14,-18);q.fill();
  q.fillStyle=lin(q,-24,24,'#fff','#f5e9e0','#e2cfc6');q.beginPath();q.moveTo(-42,0);q.bezierCurveTo(-26,-30,26,-30,42,-6-open*8);q.lineTo(30,1);q.lineTo(42,8+open*9);q.bezierCurveTo(22,28,-26,26,-42,0);q.fill();
  q.fillStyle='#f28a4a';el(q,-12,-12,15,8,.2);el(q,14,-15,8,5,.4);el(q,-22,9,9,5);
  q.strokeStyle='#d9b8a8';q.lineWidth=1.2;for(let i=0;i<4;i++){q.beginPath();q.arc(-22+i*9,2,7,-1.1,1.1);q.stroke()}
  if(open>.1){q.fillStyle='#7a2433';q.beginPath();q.moveTo(41,-5-open*8);q.lineTo(27,1);q.lineTo(41,7+open*9);q.quadraticCurveTo(36,1,41,-5-open*8);q.fill()}
  line(q,'#e8577a',4.6,42,-6-open*8,36,-2-open*3,32,0);line(q,'#e8577a',4.6,42,8+open*9,37,4+open*3,32,1.5);
  eyeball(q,22,-9,5.6,1.4,.4);for(let i=0;i<3;i++)line(q,'#3a2530',1.7,19+i*3.4,-14.5,17+i*4.4,-20);
  q.fillStyle='#f6a27a';q.beginPath();q.moveTo(4,6);q.quadraticCurveTo(-4,20,-12,17+w*.4);q.quadraticCurveTo(-8,9,4,6);q.fill();q.restore();
}
/* Duchess, a dragonfly big enough to stand on. x,y is the left end of her back, w her length */
function duchess(q,m){
  const w=m.w;q.save();q.translate(m.x,m.y+3);const fl=Math.sin(t*46)*.16,X=w*.62;
  for(const[a,l]of[[-1,78],[-.55,70]])for(const s of[1,-1]){q.save();q.translate(X+(a<-.9?-8:6),-2);q.scale(1,s>0?1:.5);q.rotate(a*.9-.1+fl*s+(s<0?.5:0));q.fillStyle=lin(q,-l,0,'#dff6ffd0','#9fdcff70');q.strokeStyle='#ffffffb0';q.lineWidth=1.2;q.beginPath();q.moveTo(0,0);q.bezierCurveTo(-13,-l*.4,-11,-l,0,-l);q.bezierCurveTo(11,-l,10,-l*.4,0,0);q.fill();q.stroke();line(q,'#ffffff80',1,0,0,0,-l*.92);q.restore()}
  for(let i=0;i<9;i++){const x=i*w*.066,r=5+i*.35;q.fillStyle=i%2?'#2f8f9a':'#46b8b0';el(q,x+2,6+Math.sin(t*3+i*.6)*1.4,w*.042,r)}
  q.fillStyle=rad(q,X-5,0,34,'#7fe0d0','#2f94a0','#1c4f6a');el(q,X,6,30,14);
  q.fillStyle='#1c4f6a';el(q,X+34,5,12,11);q.fillStyle=rad(q,X+38,0,12,'#ffb0d0','#c2408a','#5a1a4a');el(q,X+37,2,9,9.5);q.fillStyle='#ffffffb0';el(q,X+34,-2,2.6,2.6);
  for(const x of[-8,2,12])line(q,'#1c4f6a',2.2,X+x,16,X+x+5,23,X+x-2,29);
  /* a small tiara */
  q.fillStyle=GOLD;poly(q,X+26,-7,X+28,-15,X+32,-9,X+36,-17,X+39,-9,X+44,-13,X+43,-5);q.fill();q.restore();
}
/* lily pads: a leaf seen from just above the water */
const padSpr=w=>spr('pad'+Math.round(w),w+16,34,q=>{q.translate((w+16)/2,14);q.fillStyle='#23573c';el(q,0,5,w/2,11);q.fillStyle=lin(q,-10,12,'#8fd07a','#4c9a55','#37794a');el(q,0,0,w/2,10.5);q.fillStyle='#2f6a48';poly(q,0,0,w*.36,-9,w*.5,-3);q.fill();q.strokeStyle='#c9efa870';q.lineWidth=1.2;for(let i=0;i<9;i++){const a=.35+i/9*TAU*.93;q.beginPath();q.moveTo(0,0);q.lineTo(Math.cos(a)*w*.46,Math.sin(a)*9.5);q.stroke()}q.strokeStyle='#d8f5b8';q.lineWidth=1.3;q.beginPath();q.ellipse(0,0,w/2-1,9.6,0,.25,TAU-.5);q.stroke()});

/* ---------- Harold. turn: -1 is the back of his head, 1 is his face ---------- */
const haroldSpr=front=>spr('w2harold'+front,340,340,q=>{q.translate(170,170);
  if(!front){ring(q,22,.1,()=>petal(q,150,19,lin(q,-150,-60,'#c98a1e','#8f5a14')));ring(q,16,0,()=>petal(q,112,20,lin(q,-112,-20,'#8fae4a','#4f7a34')));q.fillStyle=rad(q,-14,-18,78,'#8fae4a','#5d8a3c','#3c6430');el(q,0,0,72,72);q.strokeStyle='#3c643060';q.lineWidth=3;ring(q,12,0,()=>{q.beginPath();q.moveTo(0,-20);q.lineTo(0,-68);q.stroke()});return}
  ring(q,24,0,()=>petal(q,158,20,lin(q,-158,-60,'#ffd94a','#ee9a1a')));ring(q,24,.13,()=>petal(q,140,18,lin(q,-140,-60,'#ffef8a','#f7b52a')));
  q.fillStyle=rad(q,-16,-20,96,'#a8703a','#74431c','#46260e');el(q,0,0,84,84);
  for(let i=0;i<190;i++){const a=i*2.39996,r=Math.sqrt(i)*5.9;if(r>82)break;if(r<56&&Math.abs(Math.sin(a)*r)<60)continue;q.fillStyle=i%2?'#d08c3c':'#2c1608';el(q,Math.cos(a)*r,Math.sin(a)*r,2.4,2.4)}
  q.fillStyle='#8a5526';el(q,0,4,60,54);
  for(const s of[-1,1]){q.fillStyle='#fff8e6';el(q,s*22,-8,12,13);q.fillStyle='#5a3a1a';el(q,s*22,-6,6,7);q.fillStyle='#fff';el(q,s*22-2,-9,2,2);line(q,'#5a3315',2.4,s*10,-20,s*22,-27,s*35,-18);line(q,'#5a331580',1.8,s*37,-6,s*44,-9);line(q,'#5a331580',1.8,s*37,-2,s*45,0);line(q,'#5a331570',1.8,s*12,8,s*22,12,s*32,8);
    for(let i=0;i<4;i++){q.save();q.translate(s*(12+i*8),-29+Math.abs(i-1.5)*1.5);q.rotate(s*(.2+i*.22));petal(q,15,4,'#ffe58a');q.restore()}
    for(let i=0;i<4;i++){q.save();q.translate(s*(3+i*7),20+i*.6);q.rotate(s*(1.9-i*.12));petal(q,18,4.6,'#fff0b0');q.restore()}}
  q.fillStyle='#74431c';el(q,0,10,9,8);q.fillStyle='#b8783a';el(q,-3,7,3,2.4);line(q,'#3c1f0c',3.4,-17,33,0,44,17,33)},1.4);
function harold(q,x,y,turn,h=250){
  const sw=calm?0:Math.sin(t*.7)*4;line(q,'#4f6e2e',22,x,y,x-14,y-h*.5,x+sw,y-h+40);line(q,'#7a9a45',9,x-4,y,x-18,y-h*.5,x-4+sw,y-h+40);
  for(const[s,k]of[[-1,.32],[1,.5]]){const ly=y-h*k,lx=x-8;q.fillStyle=lin(q,ly-40,ly+20,'#94b04e','#58803a');q.beginPath();q.moveTo(lx,ly);q.bezierCurveTo(lx+s*30,ly-52,lx+s*92,ly-44,lx+s*108,ly-8);q.bezierCurveTo(lx+s*70,ly+16,lx+s*24,ly+16,lx,ly);q.fill();line(q,'#c9dc8a80',2,lx,ly,lx+s*46,ly-26,lx+s*98,ly-10)}
  q.save();q.translate(x+sw,y-h);q.rotate(sw*.006+(turn<0?.05:0));q.scale(Math.max(.03,Math.abs(turn)),1);const c=haroldSpr(turn>0?1:0);q.drawImage(c,-170,-170,340,340);q.restore();
}

/* ---------- underground ---------- */
/* the 8:15. x,y is the left end of its back */
function worm(q,m){
  const n=Math.round(m.w/19),mv=m.go?1:.25;
  for(let i=0;i<=n;i++){const k=i/n,x=m.x+k*m.w,y=m.y+22+Math.sin(t*7*mv+i*.75)*2.6,sd=k>.62&&k<.76;q.fillStyle=sd?'#f0b0a0':i%2?'#c97a78':'#d98c86';el(q,x,y,14,21);q.fillStyle='#ffffff26';el(q,x-2,y-11,8,5)}
  for(let i=0;i<4;i++){const x=m.x+m.w*(.12+i*.125),y=m.y+20+Math.sin(t*7*mv+i*2)*2;q.fillStyle='#5a2e34';rrect(q,x-11,y-9,22,17,5);q.fill();q.fillStyle='#ffe39a';rrect(q,x-9,y-7,18,13,4);q.fill();q.fillStyle='#3a2430';if(i==1){el(q,x,y+4,5,5);line(q,'#3a2430',1.4,x-2,y,x-4,y-5);line(q,'#3a2430',1.4,x+2,y,x+4,y-5)}if(i==3){el(q,x-3,y+3,4,5);q.fillStyle='#e8e2d0';q.fillRect(x+1,y-2,6,7)}}
  const hx=m.x+m.w+13,hy=m.y+20+Math.sin(t*7*mv+n*.75)*2;q.fillStyle=rad(q,hx-4,hy-6,24,'#f0b0a8','#d98c86','#b56a6a');el(q,hx,hy,20,20);eyeball(q,hx+6,hy-6,5.4,1.6,0);eyeball(q,hx+15,hy-5,4.6,1.4,0);line(q,'#7a3a42',2.4,hx+6,hy+7,hx+12,hy+11,hx+17,hy+6);
  q.fillStyle='#2d3f6b';q.beginPath();q.moveTo(hx-13,hy-14);q.quadraticCurveTo(hx-6,hy-33,hx+12,hy-24);q.lineTo(hx+15,hy-14);q.fill();q.fillStyle='#1b2746';rrect(q,hx-10,hy-16,34,5,2);q.fill();q.fillStyle=GOLD;el(q,hx+3,hy-21,3,3);
}
/* Maybe. grow: 0 a seed, 1 a dandelion */
function maybe(q,m){
  const hop=m.hop||0,g=m.grow||0;q.save();q.translate(m.x,m.y-hop);
  if(m.dream&&m.as!=null){/* whatever she is at the moment */const k=outBack(cl((t-m.newAt)*3.4,0,1)),s=Math.sin(t*2)*4;line(q,'#fff',11,0,-40,s*.3,-66,s,-44-52*k);line(q,'#4fae8a',5.5,0,-40,s*.3,-66,s,-44-52*k);q.save();q.translate(s,-52-52*k);q.scale(1.75*k,1.75*k);q.rotate(s*.03);q.drawImage(bloomSpr(WILD[m.as]),-42,-42,84,84);q.restore()}
  if(m.sleep){for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;q.globalAlpha=Math.sin(u*Math.PI);if(flipped()){q.save();q.scale(-1,1)}lettering(q,'z',14+u*24+Math.sin(u*6)*5,-46-u*58,12+u*14,'#fff');if(flipped())q.restore()}q.globalAlpha=1}
  q.scale(m.f||1,1);
  if(g<1){
    if(!m.noglow)stamp(q,glow('#ffe9a0',60),0,-16);
    line(q,'#8a6a44',4,0,-4,0,-1);q.fillStyle='#6b4e30';el(q,2,0,7,3);
    q.rotate(Math.sin(t*3)*.05);q.fillStyle=rad(q,-4,-24,30,'#e9c890','#b98a50','#7a5428');q.beginPath();q.moveTo(0,-44);q.bezierCurveTo(9,-34,17,-22,13,-11);q.bezierCurveTo(9,0,-9,0,-13,-11);q.bezierCurveTo(-17,-22,-9,-34,0,-44);q.fill();
    q.strokeStyle='#5a3c1c60';q.lineWidth=2;for(const k of[-7,0,7]){q.beginPath();q.moveTo(k*.2,-40);q.quadraticCurveTo(k*1.5,-22,k*.7,-4);q.stroke()}
    const lx=m.lx||1.2;if(m.sleep){line(q,'#4a3018',2,-9,-19,-4,-15,1,-19);line(q,'#4a3018',2,3,-19,8,-15,13,-19)}else{eyeball(q,-4,-19,5,lx,m.ly||0);eyeball(q,8,-19,5,lx,m.ly||0)}if(m.scared)line(q,'#4a3018',1.8,-1,-9,2,-12,5,-9);else line(q,'#4a3018',1.8,-2,-10,2,-7,6,-10);
    line(q,'#7fae5a',2.6,0,-44,-3,-50,-8,-52);
  }
  q.restore();
}

/* ---------- the studio ---------- */
function temp(q,m){
  const h=m.hop||0,b=calm?0:Math.sin(t*3+1);q.save();q.translate(m.x,m.y-h);if(m.tree){/* he gets there in the end */
      q.fillStyle='#3f7d3a';for(const[x,y,r]of[[-20,-58,20],[20,-58,20],[0,-76,24],[0,-52,24]])el(q,x,y,r,r*.9);q.fillStyle='#5aa04a';for(const[x,y,r]of[[-16,-64,14],[14,-66,14],[-2,-82,16]])el(q,x,y,r,r*.8)}
  line(q,'#4a4f58',3,-14,-2,-16-(m.f||1)*b*2,0);line(q,'#4a4f58',3,14,-2,16-(m.f||1)*b*2,0);
  const c=spr('temp',44,44,p=>{p.fillStyle='#9aa1ab';rrect(p,0,0,44,44,4);p.fill();p.save();p.clip();for(let y=0;y<2;y++)for(let x=0;x<6;x++){p.fillStyle=(x+y)%2?'#1b1b1f':'#e14fc4';p.fillRect(x*7.4,30+y*7.4,7.4,7.4)}p.restore();p.strokeStyle='#ffffff50';p.lineWidth=1;for(const k of[11,22,33]){p.beginPath();p.moveTo(k,0);p.lineTo(k,30);p.stroke()}p.fillStyle='#f2ead2';p.fillRect(7,20,30,10);p.fillStyle='#2a2a2e';p.font='800 9.5px '+TYPE;p.textAlign='center';p.fillText('TEMP',22,28)},3);
  q.save();q.rotate(b*.02);q.drawImage(c,-22,-46,44,44);const lx=m.lx||1;eyeball(q,-8,-36,5,lx,0);eyeball(q,9,-36,5,lx,0);
  if(m.talk){q.fillStyle='#2a2a2e';el(q,1,-28,4,2+Math.abs(Math.sin(t*14))*2.4)}q.restore();q.restore();
}
function sandbag(q,f){
  q.save();q.translate(f.x,f.y);if(!f.down)line(q,'#a08a64',2.4,0,-1200,0,-26);else line(q,'#a08a64',2.4,0,-26,8,-40,2,-52);q.rotate(f.down?0:Math.sin(t*(f.shake?30:1.4))*(f.shake?.09:.03));
  q.fillStyle=lin(q,-24,20,'#c9ad7c','#9a7d50','#6e5634');q.beginPath();q.moveTo(-7,-26);q.quadraticCurveTo(-24,-14,-23,6);q.quadraticCurveTo(-20,22,0,21);q.quadraticCurveTo(20,22,23,6);q.quadraticCurveTo(24,-14,7,-26);q.fill();q.fillStyle='#8a5a30';rrect(q,-9,-29,18,6,2);q.fill();q.fillStyle='#3a2c1a';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText('25 KG',0,8);q.restore();
}
/* the Weed: a cardboard boss on strings */
const weedHead=()=>spr('weedhead',360,330,q=>{q.translate(180,170);
  const card=(c,e,...p)=>{q.save();q.translate(3,5);q.fillStyle='#a8834f';poly(q,...p);q.fill();q.restore();q.fillStyle=c;poly(q,...p);q.fill();q.strokeStyle=e;q.lineWidth=3;q.stroke()};
  for(let i=0;i<15;i++){const a=-Math.PI*1.12+i/14*Math.PI*1.24;q.save();q.rotate(a+Math.PI/2);card(i%2?'#4f9a48':'#6cb552','#2f6a32',-20,-70,-34,-104,-17,-108,-24,-134,-4,-126,0,-158,8,-126,24,-136,18,-108,34,-104,20,-70);q.restore()}
  card('#8fcf6a','#3f7d3a',-92,-52,-70,-88,0,-100,70,-88,92,-52,98,20,66,78,0,96,-66,78,-98,20);
  q.fillStyle='#ffffff30';poly(q,-80,-52,-62,-78,0,-90,8,-60,-60,-40);q.fill();
  for(const s of[-1,1]){q.fillStyle='#fffdf0';q.strokeStyle='#2f3a2a';q.lineWidth=4;q.beginPath();q.arc(s*40,-26,27,0,TAU);q.fill();q.stroke();q.save();q.translate(s*40,-58);q.rotate(s*.38);q.fillStyle='#2f3a2a';q.fillRect(-32,-6,64,13);q.restore()}
  q.fillStyle='#3a1420';poly(q,-62,40,62,40,48,76,-48,76);q.fill();q.fillStyle='#fffdf0';for(let i=0;i<6;i++){poly(q,-60+i*20,40,-40+i*20,40,-50+i*20,56);q.fill()}for(let i=0;i<5;i++){poly(q,-46+i*18.5,76,-28+i*18.5,76,-37+i*18.5,62);q.fill()}
  q.fillStyle='#f2ead2';q.save();q.translate(70,58);q.rotate(-.3);q.fillRect(-26,-8,52,16);q.fillStyle='#2a2a2e';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText('BOSS v2',0,4);q.restore();
  q.save();q.translate(-84,-6);q.rotate(.9);q.fillStyle='#d8cfa8c0';q.fillRect(-20,-6,40,12);q.restore()},1.5);
const weedHand=()=>spr('weedhand',190,130,q=>{q.translate(95,66);const p=[-84,20,-70,-14,-88,-30,-52,-30,-46,-54,-22,-36,0,-60,20,-36,46,-54,52,-28,88,-28,70,-12,84,22,40,44,-40,44];q.save();q.translate(4,8);q.fillStyle='#a8834f';poly(q,...p);q.fill();q.restore();q.fillStyle='#6cb552';poly(q,...p);q.fill();q.strokeStyle='#2f6a32';q.lineWidth=4;q.stroke();line(q,'#3f7d3a',4,0,40,0,-44);line(q,'#3f7d3a',3,0,20,-54,-14);line(q,'#3f7d3a',3,0,20,54,-14);q.fillStyle='#ffffff28';poly(q,-60,-18,-40,-24,-20,20,-50,24);q.fill()},1.5);

/* ---------- the unfinished page ---------- */
/* hand-drawn lines that wobble a little, twice a second or so */
const boil=()=>Math.floor(t*6)%3;
function duck(q,m){
  const k=boil(),j=n=>(rnd(n+k*17)-.5)*2.4;q.save();q.translate(m.x+m.w/2,m.y+3);const u=m.drawn??1;q.lineCap=q.lineJoin='round';
  q.beginPath();q.moveTo(-m.w/2,2+j(1));q.bezierCurveTo(-m.w*.3,-3+j(2),m.w*.1,-3,m.w*.2,0);q.bezierCurveTo(m.w*.26,-34+j(3),m.w*.5,-40+j(4),m.w*.52,-20);q.lineTo(m.w*.68,-14+j(5));q.lineTo(m.w*.52,-8+j(6));q.bezierCurveTo(m.w*.5,4,m.w*.44,8,m.w*.42,16);q.bezierCurveTo(m.w*.34,42+j(7),-m.w*.36,44+j(8),-m.w*.48,14);q.lineTo(-m.w*.62,-14+j(9));q.closePath();
  if(u>=1){q.fillStyle=m.tint?'#ffe27a':'#fffef8';q.fill()}q.strokeStyle='#3f454d';q.lineWidth=2.8;if(u<1){q.setLineDash([700]);q.lineDashOffset=700*(1-u)}q.stroke();q.setLineDash([]);
  if(u>=1){line(q,'#3f454d',2.2,-m.w*.2,12+j(1),0,30,m.w*.2,12+j(2));line(q,'#3f454d',2.2,m.w*.52,-14,m.w*.66,-13+j(3));q.fillStyle='#22262c';el(q,m.w*.42,-22+j(4)*.4,3,3.6);q.fillStyle=m.tint?'#ff9a2e':'#ffffff00';poly(q,m.w*.52,-19,m.w*.68,-14,m.w*.52,-8);q.fill()}
  q.restore();
}
/* the pencil: its point is at x,y */
const pencilSpr=()=>spr('pencil',90,330,q=>{q.translate(45,328);q.fillStyle='#2b2f36';poly(q,0,0,-5,-16,5,-16);q.fill();q.fillStyle='#eecb98';poly(q,-5,-16,5,-16,17,-54,9,-49,0,-55,-9,-49,-17,-54);q.fill();for(const[x,w,c]of[[-17,10,'#e8a71c'],[-7,14,'#ffc93a'],[7,10,'#f2b526']]){q.fillStyle=c;q.fillRect(x,-268,w,216)}q.fillStyle='#b9bfc8';q.fillRect(-18,-286,36,20);q.fillStyle='#8f97a2';q.fillRect(-18,-280,36,3);q.fillRect(-18,-273,36,3);q.fillStyle='#ff9fb0';rrect(q,-17,-316,34,32,8);q.fill();q.fillStyle='#ffffff60';q.fillRect(-12,-262,3,200);q.fillStyle='#8a5a10';q.save();q.translate(5,-150);q.rotate(-Math.PI/2);q.font='800 13px '+TYPE;q.textAlign='center';q.fillText('DIRECTOR HB',0,0);q.restore()});
const pencil=(q,x,y,a=.5)=>{q.save();q.translate(x,y);q.rotate(a);q.drawImage(pencilSpr(),-45,-328,90,330);q.restore()};
const eraserSpr=()=>spr('eraser',230,330,q=>{q.translate(6,6);q.fillStyle='#00000018';rrect(q,8,8,210,312,30);q.fill();q.fillStyle=lin(q,0,310,'#ffb3c0','#f58aa0','#d96a84');rrect(q,0,0,210,312,30);q.fill();q.fillStyle='#3c6fd0';q.fillRect(0,60,210,120);q.fillStyle='#fff';q.fillRect(0,60,210,8);q.fillRect(0,172,210,8);q.font='46px '+BIG;q.textAlign='center';q.fillText('OOPS',105,138);q.fillStyle='#ffffff50';rrect(q,14,12,24,286,12);q.fill();q.fillStyle='#5a4a52';for(let i=0;i<26;i++)el(q,206-rnd(i)*26,20+rnd(i*3)*270,2+rnd(i*7)*6,2+rnd(i*5)*4,rnd(i)*3)},1);

/* ---------- the Director. A cactus in a beret. Origin is under his pot. ---------- */
function director(q,o={}){
  const s=o.s||1,sk=o.sketch,ink='#4a5058',g1=sk?'#fbfaf4':'#7fbf73',g2=sk?'#fbfaf4':'#4f9455',bl=o.bloom||0;
  q.save();q.scale((o.f||1)*s,s);q.translate(0,o.duck?14*o.duck:0);if(bl>0)stamp(q,glow('#fff6e0',70),0,-70);
  const edge=()=>{if(sk){q.strokeStyle=ink;q.lineWidth=2;q.stroke()}};
  /* pot */
  q.fillStyle=sk?'#fbfaf4':lin(q,-20,0,'#d9804f','#a8532e');poly(q,-14,-19,14,-19,11,0,-11,0);q.fill();edge();q.fillStyle=sk?'#fbfaf4':'#e8925e';rrect(q,-16.5,-23,33,6,2);q.fill();edge();
  /* arms */
  for(const[d,y,w]of[[-1,-40,o.wave?-.9:0],[1,-34,0]]){q.save();q.translate(d*11,y);q.rotate(d*w+(o.wave&&d<0?Math.sin(t*10)*.3:0));q.strokeStyle=sk?ink:g2;q.lineWidth=sk?12:10;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(0,3);q.lineTo(d*10,3);q.lineTo(d*10,-10);q.stroke();if(sk){q.strokeStyle='#fbfaf4';q.lineWidth=8;q.stroke()}q.restore()}
  /* body */
  q.fillStyle=sk?g1:(()=>{const e=q.createLinearGradient(-14,0,14,0);e.addColorStop(0,g2);e.addColorStop(.4,g1);e.addColorStop(1,'#3d7a49');return e})();q.beginPath();q.moveTo(-14,-22);q.lineTo(-14,-52);q.bezierCurveTo(-14,-74,14,-74,14,-52);q.lineTo(14,-22);q.closePath();q.fill();edge();
  q.strokeStyle=sk?'#8a9098':'#2f6a4060';q.lineWidth=1.5;for(const x of[-7,0,7]){q.beginPath();q.moveTo(x,-23);q.quadraticCurveTo(x*1.1,-48,x*.7,-66);q.stroke()}
  q.strokeStyle=sk?'#8a9098':'#f3f7d8';q.lineWidth=1;for(let i=0;i<16;i++){const x=-10+(i%4)*6.8,y=-28-Math.floor(i/4)*10;if(Math.abs(y+46)<15)continue;q.beginPath();q.moveTo(x-2,y-2);q.lineTo(x+2,y+2);q.moveTo(x+2,y-2);q.lineTo(x-2,y+2);q.stroke()}
  if(!o.behind){
    if(o.noface){line(q,ink,1.6,-6,-48,-3,-48);line(q,ink,1.6,4,-48,7,-48)}
    else{const lx=o.lx||0,ly=o.ly||0;q.strokeStyle='#1d2126';q.lineWidth=1.6;for(const x of[-5.5,5.5]){q.fillStyle='#ffffff';q.beginPath();q.arc(x,-49,5,0,TAU);q.fill();q.stroke();q.fillStyle='#1d2126';if(o.shut)line(q,'#1d2126',1.5,x-3,-49,x+3,-49);else el(q,x+lx*1.8,-49+ly*1.6,1.9,2.2)}line(q,'#1d2126',1.4,-1,-49,1,-49);
      if(o.talk){q.fillStyle='#3a1a20';el(q,0,-39,3.6,1.4+Math.abs(Math.sin(t*15))*2.4)}else if(o.wow){q.fillStyle='#3a1a20';el(q,0,-38,2.4,3)}else line(q,'#2a4a30',1.7,-4,-39.5,0,-37.5+(o.happy?1.5:0),4,-39.5)}
  }
  /* scarf and beret. When he blooms, the beret has to go. */
  if(!sk){q.fillStyle='#e2475a';rrect(q,-15,-35,30,6,3);q.fill();q.beginPath();q.moveTo(8,-31);q.lineTo(16,-16+Math.sin(t*2)*1.5);q.lineTo(9,-14);q.lineTo(4,-30);q.fill()}
  q.save();if(bl>0){q.translate(bl*30,bl*bl*60);q.rotate(bl*2.4);q.globalAlpha=cl(2-bl*2,0,1)}
  q.fillStyle=sk?'#fbfaf4':'#22252b';q.beginPath();q.ellipse(-3,-67,17,7,-.12,0,TAU);q.fill();edge();if(!sk){q.fillStyle='#3a3f49';el(q,-7,-69,8,2.6,-.15)}line(q,sk?ink:'#22252b',2.4,-4,-73,-2,-77);q.restore();
  if(bl>0){const k=outBack(bl);q.save();q.translate(0,-74);q.scale(k*.62,k*.62);q.rotate(Math.sin(t)*.05);q.drawImage(bloomSpr('queen'),-42,-42,84,84);q.restore()}
  if(o.mega){q.save();q.translate(20,-46);q.rotate(-.2);q.fillStyle='#f2f2ee';poly(q,0,-3,17,-9,17,9,0,3);q.fill();q.fillStyle='#e2475a';q.fillRect(15,-9.5,3,19);q.restore()}
  if(o.brolly){line(q,'#6b5540',2.2,13,-40,13,-92);q.fillStyle='#4c9a55';q.beginPath();q.moveTo(-26,-84);q.bezierCurveTo(-18,-110,44,-110,52,-84);q.quadraticCurveTo(13,-94,-26,-84);q.fill();line(q,'#8fd07a',1.6,13,-103,13,-90)}
  if(o.phones){q.strokeStyle='#e8e8ec';q.lineWidth=3;q.beginPath();q.arc(0,-54,16,Math.PI,0);q.stroke();q.fillStyle='#e8e8ec';rrect(q,-19,-56,7,13,3);q.fill();rrect(q,12,-56,7,13,3);q.fill()}
  q.restore();
}
/* his folding chair */
const chair=(q,s=1)=>{q.save();q.scale(s,s);line(q,'#6b4a2a',3.4,-20,0,18,-26);line(q,'#6b4a2a',3.4,20,0,-18,-26);line(q,'#6b4a2a',3.4,-19,-24,-19,-62);line(q,'#6b4a2a',3.4,19,-24,19,-62);q.fillStyle='#22252b';q.fillRect(-20,-28,40,5);q.fillRect(-20,-62,40,17);q.fillStyle='#f2f2ee';q.font='800 7px '+TYPE;q.textAlign='center';q.fillText('DIRECTOR',0,-51);q.restore()};

/* ---------- background extras ---------- */
function sheep(q,x,y,s,look){q.save();q.translate(x,y);q.scale(s,s);for(const k of[-12,-5,7,13])line(q,'#3a3438',3,k,-8,k,0);q.fillStyle='#f6f3ea';for(const[a,b,r]of[[-12,-16,10],[0,-20,12],[11,-16,10],[0,-12,13],[-6,-9,9],[8,-9,9]])el(q,a,b,r,r*.9);q.fillStyle='#3a3438';const hx=look?17:20,hy=look?-26:-12;el(q,hx,hy,6.5,8,look?0:.5);el(q,hx-6,hy-5,4,2.4,-.5);el(q,hx+6,hy-5,4,2.4,.5);if(look){q.fillStyle='#fff';el(q,hx-2.4,hy-1,1.8,2);el(q,hx+2.6,hy-1,1.8,2);q.fillStyle='#111';el(q,hx-2.4,hy-.6,.9,1);el(q,hx+2.6,hy-.6,.9,1)}q.fillStyle='#f6f3ea';el(q,hx,hy-7,5,3.6);q.restore()}
