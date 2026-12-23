'use strict';
/* Flower Guy: the hero, the flowers and the ground. Everything is drawn with code. */

/* shapes traced from the original picture, in the picture's own coordinates */
const BADGE='M45 575C42 510 54 440 64 400C76 358 150 335 378 335C610 335 690 372 704 420C716 465 712 540 706 590C692 720 655 880 618 948C600 984 520 1010 395 1010C320 1010 262 1004 245 998C215 985 120 822 68 730C52 690 47 640 45 575Z';
const HEADP='M226 407Q360 407 478 418C502 426 512 452 510 474C508 486 499 490 499 502L499 526C522 532 534 552 531 572C527 594 506 603 480 603Q320 595 181 567Z';
const badge=new Path2D(BADGE),headP=new Path2D(HEADP);
const tuft=new Path2D('M226 407L236 411L287 463L241 500L232 540L190 540Z');
const heartP=new Path2D('M0 15C-22 0 -18 -15 -8 -15C-3 -15 0 -11 0 -8C0 -11 3 -15 8 -15C18 -15 22 0 0 15Z');

function heart(q,x,y,s,c){
  const k=spr('heart'+c,52,48,p=>{p.translate(26,24);p.lineWidth=6;p.lineJoin='round';p.strokeStyle='#fff';p.stroke(heartP);p.fillStyle=c;p.fill(heartP);p.fillStyle='#0000001c';p.beginPath();p.moveTo(0,15);p.bezierCurveTo(-22,0,-18,-15,-16,-10);p.bezierCurveTo(-12,4,2,8,14,-2);p.bezierCurveTo(10,8,0,15,0,15);p.fill();p.fillStyle='#ffffffc0';p.beginPath();p.ellipse(-8,-8,3,4.6,.6,0,TAU);p.fill()},3);
  stamp(q,k,x,y,s);
}

/* ================= colours for each scene ================= */
const LOOK=[
 {dirt:'#7d5236',dirt2:'#94653f',stone:'#b3a795',g:['#8fd05a','#5fa83c','#74bd49'],stem:'#4f9140',leaf:'#62ab4a'},
 {dirt:'#4d4438',dirt2:'#61564a',stone:'#8b9894',g:['#6fb36c','#3f8256','#579a60'],stem:'#3f7d4c',leaf:'#4f9a5c'},
 {dirt:'#8c5a3e',dirt2:'#a8714b',stone:'#d2a273',g:['#dcb552','#a57f36','#c39a45'],stem:'#7a8338',leaf:'#94a046'},
 {dirt:'#3b2b30',dirt2:'#4c383d',stone:'#6d5d6b',g:['#4f8f84','#2f6260','#3f7a74'],stem:'#4c7d6e',leaf:'#5a9382'},
 {dirt:'#b98f62',dirt2:'#a47a4f',stone:'#d8b98c',g:['#86c35a','#5b9c40','#72b04c'],stem:'#5a9a4a',leaf:'#6cab58'},
 {dirt:'#8a6248',dirt2:'#a0765a',stone:'#c0b0a0',g:['#9ccf6a','#6aa84a','#82bd58'],stem:'#5a9a50',leaf:'#6fb060'},
 {dirt:'#2b2d47',dirt2:'#3a3c5c',stone:'#6d7296',g:['#4f9a86','#2f6c68','#3e8579'],stem:'#3f8470',leaf:'#4f9a84'}
];

