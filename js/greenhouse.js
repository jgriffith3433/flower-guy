'use strict';
/* Flower Guy: Gary's greenhouse, where hearts turn into something that lasts.
   Every pot on the shelves is something to grow. What it does is in gifts.js, what it says is in script.js. */

const Shed={next:null,at:-9,k:null,no:-9,tap:-9,shown:0};
const POT={petals:'daisy',scent:'lavender',neck:'foxglove',float:'poppy',roots:'dandelion',legs:'tulip',bee:'cornflower',net:''};
const potShape=q=>{q.fillStyle='#8a4a30';q.beginPath();q.moveTo(-17,-27);q.lineTo(17,-27);q.lineTo(12,0);q.lineTo(-12,0);q.fill();q.fillStyle='#b8623f';q.beginPath();q.moveTo(-17,-27);q.lineTo(9,-27);q.lineTo(6,0);q.lineTo(-12,0);q.fill();q.fillStyle='#c97250';rrect(q,-20,-33,40,9,3);q.fill();q.fillStyle='#3a2414';el(q,0,-32,15,2.6)};
/* one pot, standing on 0,0. lv is how far it has grown, from bare soil to full bloom */
function drawPot(q,k,lv,pop=0){
  const top=GROW[k].max,g=lv/top,s=1+pop*.22;q.save();q.scale(s,2-s);
  if(k=='net')for(let i=0;i<=lv;i++){q.save();q.translate(-8+i*8,-26);q.scale(.2,.2);pencil(q,0,0,-2.5+i*.16);q.restore()}
  else if(!lv){line(q,'#8a6238',2.4,8,-26,8,-44);q.fillStyle='#fffdf4';rrect(q,-3,-57,22,15,2);q.fill();q.fillStyle='#6fae5c';el(q,8,-49,5,3,-.4)}
  else if(g<.5){line(q,'#6fae5c',3.6,0,-24,1,-38,0,-46);q.fillStyle='#8fd05a';el(q,-8,-46,8.5,4.4,.5);el(q,8,-49,8.5,4.4,-.5)}
  else drawFlower(q,{x:0,y:-25,k:POT[k],s:g<1?.72:1.12,b:g<1?.35:1,push:0,tilt:Math.sin(t*1.3+k.length)*.04},LOOK[0],0);
  potShape(q);
  q.restore();
}
/* the room: glass, evening light, shelves, and somebody who got there first */
function drawShed(q,v){
  const tall=v.h>v.w,rw=tall?v.w:v.w*.45,rh=tall?v.h*.42:v.h;
  q.fillStyle=lin(q,v.top,v.top+v.h,'#f7b56a','#f9dca4','#8cb080');q.fillRect(0,v.top,v.w,v.h);
  /* the garden outside, through the panes */
  q.fillStyle='#7fae6a';q.beginPath();q.moveTo(0,v.top+rh*.62);for(let x=0;x<=v.w+40;x+=40)q.lineTo(x,v.top+rh*(.6+Math.sin(x*.009)*.05));q.lineTo(v.w+40,v.top+v.h);q.lineTo(0,v.top+v.h);q.fill();
  stamp(q,glow('#fff1c8',240),rw*.72,v.top+rh*.24,1.5);
  q.strokeStyle='#fffdf4c0';q.lineWidth=5;for(let x=rw*.02;x<v.w+90;x+=92){q.beginPath();q.moveTo(x,v.top+v.h);q.lineTo(x,v.top+rh*.2);q.lineTo(x+46,v.top-20);q.stroke()}
  q.lineWidth=4;for(let k=.2;k<1.4;k+=.27){q.beginPath();q.moveTo(0,v.top+rh*k);q.lineTo(v.w,v.top+rh*k);q.stroke()}
  if(!calm)for(let i=0;i<14;i++){const x=(i*97+t*9*(1+rnd(i)))%(v.w+40)-20,y=v.top+(i*53+Math.sin(t*.6+i)*30+rh*.4)%rh;q.globalAlpha=.25+.25*Math.sin(t+i);q.fillStyle='#fffbe0';el(q,x,y,2.2,2.2)}q.globalAlpha=1;
  const s=Math.min(rw/560,rh/430);q.save();q.translate(rw/2-280*s,v.top+(tall?rh-430*s+18*s:Math.max(0,(rh-430*s)*.62)));q.scale(s,s);
  /* shelves */
  for(const[y,x,w]of[[196,40,480],[332,24,512]]){q.fillStyle='#8a5a36';q.fillRect(x,y,w,13);q.fillStyle='#a87246';q.fillRect(x,y,w,5);q.fillStyle='#6b4428';for(const p of[x+14,x+w-24])q.fillRect(p,y+13,10,y>300?90:123)}
  const ks=Object.keys(GROW),pop=k=>Shed.k==k?Math.max(0,1-(t-Shed.at)*2.2)*Math.abs(Math.cos((t-Shed.at)*14)):0;
  ks.forEach((k,i)=>{const row=i<4?0:1,x=(row?82:92)+(i%4)*(row?84:96),y=row?332:196;q.save();q.translate(x,y);q.scale(1.32,1.32);drawPot(q,k,up(k),pop(k));q.restore();
    if(Shed.k==k&&t-Shed.at<1.4){const a=t-Shed.at;stamp(q,glow('#ffe27a',70),x,y-60,1.2*(1-a/1.4)+.2);for(let n=0;n<9;n++){const w=n/9*TAU+a;q.globalAlpha=Math.max(0,1-a/1.2);heart(q,x+Math.cos(w)*a*74,y-54+Math.sin(w)*a*58-a*16,.55,n%2?RED:GOLD)}q.globalAlpha=1}});
  /* the one who is not for sale */
  q.save();q.translate(486,196);q.scale(.86,.86);const spot=t-Shed.tap;director(q,{lx:-1,wow:spot<1.2,happy:spot<3,shut:spot>3&&spot<9?1:0});q.restore();q.fillStyle='#fffdf4';q.save();q.translate(486,216);q.rotate(.05);q.fillRect(-42,-2,84,19);q.fillStyle='#1e1f21';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText('NOT FOR SALE',0,11);q.restore();
  /* Gary, his jar, and his apron */
  const n=cl(save.purse/260,0,1);q.fillStyle='#ffffff40';q.strokeStyle='#ffffffc0';q.lineWidth=3;rrect(q,404,276,40,56,8);q.fill();q.save();q.beginPath();rrect(q,406,278,36,52,7);q.clip();for(let i=0;i<n*16;i++)heart(q,413+(i%4)*7.6,326-Math.floor(i/4)*11,.52,i%5?RED:GOLD);q.restore();rrect(q,404,276,40,56,8);q.stroke();q.fillStyle='#c9a87a';q.fillRect(402,270,44,8);
  snail(q,{x:494,y:332,gary:1,d:-1,s:1.5});
  /* and him, choosing */
  const lx=cl((pointer.x*v.w-rw*.2)/(v.w*.4),-1,1);guy(q,{x:252,y:424,vx:0,vy:0,face:1,sq:Shed.k&&t-Shed.at<.4?.2:0,step:0,n:Shed.k=='neck'&&t-Shed.at<1.4?Math.sin((t-Shed.at)/1.4*Math.PI)*70:0,pet:maxPet(),of:maxPet(),spin:0,ground:1,ouch:0,happy:t-Shed.at<1.6?1:0,fly:0,fit:save.fit,out:'#fff',h:88,lx,ly:-.4});
  q.restore();
  Shed.spot=[(rw/2-280*s+486*s)*Z,(tall?rh-430*s+18*s:Math.max(0,(rh-430*s)*.62))*Z+150*s*Z,46*s*Z];
}
/* the counter */
UI.shed=function(next){
  const{el,btn,open}=UI,first=!save.heard.shed;Shed.next=next;Shed.shown=1;
  if(mode!='shed'){mode='shed';L=null;P=null;cine=lock=0;acts=[];Shed.k=null;Snd.track('title',.5,.6);Snd.place({birds:.05,wind:.02});if(first){save.heard.shed=1;persist();Dir.hush();Dir.say(save.set.talk<2?BETWEEN.shed:SHED.first,{p:2,must:1,extra:1})}else if(MOVES.every(k=>save.can[k])&&Object.keys(GROW).every(k=>!canGrow(k)))React.from('allgrown',0,{gap:0,p:2})}
  const grid=el('div.pots');
  for(const k of Object.keys(GROW)){
    const W=SHED[k],n=up(k),done=n>=GROW[k].max,shut=GROW[k].needs&&!save.can[GROW[k].needs],c=document.createElement('canvas');c.width=132;c.height=156;const q=c.getContext('2d');q.scale(2,2);q.translate(33,75);{const z=k!='net'&&done?.64:.92;q.scale(z,z)}drawPot(q,k,n);
    grid.append(el('button.potb'+(done?'.grown':shut?'.shut':canBuy(k)?'.yes':''),{'aria-label':W.name+(done?', fully grown':shut?'':', '+price(k)+' hearts'),disabled:shut,onclick:e=>{
      if(done)return;if(!canBuy(k)){Snd.fx.tok();const b=e.currentTarget;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');React.from('poor',0,{gap:.4,p:2});return}
      save.purse-=price(k);save.up[k]=n+1;Shed.k=k;Shed.at=t;persist(1);Snd.fx.power();Snd.fx.bloom();setTimeout(()=>Snd.fx.gold(),180);navigator.vibrate?.(20);award('grow');if(n+1==GROW[k].max)award('thumbs');if(Object.keys(GROW).every(x=>up(x)>=GROW[x].max))award('garden');React.from('buy',0,{gap:.4,p:2,chance:.8});UI.shed(next)}},
      c,el('span',{},el('b',{},shut?'?':W.name),el('small',{},shut?'Not in season yet':W.what),el('i.pips',{},Array.from({length:GROW[k].max},(_,i)=>el('u'+(i<n?'.on':''))))),
      el('em',{html:done?'Grown':shut?'':UI.heartSvg(RED,19)+price(k)})));
  }
  const old=document.querySelector('.pots')?.scrollTop||0;
  open('shed',el('div.sheet',{},el('header',{},el('h2',{},'Gary\u2019s Greenhouse'),el('span.purse',{html:UI.heartSvg(RED,24)+save.purse})),grid,el('footer',{},btn(next?save.set.talk<2?'On with the story':'On with the film':'Back to the garden',()=>{Shed.shown=0;Dir.hush();next?next():UI.title()},'b.go'))));grid.scrollTop=old;
};