/* ================= flowers: each paints one open bloom, centred on 0,0 ================= */
const petal=(q,l,w,c,tip=0)=>{q.fillStyle=c;q.beginPath();q.moveTo(0,0);q.bezierCurveTo(-w,-l*.3,-w,-l*.95,-tip,-l);q.quadraticCurveTo(0,-l*(tip?.9:1.04),tip,-l);q.bezierCurveTo(w,-l*.95,w,-l*.3,0,0);q.fill();q.strokeStyle='#00000018';q.lineWidth=.6;q.stroke()};
const FL={
 daisy:{h:46,d(q){ring(q,16,.1,()=>petal(q,17,3.6,lin(q,-17,0,'#fff','#dfe3ee')));q.fillStyle=rad(q,-1,-1,6,'#ffe667','#f2b01e','#c98310');el(q,0,0,5.6,5.6);q.fillStyle='#a8690a70';for(let i=0;i<14;i++)el(q,Math.cos(i*2.4)*Math.sqrt(i)*1.3,Math.sin(i*2.4)*Math.sqrt(i)*1.3,.6,.6)}},
 poppy:{h:58,d(q){ring(q,4,.4,()=>petal(q,21,17,rad(q,0,0,22,'#5c0a10','#d8261f','#ff5a3c'),7));q.fillStyle='#231a22';ring(q,18,0,()=>{q.fillRect(-.4,-9,.8,7);el(q,0,-9,1.1,1.1)});q.fillStyle='#7f9a58';el(q,0,0,3.6,3.6)}},
 tulip:{h:54,up:1,d(q){q.fillStyle=lin(q,-20,14,'#ffb0c6','#ec4d84','#b52a63');for(const s of[-1,1]){q.beginPath();q.moveTo(0,14);q.bezierCurveTo(s*18,12,s*16,-8,s*11,-19);q.bezierCurveTo(s*2,-10,0,0,0,14);q.fill()}q.fillStyle=lin(q,-20,14,'#ffd0dc','#f56b9a','#c5336f');q.beginPath();q.moveTo(0,15);q.bezierCurveTo(-13,8,-9,-10,0,-20);q.bezierCurveTo(9,-10,13,8,0,15);q.fill();line(q,'#a0205540',.8,0,12,0,-13)}},
 cornflower:{h:50,d(q){ring(q,11,0,()=>{q.fillStyle=lin(q,-18,0,'#7fa4ff','#3b58d6','#2a2f92');poly(q,0,0,-5,-14,-3,-13,-2.4,-18,0,-14,2.4,-18,3,-13,5,-14);q.fill()});ring(q,9,.2,()=>{q.fillStyle='#5a2f9c';q.fillRect(-.7,-7,1.4,7)});q.fillStyle='#3b1d6e';el(q,0,0,3,3)}},
 buttercup:{h:34,d(q){ring(q,5,0,()=>petal(q,12,9,rad(q,0,0,13,'#e09b00','#ffd21f','#fff07a'),2));q.fillStyle='#c98a00';ring(q,10,0,()=>el(q,0,-4,.9,.9));el(q,0,0,2,2)}},
 iris:{h:72,up:1,d(q){for(const a of[-.42,.42,0]){q.save();q.rotate(a);petal(q,23,6.5,lin(q,-23,0,'#fff3a0','#f3c02a'));q.restore()}
   for(const s of[-1,1]){q.save();q.scale(s,1);q.fillStyle=lin(q,-6,22,'#ffe45c','#eeb21a');q.beginPath();q.moveTo(0,1);q.bezierCurveTo(9,-8,25,-3,23,13);q.bezierCurveTo(17,25,8,15,0,6);q.fill();q.strokeStyle='#8a4f12a0';q.lineWidth=.8;for(let i=0;i<4;i++){q.beginPath();q.moveTo(4,1+i*1.5);q.quadraticCurveTo(11,-1+i*2.6,16,2+i*3.4);q.stroke()}q.restore()}
   q.fillStyle=lin(q,2,28,'#ffe45c','#eeb21a');q.beginPath();q.moveTo(-4,2);q.bezierCurveTo(-13,14,-8,28,0,28);q.bezierCurveTo(8,28,13,14,4,2);q.fill();q.strokeStyle='#8a4f12a0';for(let i=-2;i<3;i++){q.beginPath();q.moveTo(i*.9,5);q.quadraticCurveTo(i*2.4,11,i*2.6,17);q.stroke()}}},
 kingcup:{h:32,d(q){ring(q,6,0,()=>petal(q,15,9.5,rad(q,0,0,16,'#e08a00','#ffc414','#ffe24a'),1.5));q.fillStyle='#e6a400';ring(q,16,0,()=>{q.fillRect(-.35,-7,.7,6);el(q,0,-7,1.2,1.2)});q.fillStyle='#8aa02a';el(q,0,0,3,3)}},
 forgetmenot:{h:34,d(q){for(const[x,y,k,b]of[[-9,3,.9,0],[8,4,.95,0],[0,-7,1,0],[-2,7,.8,0],[12,-6,.6,1],[-12,-7,.55,1]]){q.save();q.translate(x,y);q.scale(k,k);if(b){q.fillStyle='#f3a6c8';el(q,0,0,3.6,4.4,.4)}else{ring(q,5,x,()=>petal(q,8,5.4,lin(q,-8,0,'#a9c9ff','#5d8be8'),2));q.fillStyle='#fff';el(q,0,0,2.7,2.7);q.fillStyle='#f6c21e';el(q,0,0,1.8,1.8)}q.restore()}}},
 waterlily:{h:7,flat:1,d(q){q.save();q.scale(1,.72);for(const[n,l,w,o,a]of[[9,25,6.5,0,'#f3a9c4'],[8,20,6,.2,'#f9c9da'],[7,14,5,.4,'#fff0f5']])ring(q,n,o,()=>petal(q,l,w,lin(q,-l,0,'#fff',a)));q.restore();q.fillStyle='#ffc52e';ring(q,10,0,()=>el(q,0,-3.4,1,2.6));el(q,0,0,3,2.4)}},
 sunflower:{h:92,turn:1,d(q){ring(q,18,0,()=>petal(q,30,5.5,lin(q,-30,0,'#ffdf4a','#f29a12')));ring(q,18,.17,()=>petal(q,26,5,lin(q,-26,0,'#fff07a','#f5ab1c')));q.fillStyle=rad(q,-2,-3,13,'#8a5426','#4d2a12','#2c160a');el(q,0,0,12.5,12.5);for(let i=0;i<60;i++){q.fillStyle=i>36?'#b97a2e':'#1d0e06';el(q,Math.cos(i*2.4)*Math.sqrt(i)*1.5,Math.sin(i*2.4)*Math.sqrt(i)*1.5,.75,.75)}}},
 cosmos:{h:62,d(q){ring(q,8,0,()=>petal(q,21,9,lin(q,-21,0,'#ffc6e4','#e868ae','#a72d78'),4));q.fillStyle='#f6b51e';ring(q,9,0,()=>el(q,0,-3.4,1.4,1.4));q.fillStyle='#b87a08';el(q,0,0,2.6,2.6)}},
 lavender:{h:42,up:1,d(q){for(let i=0;i<9;i++){const y=22-i*5.4,w=7-i*.55;for(const s of[-1,1,0]){q.fillStyle=['#8a63c9','#a981e6','#c8a8f5'][(i+s+3)%3];el(q,s*w*.62,y+Math.abs(s),w*.46,3.3,s*.6)}}}},
 foxglove:{h:46,up:1,d(q){for(let i=0;i<7;i++){const y=26-i*8,s=i%2?1:-1,k=1-i*.09;q.save();q.translate(s*3,y);q.rotate(-s*.95);q.scale(k,k);q.fillStyle=lin(q,0,15,'#f5a0cf','#c9468f');q.beginPath();q.moveTo(-2.5,0);q.bezierCurveTo(-5,6,-5,10,-7,14);q.quadraticCurveTo(0,18,7,14);q.bezierCurveTo(5,10,5,6,2.5,0);q.fill();q.fillStyle='#ffe3f0';el(q,0,14,5,2);q.fillStyle='#8e2560';el(q,-1.6,14,.8,.7);el(q,1.8,14.3,.8,.7);q.restore()}}},
 bulb:{h:15,glow:'#ffcf6b',lamp:1,d(q){q.fillStyle=rad(q,-3,-2,17,'#fff6c8','#ffd36b','#d98a2a');q.beginPath();q.moveTo(0,-17);q.bezierCurveTo(4,-9,14,-6,13,4);q.bezierCurveTo(12,13,5,15,0,15);q.bezierCurveTo(-5,15,-12,13,-13,4);q.bezierCurveTo(-14,-6,-4,-9,0,-17);q.fill();q.strokeStyle='#b4651a80';q.lineWidth=.9;for(const k of[-.6,0,.6]){q.beginPath();q.moveTo(0,-15);q.bezierCurveTo(k*8,-6,k*18,2,k*8,14);q.stroke()}q.strokeStyle='#fffbe6';q.lineWidth=1.4;q.beginPath();q.moveTo(-4,8);q.lineTo(-3,1);q.lineTo(-1,4);q.lineTo(1,1);q.lineTo(3,4);q.lineTo(4,8);q.stroke();for(const s of[-1,1]){q.fillStyle='#8fd07a';q.beginPath();q.moveTo(0,-15);q.quadraticCurveTo(s*3,-24,s*8,-27);q.quadraticCurveTo(s*6,-19,0,-15);q.fill()}}},
 dandelion:{h:40,d(q){for(const[n,l,o]of[[26,17,0],[22,14,.1],[18,10,.2],[12,6,.3]])ring(q,n,o,()=>{q.fillStyle=lin(q,-l,0,'#ffe84a','#f5a914');q.beginPath();q.moveTo(-1.6,0);q.lineTo(-1.9,-l);q.lineTo(-.6,-l+1.4);q.lineTo(.6,-l);q.lineTo(1.9,-l+1);q.lineTo(1.6,0);q.fill()})}},
 paperrose:{h:46,d(q){q.fillStyle='#e8607a';for(let i=7;i>0;i--){const r=3+i*2.5;q.fillStyle=i%2?'#f07f94':'#d94a66';q.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU+i*.5;q.lineTo(Math.cos(a)*r*(k%2?1:.88),Math.sin(a)*r*(k%2?1:.88))}q.closePath();q.fill();q.strokeStyle='#ffffff90';q.lineWidth=.9;q.stroke()}q.strokeStyle='#8e1f3a';q.lineWidth=1.2;q.beginPath();for(let i=0;i<22;i++){const a=i*.5,r=i*.42;q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}q.stroke()}},
 snowdrop:{h:30,up:1,d(q){line(q,'#5f9a50',2,0,24,0,-8,9,-9);q.save();q.translate(10,-7);for(const a of[.42,-.42]){q.save();q.rotate(a+Math.PI);petal(q,17,5.4,lin(q,-17,0,'#fff','#e4ecf4'));q.restore()}q.save();q.rotate(Math.PI);petal(q,17,5.8,lin(q,-17,0,'#fff','#eef3f8'));q.restore();q.fillStyle='#5f9a50';el(q,0,0,3.4,2.8);q.strokeStyle='#6fb45c';q.lineWidth=1.3;q.beginPath();q.moveTo(-2.6,12.5);q.lineTo(0,9.6);q.lineTo(2.6,12.5);q.stroke();q.restore()}},
 crocus:{h:22,up:1,d(q){for(const[a,l,w]of[[-.5,20,6],[.5,20,6],[-.2,23,6.5],[.24,22,6.5]]){q.save();q.translate(0,12);q.rotate(a);petal(q,l,w,lin(q,-l,0,'#cdb0ff','#8d5be0','#5e33b5'));q.restore()}q.fillStyle='#ff9a1e';for(const x of[-2.4,0,2.4])el(q,x,-9+Math.abs(x),1.2,3.4)}},
 aconite:{h:18,d(q){q.fillStyle='#5fa04a';ring(q,8,.2,()=>petal(q,17,4,'#5fa04a'));ring(q,6,0,()=>petal(q,12,8,rad(q,0,0,13,'#e8a800','#ffd62a','#fff17a')));q.fillStyle='#d99a08';ring(q,12,0,()=>el(q,0,-4,1,1.3));q.fillStyle='#b9c23a';el(q,0,0,2.2,2.2)}},
 moonflower:{h:60,glow:'#cfe0ff',d(q){q.fillStyle=rad(q,0,0,24,'#fffbd6','#f4f6ff','#c4d2f7');q.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,r=20+3*Math.cos(a*5);q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}q.fill();ring(q,5,0,()=>{q.fillStyle='#ffffffc0';poly(q,-2,0,0,-21,2,0);q.fill()});q.fillStyle='#f3dc6b';el(q,0,0,3,3)}},
 bluebell:{h:44,up:1,glow:'#7f9dff',d(q){line(q,'#5f9a72',2,0,26,0,-20,17,-16);for(const[x,y,k]of[[2,2,1],[5,-9,.95],[11,-15,.85],[18,-15,.75]]){q.save();q.translate(x,y);q.rotate(-.15);q.scale(k,k);q.fillStyle=lin(q,0,15,'#5e74e6','#a3b8ff');q.beginPath();q.moveTo(-2,0);q.bezierCurveTo(-6,4,-4,10,-7.5,14);q.lineTo(-3,12.5);q.lineTo(0,15);q.lineTo(3,12.5);q.lineTo(7.5,14);q.bezierCurveTo(4,10,6,4,2,0);q.fill();q.restore()}}},
 primrose:{h:56,glow:'#fff3a0',d(q){ring(q,4,.3,()=>petal(q,18,14,rad(q,0,0,19,'#dfe88a','#fbf2a0','#fffbd2'),6));q.fillStyle='#e6d052';ring(q,8,0,()=>{q.fillRect(-.4,-8,.8,7);el(q,0,-8,1.6,.9)});line(q,'#d8e07a',1.2,-4,-4,4,4);line(q,'#d8e07a',1.2,4,-4,-4,4)}},
 nightphlox:{h:38,glow:'#e6a8ff',d(q){for(const[x,y]of[[-8,3],[8,3],[0,-8],[0,2]]){q.save();q.translate(x,y);ring(q,5,x,()=>petal(q,8.5,5.4,'#e7c0ff',1.6));q.fillStyle='#7a3fa8';el(q,0,0,1.7,1.7);q.restore()}}},
 queen:{h:50,glow:'#fff6e0',d(q){ring(q,14,.1,()=>petal(q,34,4,lin(q,-34,0,'#f6d8c0','#e9b48e')));ring(q,12,0,()=>petal(q,29,7,lin(q,-29,0,'#fff','#f3f4ea')));ring(q,9,.3,()=>petal(q,21,7,lin(q,-21,0,'#fff','#fbfbf2')));q.fillStyle='#fff8d8';el(q,0,0,8,8);q.fillStyle='#f0cc5a';ring(q,14,0,()=>{q.fillRect(-.35,-10,.7,8);el(q,0,-10,1.2,1.2)})}}
};
const KINDS=[['daisy','poppy','tulip','cornflower','buttercup','daisy'],['iris','kingcup','forgetmenot','iris','forgetmenot','kingcup'],['sunflower','cosmos','sunflower','lavender','foxglove','sunflower'],['bulb'],['paperrose'],['snowdrop','crocus','aconite','crocus','snowdrop','aconite'],['moonflower','bluebell','primrose','nightphlox','bluebell','moonflower']];
/* a white edge round anything, the way it comes off a sheet of stickers */
function sticker(q,w,h,px,col,paint,d=2){const c=document.createElement('canvas'),m=document.createElement('canvas');for(const e of[c,m]){e.width=w*d;e.height=h*d}const k=c.getContext('2d');k.scale(d,d);paint(k);const n=m.getContext('2d');n.drawImage(c,0,0);n.globalCompositeOperation='source-in';n.fillStyle=col;n.fillRect(0,0,w*d,h*d);
  for(let i=0;i<14;i++)q.drawImage(m,Math.cos(i/14*TAU)*px,Math.sin(i/14*TAU)*px,w,h);q.drawImage(c,0,0,w,h);c.width=m.width=0}
const bloomSpr=k=>spr('fl'+k,84,84,q=>sticker(q,84,84,FL[k].lamp?0:2.3,'#ffffff',p=>{p.translate(42,42);FL[k].d(p)}));
/* one growing flower: b goes from 0 (bud) to 1 (open) */
function drawFlower(q,f,th,face){
  const F=FL[f.k],s=f.s,sway=(calm?0:Math.sin(t*1.5+f.x*.013)*4)*(F.lamp||F.flat?.15:1)+f.push,h=F.h*s,x=f.x+sway,y=f.y-h,b=f.b;
  if(!F.lamp&&!F.flat){
    line(q,'#ffffffe0',3.2*s+4,f.x,f.y+3,f.x,f.y-h*.5,x,y+(F.up?18*s:0));q.strokeStyle='#ffffffe0';q.lineWidth=4;q.lineJoin='round';for(const d of[-1,1]){const ly=f.y-h*(d>0?.22:.36);q.beginPath();q.moveTo(f.x,ly);q.quadraticCurveTo(f.x+d*9*s,ly-13*s,f.x+d*20*s,ly-9*s);q.quadraticCurveTo(f.x+d*11*s,ly+1,f.x,ly);q.stroke()}
    line(q,th.stem,3.2*s,f.x,f.y+3,f.x,f.y-h*.5,x,y+(F.up?18*s:0));
    q.fillStyle=th.leaf;for(const d of[-1,1]){const ly=f.y-h*(d>0?.22:.36);q.beginPath();q.moveTo(f.x,ly);q.quadraticCurveTo(f.x+d*9*s,ly-13*s,f.x+d*20*s,ly-9*s);q.quadraticCurveTo(f.x+d*11*s,ly+1,f.x,ly);q.fill()}
  }
  if(F.glow&&b>.3){q.globalAlpha=.6*b;stamp(q,glow(F.glow,F.lamp?70:46),x,y);q.globalAlpha=1}
  if(b<.98){const k=1-b;q.save();q.translate(x,y);q.scale(k*s*1.1,k*s*1.1);if(F.lamp){q.scale(1/k,1/k);q.globalAlpha=k;q.fillStyle='#6b5148';el(q,0,3,12,11);q.fillStyle='#8a6c5c';el(q,-3,0,6,7);q.globalAlpha=1}else{q.fillStyle='#ffffffe0';el(q,0,2,8,11);q.fillStyle=th.leaf;el(q,0,2,6,9);q.fillStyle='#ffffff40';el(q,-2,-1,1.6,5)}q.restore()}
  if(b>.02){const k=s*b*(b<1?1+.35*Math.sin(b*Math.PI):1);q.save();q.translate(x,y);
    if(F.turn){const d=cl(face,-1,1);q.rotate(d*.16);q.scale(k*(1-.3*Math.abs(d)),k);q.translate(d*7,-2);const c=bloomSpr(f.k);q.drawImage(c,-42,-42,84,84);q.restore();return}
    q.rotate(sway*.03+(F.up?0:f.tilt));q.scale(k,k);q.drawImage(bloomSpr(f.k),-42,-42,84,84);q.restore()}
}

/* ================= petals to wear: one health petal, pointing up from 0,0 ================= */
const PSHAPE='M0 0C-95 -60 -88 -205 -22 -226Q0 -210 22 -226C88 -205 95 -60 0 0Z';
const petalOut=(q,p,out,lw)=>{q.strokeStyle=out;q.lineWidth=lw;q.lineJoin='round';q.stroke(p)};
const WEAR={
 rose(q,o,c){const p=new Path2D(PSHAPE);petalOut(q,p,o,20);q.fillStyle=lin(q,-226,-60,...c);q.fill(p);q.strokeStyle=c[2]+'66';q.lineWidth=5;q.beginPath();q.moveTo(0,-110);q.lineTo(0,-195);q.moveTo(-14,-110);q.quadraticCurveTo(-34,-150,-36,-185);q.moveTo(14,-110);q.quadraticCurveTo(34,-150,36,-185);q.stroke()},
 daisy(q,o,c){const p=new Path2D('M0 0C-34 -70 -34 -196 0 -226C34 -196 34 -70 0 0Z');for(const a of[-.38,.38,0]){q.save();q.rotate(a);petalOut(q,p,o,18);q.fillStyle=lin(q,-226,-40,...c);q.fill(p);line(q,c[2]+'90',4,0,-90,0,-190);q.restore()}},
 sun(q,o,c){const p=new Path2D('M0 0C-44 -60 -46 -150 0 -232C46 -150 44 -60 0 0Z');for(const a of[-.4,.4,0]){q.save();q.rotate(a);petalOut(q,p,o,20);q.fillStyle=lin(q,-232,-40,...c);q.fill(p);line(q,c[2]+'90',5,0,-80,0,-185);q.restore()}},
 corn(q,o,c){const p=new Path2D('M0 0L-62 -150L-44 -150L-58 -205L-24 -170L-16 -226L0 -178L16 -226L24 -170L58 -205L44 -150L62 -150Z');petalOut(q,p,o,20);q.fillStyle=lin(q,-226,-40,...c);q.fill(p);for(const x of[-26,0,26])line(q,c[2]+'90',5,x*.4,-80,x,-150)},
 autumn(q,o,c){const p=new Path2D('M0 -8L-26 -70L-78 -62L-62 -104L-100 -138L-58 -146L-60 -196L-26 -170L0 -232L26 -170L60 -196L58 -146L100 -138L62 -104L78 -62L26 -70Z');petalOut(q,p,o,20);q.fillStyle=lin(q,-232,-20,...c);q.fill(p);q.strokeStyle=c[2]+'90';q.lineWidth=5;q.beginPath();q.moveTo(0,-30);q.lineTo(0,-205);q.moveTo(0,-90);q.lineTo(-62,-128);q.moveTo(0,-90);q.lineTo(62,-128);q.stroke()},
 moon(q,o,c){const p=new Path2D(PSHAPE);petalOut(q,p,o,20);q.fillStyle=lin(q,-226,-30,c[1],c[2],'#1f1f4a');q.fill(p);q.fillStyle='#fff';for(const[x,y,r]of[[-22,-168,6],[20,-142,4],[4,-196,5],[-8,-120,3.5],[34,-180,3.5]])el(q,x,y,r,r)},
 paper(q,o,c){const p=new Path2D('M2 0C-92 -58 -90 -200 -24 -228Q-2 -208 24 -224C92 -204 90 -58 2 0Z');petalOut(q,p,'#3b4048',11);q.fillStyle='#fdfcf6';q.fill(p);q.save();q.clip(p);q.translate(7,8);q.fillStyle=c[1]+'a0';q.fill(p);q.restore();q.strokeStyle=c[2];q.lineWidth=4;for(let i=0;i<7;i++){q.beginPath();q.moveTo(-50+i*8,-70-i*19);q.lineTo(-18+i*10,-62-i*21);q.stroke()}},
 potato(q,o,c){const p=new Path2D('M0 -20C-60 -30 -88 -120 -60 -180C-40 -226 34 -236 60 -186C84 -130 62 -36 0 -20Z');petalOut(q,p,o,20);q.fillStyle=rad(q,-20,-150,130,...c);q.fill(p);q.fillStyle=c[2]+'a0';for(const[x,y]of[[-30,-110],[22,-160],[10,-80],[-14,-184],[42,-112]])el(q,x,y,8,5,.4)},
 gold(q,o,c){const p=new Path2D(PSHAPE);petalOut(q,p,o,20);petalOut(q,p,'#ffcf3f',9);q.fillStyle=lin(q,-226,-40,'#fffbe0',c[1],c[2],c[0]);q.fill(p);q.fillStyle='#ffffffc0';q.beginPath();q.moveTo(-44,-170);q.quadraticCurveTo(-30,-206,-8,-204);q.quadraticCurveTo(-30,-180,-34,-140);q.fill()}
};
const petalSpr=(fit,out,h='pink')=>spr('pet'+fit+out+h,260,270,q=>{q.translate(130,258);WEAR[fit](q,h=='white'&&out=='#fff'?'#c4cfe4':out,TINT[h])},1);
/* the places round his head, filled from the top, one side and then the other */
const placeOf=(i,n)=>(i%2?-1:1)*Math.ceil(i/2)/Math.max(RINGN,n)*TAU;

/* the head. o: pet (petals left), all (a full double ring), spin, lw, fit, out, look x/y, and moods */
function face(q,o){
  const out=o.out||'#fff',ps=petalSpr(o.fit||'rose',out),n=o.all?MAXP*2:o.of||MAXP;
  q.save();q.translate(355,505);
  if(o.ring){const m=o.ring.length;
    for(let i=0;i<m;i++)if(!o.ring[i]){/* an empty place, waiting */q.save();q.rotate(o.spin+placeOf(i,m));q.fillStyle=out;q.beginPath();q.moveTo(-26,-96);q.quadraticCurveTo(-22,-150,0,-184);q.quadraticCurveTo(22,-150,26,-96);q.fill();q.fillStyle='#8fc07f';q.beginPath();q.moveTo(-15,-98);q.quadraticCurveTo(-12,-144,0,-168);q.quadraticCurveTo(12,-144,15,-98);q.fill();q.restore()}
    for(let i=m-1;i>=0;i--)if(o.ring[i]){q.save();q.rotate(o.spin+placeOf(i,m));const k=o.open!=null?outBack(cl(o.open*1.6-i/m*.6,0,1)):1;q.scale(1.02*k,1.05*k);q.drawImage(petalSpr(o.fit||'rose',out,o.ring[i]),-130,-258,260,270);q.restore()}
  }else for(let i=0;i<n;i++){if(!o.all&&i>=o.pet)continue;q.save();q.rotate(o.spin+i/n*TAU+(o.open!=null?(1-o.open)*(i%2?.5:-.5):0));const k=o.open!=null?outBack(cl(o.open*1.6-i/n*.6,0,1)):1;q.scale(1.16*k,1.05*k);q.drawImage(ps,-130,-258,260,270);q.restore()}
  q.restore();
  q.lineJoin='miter';q.strokeStyle=out;q.lineWidth=o.lw*2;q.stroke(headP);
  q.fillStyle=LEM;q.fill(headP);q.fillStyle='#fff';q.fill(tuft);
  if(out!='#fff'){q.strokeStyle=out;q.lineWidth=o.lw*.7;q.stroke(tuft)}
  q.strokeStyle=q.fillStyle=INK;q.lineWidth=o.lw*.62;q.lineCap='round';
  const lx=(o.lx||0)*9,ly=(o.ly||0)*7,up=o.wow?-10:0,e=(o.eye||1)*(o.wow?1.35:1);
  const C=(...p)=>{q.beginPath();q.moveTo(p[0],p[1]);q.quadraticCurveTo(p[2],p[3],p[4],p[5]);q.stroke()};
  if(o.ouch)for(const[x,y]of[[345,495],[449,489]]){C(x-13,y-13,x,y,x+13,y+13);C(x+13,y-13,x,y,x-13,y+13)}
  else{
    const by=ly*.5+up,sd=o.sad?9:0;C(319,480+by+sd,343,452+by,370,474+by-sd);C(422,480+by-sd,445,450+by,467,473+by+sd);
    if(o.shut)[[345,497],[449,491]].forEach(([x,y])=>C(x-12,y,x,y+(o.shut>1?9:4),x+12,y));
    else{q.beginPath();q.arc(345+lx,495+ly,10*e,0,TAU);q.arc(449+lx,489+ly,8.5*e,0,TAU);q.fill();if(e>1.2){q.fillStyle='#ffffffe0';el(q,342+lx,491+ly,3*e,3*e);el(q,446+lx,485+ly,2.6*e,2.6*e);q.fillStyle=INK}}
  }
  if(o.blush){q.fillStyle='#ff8fa055';el(q,318,532,17,10);el(q,478,520,13,9);q.fillStyle=INK}
  q.beginPath();
  if(o.ouch){q.moveTo(400,572);q.quadraticCurveTo(428,545,455,566);q.stroke()}
  else if(o.bite){q.moveTo(388,548);q.lineTo(470,536);q.lineTo(474,560);q.lineTo(394,574);q.closePath();q.fillStyle='#fff';q.fill();q.stroke();for(let i=1;i<5;i++)C(388+i*16.5,548-i*2.4,390+i*16.5,560-i*2.4,391+i*16.5,574-i*2.8)}
  else if(o.wow){q.ellipse(430,562,11,15,0,0,TAU);q.fill()}
  else if(o.happy){q.moveTo(396,552);q.quadraticCurveTo(430,556,462,545);q.quadraticCurveTo(450,590,424,588);q.quadraticCurveTo(402,584,396,552);q.fill()}
  else if(o.sad){q.moveTo(406,572);q.quadraticCurveTo(430,560,452,568);q.stroke()}
  else C(403,572,432,573,451,555);
}

/* the whole of him. p is any object with a position and a pose */
function guy(q,p){
  const D=p.pose,out=p.out||'#fff',run=p.ground&&!D?cl(Math.abs(p.vx)/285,0,1):0,a=p.step,n=p.n+(D?.n||0),still=p.ground&&run<.06,sit=p.sit||0;
  q.save();q.translate(p.x,p.y);if(p.tiny!=null&&p.tiny!=1)q.scale(p.tiny,p.tiny);
  if(p.fly>0&&(p.fly>1||Math.floor(t*10)%2)){q.save();q.translate(0,-44);const u=t-(p.beat??-9);fairy(q,1.2,u<.34?Math.abs(Math.cos(u/.34*Math.PI)):.72+.28*Math.sin(t*5));q.restore()}
  q.scale(p.face*(1+p.sq*.6),1-p.sq*.6);
  if(D){q.translate(D.x||0,D.y||0);q.rotate(D.rot||0);q.scale(D.sx??1,D.sy??1)}
  const br=still&&!calm?Math.sin(t*2.1)*.9:0,bob=run*Math.abs(Math.sin(a))*3-sit*13;
  const limb=(x1,y1,cx,cy,x2,y2)=>{line(q,out,12,x1,y1,cx,cy,x2,y2);line(q,SAGE,6.5,x1,y1,cx,cy,x2,y2)};
  for(const s of[1,-1]){
    let fx=s*7+Math.sin(a+(s>0?0:Math.PI))*15*run,fy=-4-Math.max(0,Math.cos(a+(s>0?0:Math.PI)))*9*run;
    if(!p.ground){fx=s*9-2;fy=p.vy<0?-9+s*4:-2-s*3}
    if(sit){fx=lerp(fx,20+s*3,sit);fy=lerp(fy,-4,sit)}
    if(D?.legs)[fx,fy]=D.legs[s>0?0:1];
    limb(s*5,-20+sit*12,s*7+sit*8,-12+sit*4,fx,fy-4);
    q.fillStyle='#8a5a36';q.strokeStyle=out;q.lineWidth=3;q.beginPath();q.ellipse(fx+4,fy-1,9,5.5,sit*-.6,0,TAU);q.stroke();q.fill();
  }
  q.translate(0,-bob+br*.4);
  const arm=p.ground?-.1+Math.sin(a)*.6*run:-1.1;
  const arms=()=>{for(const s of[-1,1]){q.save();q.translate(s*7,-34);q.scale(s*(D?1.42:1),D?1.42:1);
    q.rotate(D?.arms?D.arms[s>0?0:1]:p.glide?-.9+Math.sin(t*20)*.12:p.wave&&s>0?-1.5+Math.sin(t*11)*.45:s*arm*.6+.5+(p.drop||0)*.35);
    q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(12,-15,31,-1);q.quadraticCurveTo(13,12,0,0);q.strokeStyle=out;q.lineWidth=5;q.stroke();q.fillStyle='#6fae5c';q.fill();line(q,'#ffffff80',1.2,3,0,24,-1);q.restore()}};if(!D)arms();
  /* stem and zig-zag shoulders, as in the picture */
  q.beginPath();q.moveTo(-9,-66-n);q.bezierCurveTo(-1,-55-n*.7,2,-44,-1,-34);q.quadraticCurveTo(-4,-22,-14,-14);q.lineTo(15,-14);q.lineTo(6,-26);q.lineTo(12,-38);q.lineTo(3,-39);q.lineTo(3,-66-n);q.closePath();
  q.lineJoin='miter';q.strokeStyle=out;q.lineWidth=6;q.stroke();q.fillStyle=SAGE;q.fill();
  const s=.2;q.translate(-1,-64-n-br);q.rotate(cl(p.vy/900,-.25,.2)*(p.glide||p.ground?0:1)+(p.ouch>0?Math.sin(t*45)*.1:0)+run*.05+(p.tilt||0)+(D?.head||0));q.scale(s,s);q.translate(-340,-590);
  face(q,{pet:p.pet,of:p.of,ring:p.ring,spin:p.spin,lw:15,eye:1.35,ouch:p.ouch>0,happy:p.happy>0||p.glide,fit:p.fit,out,lx:p.lx,ly:p.ly,wow:p.wow,sad:p.sad,bite:p.bite,blush:p.blush,all:p.all,shut:p.shut||(t%3.4<.11?1:0)});
  if(D){q.translate(340,590);q.scale(1/s,1/s);q.rotate(-(D.head||0));q.translate(1,64+n+br);arms()}
  q.restore();
}
/* butterfly wings, borrowed by all sorts of people */
function wings(q,s,fl,c1,c2){for(const d of[-1,1]){q.save();q.scale(d*fl,1);q.fillStyle=rad(q,4,-6,30*s,c2,c1,'#30203a');q.beginPath();q.moveTo(0,0);q.bezierCurveTo(6*s,-34*s,34*s,-34*s,30*s,-10*s);q.quadraticCurveTo(24*s,2*s,0,2*s);q.fill();q.beginPath();q.moveTo(0,2*s);q.bezierCurveTo(20*s,0,28*s,14*s,17*s,24*s);q.quadraticCurveTo(8*s,24*s,0,4*s);q.fill();q.fillStyle='#fff';for(const[x,y]of[[27,-19],[29,-12],[23,-25]])el(q,x*s,y*s,1.7*s,1.7*s);q.restore()}}

/* ================= the ground ================= */
const soil=(li,v)=>spr('w'+li+'soil'+v,T,T,q=>{const k=LOOK[li];
  if(li==7){ /* the front of a theatre stage */
    q.fillStyle='#26131a';q.fillRect(0,0,T,T);for(let i=0;i<3;i++){q.fillStyle=['#2f1820','#2a151c','#331b23'][(i+v)%3];q.fillRect(i*16+1,0,14.4,T);q.fillStyle='#ffffff0a';q.fillRect(i*16+1,0,1.6,T)}q.fillStyle='#00000040';el(q,9+v%3*14,8+v%5*7,2,5);return}
  if(li==4){ /* the studio floor is a stage: planks held up by a timber frame */
    q.fillStyle='#17181c';q.fillRect(0,0,T,T);q.fillStyle='#6b4c30';q.fillRect(0,0,6,T);q.fillRect(0,0,T,5);q.save();q.translate(6,5);q.rotate(.78);q.fillStyle='#59402a';q.fillRect(0,-3,62,6);q.restore();q.fillStyle='#ffffff14';q.fillRect(0,0,T,1.5);return}
  /* brown paper, and whatever was in the sewing box */
  q.fillStyle=k.dirt;q.fillRect(0,0,T,T);q.lineCap='round';for(let i=0;i<9;i++){const x=rnd(v*31+i)*44,y=4+rnd(v*7+i*3)*40;line(q,i%2?k.dirt2:'#00000018',1.5,x,y,x+4+rnd(i+v)*9,y+(rnd(i*5+v)-.5)*3)}
  if(li==2){q.fillStyle='#00000014';q.fillRect(0,14+rnd(v)*6,T,3);q.fillRect(0,34+rnd(v+3)*5,T,2);q.fillStyle='#ffffff14';q.fillRect(0,18+rnd(v)*6,T,2)}
  const he=mix(k.dirt,'#ffffff',.72);if(v==1||v==8){q.fillStyle=he;el(q,27,29,10.4,7.9,.3);q.fillStyle=k.stone;el(q,27,29,8,5.5,.3)}
  if(v==6&&li!=3){q.fillStyle=he;el(q,20,22,8.4,8.4);q.fillStyle=['#e8607a','#5aa8d8','#ffb84a','','','','#8a7ae0'][li]||'#e8a0c8';el(q,20,22,6.4,6.4);q.fillStyle='#00000050';for(const[a,b]of[[-2,-2],[2,-2],[-2,2],[2,2]])el(q,20+a,22+b,1.1,1.1)}
  if(v==9){q.strokeStyle=he+'90';q.lineWidth=2;for(let i=0;i<3;i++){q.beginPath();q.moveTo(8+i*12,14);q.lineTo(14+i*12,21);q.moveTo(14+i*12,14);q.lineTo(8+i*12,21);q.stroke()}}
  if(v%5==2&&li>1){q.strokeStyle='#0000002e';q.lineWidth=2;q.beginPath();q.moveTo(4,0);q.quadraticCurveTo(16,20,10,46);q.moveTo(12,20);q.lineTo(26,30);q.stroke()}
  if(li==3&&v%6==3){q.strokeStyle='#8a6f60';q.lineWidth=3;q.beginPath();q.moveTo(0,12);q.bezierCurveTo(16,6,28,26,48,18);q.stroke()}
  if(li==3&&v%7==4){q.strokeStyle='#d8cdb8a0';q.lineWidth=2;q.beginPath();for(let i=0;i<20;i++){const a=i*.45,r=i*.55;q.lineTo(26+Math.cos(a)*r,24+Math.sin(a)*r)}q.stroke()}});
const turf=(li,v)=>spr('w'+li+'turf'+v,T+12,56,q=>{const k=LOOK[li];q.translate(6,22);
  if(li==7){ /* a waxed floor with a gold edge */
    q.fillStyle=lin(q,0,15,'#d59a5a','#8f5a30');q.fillRect(-.5,0,T+1,15);q.fillStyle='#ffffff48';q.fillRect(-.5,0,T+1,2);q.fillStyle='#4a2a1660';if(v%2)q.fillRect(20,0,1.6,15);q.fillStyle=lin(q,15,24,'#f3cf75','#a8742a');q.fillRect(-.5,15,T+1,8);q.fillStyle='#ffffff50';q.fillRect(-.5,15,T+1,1.6);q.fillStyle='#00000050';q.fillRect(-.5,23,T+1,5);return}
  if(li==4){ /* bare boards */
    q.fillStyle=lin(q,0,13,'#d8ad78','#a87a4a');q.fillRect(-.5,0,T+1,13);q.fillStyle='#00000028';q.fillRect(-.5,12,T+1,2.5);q.fillStyle='#ffffff40';q.fillRect(-.5,0,T+1,2);q.fillStyle='#5a3d2440';if(v%2)q.fillRect(22,0,1.6,13);q.fillStyle='#4a3220';el(q,6+v*5,6,1.2,1.2);if(v==3){q.fillStyle='#e8e2d0';q.fillRect(14,2,16,3);q.fillRect(20,-0,4,9)}return}
  /* felt, with a scalloped edge, sewn on along the top. The blades were cut out one at a time */
  const he=mix(k.g[0],'#ffffff',.82),bl=Array.from({length:9},(_,i)=>{const x=3+i*5.3+rnd(i+v*5)*2,h=(li==3?4:9)+rnd(i*7+v)*(li==3?5:13),b=(rnd(i+v*3)-.5)*11;return new Path2D(`M${x-3.4} 4Q${x-2} ${-h*.5} ${x+b} ${-h}Q${x+3} ${-h*.4} ${x+3.6} 4Z`)}),band=new Path2D('M-14 -1L62 -1'+Array.from({length:6},(_,i)=>`L${60-i*12} 12Q${54-i*12} 21 ${48-i*12} 12`).join('')+'L-14 12Z');
  q.lineJoin='round';q.save();q.translate(0,3);q.fillStyle='#00000030';q.fill(band);q.restore();q.strokeStyle=he;q.lineWidth=5;for(const p of bl)q.stroke(p);q.stroke(band);bl.forEach((p,i)=>{q.fillStyle=k.g[i%3];q.fill(p)});q.fillStyle=lin(q,-2,18,k.g[0],k.g[1]);q.fill(band);q.save();q.setLineDash([6.4,5.6]);q.lineCap='round';q.strokeStyle='#ffffffb4';q.lineWidth=2;q.beginPath();q.moveTo(-9,6.5);q.lineTo(T+9,6.5);q.stroke();q.restore()});
/* it gets darker the further down you go, without a line where it does */
const shade=(a,b)=>spr('shade'+a+'_'+b,8,T,q=>{q.fillStyle=lin(q,0,T,'rgba(0,0,0,'+a+')','rgba(0,0,0,'+b+')');q.fillRect(0,0,8,T)},1);
/* cardboard grass, for the part of the studio that pretends to be outdoors */
const cardTurf=v=>spr('w4card'+v,T+12,56,q=>{q.translate(6,22);q.fillStyle='#c9a46e';poly(q,-1,3,T+1,3,T+1,16,-1,16);q.fill();for(const[dy,c]of[[3,'#c9a46e'],[0,'#7cbf52']]){q.fillStyle=c;q.beginPath();q.moveTo(-1,12+dy);for(let x=0;x<=T;x+=8){q.lineTo(x,-1+dy);q.lineTo(x+4,-9+dy-rnd(x+v)*5)}q.lineTo(T+1,-1+dy);q.lineTo(T+1,12+dy);q.fill()}q.fillStyle='#ffffff30';q.fillRect(-1,9,T+2,2)});
const tuftSpr=(li,v)=>spr('w'+li+'tuft'+v,70,44,q=>{const k=LOOK[li];q.translate(35,40);for(let i=0;i<15;i++){const x=(i-7)*3.4,h=16+rnd(i*3+v)*20-Math.abs(i-7)*1.6,b=(rnd(i+v*7)-.5)*18+(i-7)*1.3;q.fillStyle=k.g[i%3];q.beginPath();q.moveTo(x-2.2,3);q.quadraticCurveTo(x-1,-h*.5,x+b,-h);q.quadraticCurveTo(x+2,-h*.4,x+2.4,3);q.fill()}});
/* planks with a crack in them, which are asking for it */
const cracked=(li,v)=>spr('w'+li+'crack'+v,T,T,q=>{q.fillStyle='#b98a58';q.fillRect(0,0,T,T);for(let i=0;i<3;i++){q.fillStyle=['#a87a4a','#b98a58','#9a6c40'][(i+v)%3];q.fillRect(0,i*16,T,15)}q.fillStyle='#5a3c22';for(let i=1;i<3;i++)q.fillRect(0,i*16-1,T,2);q.strokeStyle='#3a2412';q.lineWidth=3;q.lineJoin='miter';const c=[[24,0],[18,10],[29,19],[19,29],[31,38],[25,48]];q.beginPath();c.forEach(([x,y])=>q.lineTo(x+(v-1)*3,y));q.stroke();q.lineWidth=2;for(const[a,b,x,y]of[[18,10,4,16],[29,19,44,13],[19,29,5,36],[31,38,45,34]]){q.beginPath();q.moveTo(a+(v-1)*3,b);q.lineTo(x,y);q.stroke()}q.fillStyle='#ffffff22';q.fillRect(0,0,T,2)});
const hay=(li,v)=>spr('w'+li+'hay'+v,T,T,q=>{q.fillStyle='#d9a93f';q.fillRect(0,0,T,T);for(let i=0;i<46;i++){const x=rnd(i+v*50)*T,y=rnd(i*3+v)*T,a=(rnd(i*7+v)-.5)*.9;line(q,['#f0cf6c','#b98a2e','#ffe39a','#8f6a1e'][i%4],1.6,x-9*Math.cos(a),y-9*Math.sin(a),x+9*Math.cos(a),y+9*Math.sin(a))}q.fillStyle='#00000018';q.fillRect(0,T-6,T,6);line(q,'#c4303f',2.6,0,15,T,15);line(q,'#c4303f',2.6,0,34,T,34)});
const wood=(li,v)=>spr('w'+li+'wood'+v,T,T,q=>{
  if(li==4||li==7){q.fillStyle='#c79a62';rrect(q,0,0,T,T,3);q.fill();q.strokeStyle='#8a6238';q.lineWidth=5;q.strokeRect(3.5,3.5,T-7,T-7);line(q,'#a87a48',5,6,6,T-6,T-6);q.fillStyle='#ffffff2a';q.fillRect(1,1,T-2,2);if(v==1){q.save();q.translate(24,28);q.rotate(-.08);q.fillStyle='#3a2a1a';q.font='800 9px '+TYPE;q.textAlign='center';q.fillText('PROPS',0,0);q.restore()}return}
  if(li==6){q.fillStyle=lin(q,0,T,'#5d6490','#373b60');rrect(q,0,0,T,T,7);q.fill();q.strokeStyle='#8f97c440';q.lineWidth=2;q.strokeRect(6,6,T-12,T-12);q.fillStyle='#ffffff22';q.fillRect(3,2,T-6,3);return}
  q.fillStyle=lin(q,0,T,'#a9764a','#6b4328');rrect(q,0,0,T,T,7);q.fill();q.strokeStyle='#00000030';q.lineWidth=1.6;for(let i=1;i<5;i++){q.beginPath();q.moveTo(2,i*10+rnd(i+v)*4);q.bezierCurveTo(16,i*10-3,30,i*10+5,T-2,i*10+rnd(v*2+i)*3);q.stroke()}
  q.fillStyle='#5a371f';el(q,14+v*7,25,5,3.5);q.fillStyle='#8a5a36';el(q,14+v*7,25,2.6,1.8);
  q.fillStyle=LOOK[li].g[0];q.beginPath();q.moveTo(0,8);q.quadraticCurveTo(2,-1,14,0);q.lineTo(38,0);q.quadraticCurveTo(48,0,T,9);q.quadraticCurveTo(38,4,31,12);q.quadraticCurveTo(22,4,13,11);q.quadraticCurveTo(7,5,0,8);q.fill()});
const comb=on=>spr('comb'+on,T,T,q=>{q.fillStyle=on?lin(q,0,T,'#ffd65a','#e2921a'):lin(q,0,T,'#a98452','#77572f');q.strokeStyle=on?'#fff3c4':'#c7a878';q.lineWidth=3;rrect(q,2,2,T-4,T-4,10);q.fill();q.stroke();q.save();q.clip();q.strokeStyle=on?'#b9690c80':'#4d351a70';q.lineWidth=1.8;for(let r=-1;r<5;r++)for(let c=-1;c<4;c++){const x=c*17+(r%2?8.5:0)+6,y=r*14.6+3;q.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3+Math.PI/6;q.lineTo(x+9*Math.cos(a),y+9*Math.sin(a))}q.stroke()}q.restore();if(on){q.fillStyle='#ffc22e';for(const[x,h]of[[12,8],[33,5]]){rrect(q,x,T-6,5,h,2.5);q.fill()}}});
const branch=(li,v)=>spr('w'+li+'branch'+v,T+16,44,q=>{const k=LOOK[li];q.translate(8,12);
  if(li==4){q.fillStyle='#3b3f47';q.fillRect(0,0,T+.5,4);q.fillRect(0,12,T+.5,4);q.strokeStyle='#565c66';q.lineWidth=2.4;for(let i=0;i<3;i++){q.beginPath();q.moveTo(i*16,14);q.lineTo(i*16+8,2);q.lineTo(i*16+16,14);q.stroke()}q.fillStyle='#ffffff50';q.fillRect(0,0,T+.5,1.6);return}
  if(li==5){q.fillStyle='#fbfaf4';q.fillRect(0,0,T+.5,13);q.strokeStyle='#4a5058';q.lineWidth=2.2;q.beginPath();q.moveTo(0,1);q.quadraticCurveTo(T/2,-1+v,T+.5,1);q.moveTo(0,13);q.quadraticCurveTo(T/2,14-v,T+.5,12.6);q.stroke();q.lineWidth=1.1;for(let i=0;i<6;i++){q.beginPath();q.moveTo(i*8.6,12);q.lineTo(i*8.6+7,2);q.stroke()}return}
  q.fillStyle=lin(q,0,15,'#a27247','#5f3b22');q.fillRect(0,0,T+.5,13);q.fillStyle='#ffffff30';q.fillRect(0,0,T+.5,2.5);line(q,'#0003',1,4,7,26,8);
  for(let i=0;i<5;i++){q.save();q.translate(4+i*10,i%2?11:2);q.rotate((i%2?2.6:.4)+rnd(i+v)*.9);petal(q,14,5,i%2?k.g[1]:k.g[0]);q.restore()}});
const bramble=(li,v)=>spr('w'+li+'bramble'+v,T+14,56,q=>{q.translate(7,50);q.lineCap='round';const c=li==5?['#3b4048','#8a9098','#3b4048']:li==4?['#a8743c','#d8a868','#fff']:['#5b2a35','#8f4552','#ffb09a'];
  for(const[x0,cx,cy,x1]of[[0,10,-62,34],[14,26,-50,48],[48,34,-66,12]]){q.strokeStyle=c[0];q.lineWidth=5.5;q.beginPath();q.moveTo(x0,4);q.quadraticCurveTo(cx,cy,x1,4);q.stroke();q.strokeStyle=c[1];q.lineWidth=2;q.stroke();for(let i=1;i<7;i++){const u=i/7,x=(1-u)**2*x0+2*u*(1-u)*cx+u*u*x1,y=(1-u)**2*4+2*u*(1-u)*cy+u*u*4,s=i%2?1:-1;q.fillStyle=c[2];poly(q,x-3,y+2,x+s*7,y-9,x+3,y-1);q.fill()}}});
/* roots and moss that hang from a ceiling */
const drip=(li,v)=>spr('w'+li+'drip'+v,T,64,q=>{const k=LOOK[li];for(let i=0;i<7;i++){const x=3+i*7+rnd(i+v)*4,h=10+rnd(i*5+v*3)*(i%3==v%3?50:22);line(q,i%2?'#8a6a58':'#6d5148',i%3?1.6:3,x,-2,x+(rnd(i+v*2)-.5)*16,h*.6,x+(rnd(i*3+v)-.5)*14,h)}q.fillStyle=k.dirt;q.beginPath();q.moveTo(0,-1);for(let x=0;x<=T;x+=8)q.quadraticCurveTo(x+2,5+rnd(x+v)*8,x+8,2);q.lineTo(T,-1);q.fill()});

/* ================= the name of the game =================
   The lettering. Every letter is a stem, drawn as one thick line, so it can grow */
const LOGOP=[
 ['M10 98V18Q10 6 22 6H62M10 54H50',0,0,-5],
 ['M8 0V80Q8 98 26 98',78,-3,3],
 ['o',150,66],
 ['M4 44L19 95L37 58L55 95L70 44',196,0,-3],
 ['M10 75H64A28 28 0 1 0 55 91',282,0,3],
 ['M8 98V46M8 70Q12 44 40 47',364,1,-3],
 ['M70 24A42 46 0 1 0 77 76V58H50',432,-1,3],
 ['M8 44V74Q8 98 31 98Q54 98 54 74V44M54 74V98',532,1,-3],
 ['M6 44L31 94M58 44L29 113Q21 131 0 126',612,-1,3]];
function logoSVG(grow=1){
  const W=[[53,'#1e1f21'],[36,'#fff'],[22,'url(#lgy)']],turn=(r,x)=>`<g transform="rotate(${r*60})">${x}</g>`,six=x=>[0,1,2,3,4,5].map(i=>turn(i,x)).join('');
  const stem=(p,i,w,c,x='')=>`<g transform="translate(${p[1]} ${p[2]}) rotate(${p[3]} 30 60)"><path class="gl" style="animation-delay:${(.1+i*.09).toFixed(2)}s" d="${p[0]}" pathLength="1" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/></g>`;
  const at=(x,y,d,s,t='')=>`<g transform="translate(${x} ${y})${t}"><g class="bl" style="animation-delay:${d}s">${s}</g></g>`,o=LOGOP[2];
  const leaf=(x,y,r,z,d)=>at(x,y,d,'<path d="M0 0C6-26 34-34 56-26C48-4 26 10 0 0Z" fill="#7fb877" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M8-4Q26-10 42-20" fill="none" stroke="#4f8a4c" stroke-width="4" stroke-linecap="round"/>',` rotate(${r}) scale(${z})`);
  let s='<defs><linearGradient id="lgy" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="118"><stop offset=".1" stop-color="#eff2a6"/><stop offset="1" stop-color="#c6d254"/></linearGradient><radialGradient id="lgp" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".25" stop-color="#ff7fa3"/><stop offset="1" stop-color="#ffc3d4"/></radialGradient></defs>';
  W.forEach(([w,c],k)=>{LOGOP.forEach((p,i)=>{if(p[0]!='o')s+=stem(p,i,w,c)});if(!k)s+=at(o[1],o[2],.5,six('<ellipse cy="-26" rx="17" ry="22" fill="#1e1f21" stroke="#1e1f21" stroke-width="31"/>'))});
  LOGOP.forEach((p,i)=>{if(p[0]!='o')s+=stem(p,i,4,'#fff',' opacity=".55" transform="translate(-4 -4)"')});
  s+=at(o[1],o[2],.55,six('<ellipse cy="-26" rx="17" ry="22" fill="#fff" stroke="#fff" stroke-width="14"/>')+six('<ellipse cy="-25" rx="16" ry="22" fill="url(#lgp)" stroke="#fff" stroke-width="2.5"/><path d="M0-21V-37" stroke="#f0638c" stroke-width="3" stroke-linecap="round"/>')+'<circle r="17" fill="#e6eb8f" stroke="#fff" stroke-width="3"/><circle cx="-6" cy="-3" r="2.7" fill="#1e1f21"/><circle cx="6.500" cy="-3.500" r="2.700" fill="#1e1f21"/><path d="M-4 6.500Q4 9 8 3" fill="none" stroke="#1e1f21" stroke-width="2.800" stroke-linecap="round"/>');
  s+=leaf(98,52,-24,.8,.75)+leaf(610,125,172,.78,1.15);
  return `<svg class="logo${grow?' grow':''}" viewBox="-30 -32 732 190" role="img" aria-label="Flower Guy">${s}</svg>`;
}
/* the same thing as a picture, for the photo somebody might send to a friend */
const logoPic=typeof Image=='function'?new Image():null;if(logoPic)logoPic.src='data:image/svg+xml,'+encodeURIComponent(logoSVG(0).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1464" height="380" '));
