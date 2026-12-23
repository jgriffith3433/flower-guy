'use strict';
/* Flower Guy: puts everything on the screen, from the sky at the back to the grass on the lens. */

const cv=$('c'),g=cv.getContext('2d');
let W=0,H=0,Z=1,DP=1,sharp=2;         // canvas size, how big one world pixel is, device pixels, and sharpness
const pad2=n=>String(n).padStart(2,'0');
function view(){
  const w=innerWidth,h=innerHeight;
  /* phones held sideways: leave a strip of soil at the bottom for thumbs */
  if(w>h&&h<500&&touchy()){Z=(h-46)/(ROWS*T);return sceneV={w:w/Z,h:h/Z,top:0}}
  Z=Math.min(h/(ROWS*T),w/(10.6*T));const ex=h/Z-ROWS*T;return sceneV={w:w/Z,h:h/Z,top:-ex*.55};
}
/* spare canvases for reflections, darkness and paper */
const spare={};
function canvasOf(name,w,h){const c=spare[name]??=document.createElement('canvas');w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(c.width!=w||c.height!=h){c.width=w;c.height=h}return c}
const base=()=>g.setTransform(Z*DP,0,0,Z*DP,0,-sceneV.top*Z*DP);

function draw(){
  const v=view();DP=Math.min(devicePixelRatio||1,sharp);const w=Math.round(innerWidth*DP),h=Math.round(innerHeight*DP);
  if(W!=w||H!=h){W=cv.width=w;H=cv.height=h}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';base();g.textAlign='center';g.textBaseline='alphabetic';
  if(mode=='load')return;
  if(mode=='prologue')drawPrologue(g,v);
  else if(mode=='shed')drawShed(g,v);
  else if(mode=='book'||mode=='card'&&!L&&Book.out!=null&&t-Book.out<4)drawBook(g,v);
  else if(mode=='title'||mode=='credits'||!L)drawTitle(g,v);
  else drawScene(v);
  base();if(L&&Portal.on&&(mode=='win'||mode=='results'))drawTrip(g,v);if(Wheel.on&&mode=='play'){g.textAlign='center';drawWheel(g,v)}if(clapper)drawJaws(g,v,clapper);if(L?.sign&&!clapper)drawSign(g,v);if(card)drawCard(g,v,card);
}

/* ================= a scene ================= */
let zoom=1;
function drawScene(v){
  const i=L.i,zn=zoneAt(P.x),Zn=zn&&ELSE[zn.k],A=Zn||PLACE[i],li=Zn?Zn.li:i,q=g;
  zoom+=((L.zoom||1)-zoom)*(L.zoomK||.05);if(Math.abs(zoom-1)>.002){const fx=P.x-cam.x,fy=P.y-cam.y-70*(P.tiny??1);q.translate(fx,fy);q.scale(zoom,zoom);q.translate(-fx,-fy)}
  if(Zn?.roll&&!calm){const X=v.w/2,Y=v.top+v.h/2;q.translate(X,Y);q.rotate(Math.sin(t*.37)*.024);q.scale(1.075,1.075);q.translate(-X,-Y)}
  A.sky(q);A.back(q);if(L.odd.length&&!Zn)drawOdd(q,v);if(Zn)spotAt=null;else{drawSpot(q,v,A.spot);HAZE[i]?.(q,v)}
  const sh=calm||!save.set.shake?0:shake*26,sx=-cam.x+R(-sh,sh),sy=-cam.y+R(-sh,sh);
  q.save();q.translate(sx,sy);
  const x0=cam.x-60,x1=cam.x+v.w+60,seen=(x,m=0)=>x>x0-m&&x<x1+m;
  q.lineJoin='round';
  for(const p of L.props)if(!p.over&&seen(p.x,520))PROP[p.k]?.(q,p);
  if(L.goal&&seen(L.goal,260))drawGoal(q,i);
  const th=LOOK[li];for(const f of L.decor)if(seen(f.x))drawFlower(q,f,L.dark&&!Zn&&f.y<(ROWS-L.dark+1)*T?LOOK[0]:th,(P.x-f.x)/130);
  STORYART[i]?.behind?.(q,v,seen);
  for(const f of L.flags)if(seen(f.x))drawMark(q,f,i);
  for(const h of L.thorns)if(seen(h.x))q.drawImage(bramble(i,h.x/T%3|0),h.x-7,h.y-48,T+14,56);
  for(const s of L.springs)if(seen(s.x))drawSpring(q,s);
  drawTiles(q,v,li);for(const p of L.props)if(p.over&&seen(p.x,300))PROP[p.k](q,p);
  for(const m of L.plats)if(m.x+m.w>x0-120&&m.x<x1+120)drawPlat(q,m,i);
  for(const w of L.waves)if(seen(w.x,400)){const k=w.t/.7;q.globalAlpha=(1-k)*.8;q.strokeStyle='#fff3a8';q.lineWidth=5*(1-k)+1;q.beginPath();q.ellipse(w.x,w.y-3,40+k*300,6+k*20,0,Math.PI,TAU);q.stroke();q.globalAlpha=1}
  if(L.dream>.02){q.restore();drawDream(q,v);q.save();q.translate(sx,sy)}drawRipples(q);
  if(L.paper){q.restore();drawPaper(q,v);q.save();q.translate(sx,sy);inkLines(q,v)}
  for(const h of L.hooks)if(seen(h.x))drawHook(q,h,i);
  for(const b of L.ladies)if(seen(b.x))ladybug(q,b);for(const b of L.flies)if(seen(b.x))butterfly(q,b);
  for(const h of L.hearts)if(!h.got&&seen(h.x)){const b=calm?0:Math.sin(t*3.5+h.x*.02);heart(q,h.x,h.y+b*4,.95+b*.05,RED)}
  L.golds.forEach((h,k)=>{if(h.got||!seen(h.x))return;const see=h.ghost?cl(1.5-Math.hypot(h.x-P.x,h.y-P.y+90)/110,0,.7):1;if(see<=0)return;q.globalAlpha=see;goldHeart(q,h,k,i)});
  if(L.reel&&!L.reel.got&&seen(L.reel.x))drawReel(q,L.reel.x,L.reel.y+Math.sin(t*2)*4,1,save.lv[i]?.reel);
  if(L.card&&!L.card.got&&seen(L.card.x))drawPost(q,L.card,save.lv[i]?.card,L.card.ghost?cl(1.5-Math.hypot(L.card.x-P.x,L.card.y-P.y+90)/110,0,.7):1);
  for(const b of L.bubs)if(!b.got&&seen(b.x,50))drawBubble(q,b);
  for(const h of L.halos)if(seen(h.x,120))halo(q,h);
  drawPins(q,seen);drawJig(q,seen);
  const jive=L.party&&!calm?L.party.t:-1,dip=x=>-Math.abs(Math.sin(jive*9.7+x*.01))*11;
  for(const f of L.foes)if(!f.dead&&seen(f.x,40)&&(jive<0||(q.save(),q.translate(0,f.kind=='bag'?0:dip(f.x)),1)))try{f.kind=='pike'?drawPike(q,f):f.kind=='bag'?(f.skin?rock(q,f):sandbag(q,f)):foeDraw(q,f.bossy?{...f}:f);if(L.frozen>0&&!f.in)statue(q,f)}finally{if(jive>=0)q.restore()}
  for(const n of L.npcs)if(seen(n.x,140)){if(jive>=0){q.save();q.translate(0,dip(n.x))}drawNpc(q,n);if(jive>=0)q.restore()}
  for(const h of L.loose)if(h.t>0&&seen(h.x,40))heart(q,h.x,h.y,.82+Math.min(.2,h.t),RED);
  for(const o of L.hoops){const k=o.t/.9;q.globalAlpha=(1-k)*.85;q.strokeStyle=o.c;q.lineWidth=2+7*(1-k);q.beginPath();q.arc(o.x,o.y,o.r*outCirc(k),0,TAU);q.stroke()}q.globalAlpha=1;
  STORYART[i]?.mid?.(q,v,seen);
  const e=Echo.old?.at;if(e&&mode=='play'&&!cine&&seen(e.x,60)){const k=cl(Math.hypot(e.x-P.x,e.y-P.y)/70-.35,0,1);if(k>0){q.globalAlpha=.5*k;guy(q,{...P,...e,out:L.paper?'#3b4149':'#fff',fit:save.fit,inv:0,happy:0,ouch:0,sq:0,spin:t*6,ring:fullRing(),pose:null,fly:0,hook:null});q.globalAlpha=.85*k;q.save();q.translate(e.x,e.y-e.n-134);if(flipped())q.scale(-1,1);lettering(q,'You, take '+Echo.old.take,0,0,17,'#fff');q.restore();q.globalAlpha=1}}
  if(L.party)partyLights(q,v);
  if(Run.time<1.5)drawArrive(q);
  if(!L.mirror)drawHero(q);if(L.zones.length)drawHops(q);
  if(!L.paper&&i!=4&&i!=AUD)drawTufts(q,v,li);
  STORYART[i]?.front?.(q,v,seen);if(L.sleepy)drawSleepy(q);
  /* nobody knows that there is a room there, until they are in it */
  for(const r of L.rooms)if(r.cover>0&&(r.x+r.n)*T>x0&&r.x*T<x1){q.globalAlpha=r.cover;const inn=(x,y)=>x>=r.x&&x<r.x+r.n&&y>=r.y&&y<r.y+r.m,full=(x,y)=>inn(x,y)||(L.col[x]?.[y]==1);
    for(let x=r.x-1;x<=r.x+r.n;x++)for(let y=r.y-1;y<=r.y+r.m;y++){if(y<0||!full(x,y))continue;const X=x*T,Y=(ROWS-1-y)*T,d=inn(x,y)||full(x,y+1)?full(x,y+1)&&full(x,y+2)&&!full(x,y+3)?.14:.22:0;if(!d)continue;q.drawImage(soil(i,(x*7+y*3)%11),X,Y,T+.6,T+.6);q.fillStyle='rgba(0,0,0,'+d+')';q.fillRect(X,Y,T+.6,T+.6);for(const s of[-1,1])if(!full(x+s,y)){q.fillStyle=s<0?'#ffffff1c':'#00000026';q.fillRect(s<0?X:X+T-6,Y,6,T+.6)}}q.globalAlpha=1}
  if(L.help)pencil(q,L.help.x,L.help.y+Math.sin(t*46)*6,.5);
  for(const b of bits){q.globalAlpha=Math.min(1,b.l*3);q.fillStyle=b.c;q.save();q.translate(b.x,b.y);if(b.k==1){q.scale(b.r/16,b.r/16);q.fill(heartP)}else if(b.k==2)el(q,0,0,b.r*.45,b.r*.6);else if(b.k==5)spark(q,0,0,b.r*(.6+.4*Math.sin(b.l*22)),b.c);else if(b.k==4){/* a scrap of paper */q.rotate(b.a+b.l*5);q.scale(1,Math.cos(b.l*11+b.a));q.fillRect(-b.r*.6,-b.r*.4,b.r*1.2,b.r*.8)}else if(b.k==3){/* a petal, in no hurry */q.translate(Math.sin(b.l*4+b.a)*16,0);q.rotate(Math.sin(b.l*3.2+b.a)*1.1+b.a*.3);q.scale(.17*b.r,.17*b.r*(.55+.45*Math.abs(Math.cos(b.l*3+b.a))));q.drawImage(petalSpr(save.fit,'#fff',b.c),-130,-150,260,270)}else{q.rotate(b.a+b.l*6);el(q,0,0,b.r*.7,b.r*.38)}q.restore()}q.globalAlpha=1;
  q.restore();
  if(L.water)drawWater(q,v,i,sx,sy);
  if(L.dark&&!Zn)drawDark(q,v);
  if(!Zn)STORYART[i]?.air?.(q,v);
  q.save();q.translate(sx,sy);
  for(const h of L.hints)if(seen(h.x,60)&&Math.abs(h.x-P.x)<620)drawHint(q,h);
  for(const n of[...L.npcs,...L.props])if(n.say&&seen(n.x,300))bubble(q,n.x,n.y-(n.tall?n.tall+130:n.top||{franklin:136,josephine:96,maybe:66,temp:66}[n.k]||78),n.say,t-n.sayT,n.k=='maybe'?1.1:1);
  STORYART[i]?.words?.(q,v);
  for(const p of pops){q.globalAlpha=Math.min(1,p.l*3);const hw=Math.min(v.w/2,p.s.length*7+16);q.save();q.translate(cl(p.x,cam.x+hw,cam.x+v.w-hw),p.y);if(flipped())q.scale(-1,1);lettering(q,p.s,0,0,27,p.c);q.restore()}q.globalAlpha=1;
  q.restore();
  if(Zn){Zn.front?.(q,v);Zn.air?.(q,v)}else{drawFront(q,i,L.paper?.7:cine?.5:1);WEATHER[i]?.(q,v)}
  if(L.flip>.001)turnOver(q,v);
  base();vignette(q,v,i);
  if(flash>0){q.globalAlpha=Math.min(1,flash);q.fillStyle=L.dark?'#fff3d0':'#fff';q.fillRect(0,v.top,v.w,v.h);q.globalAlpha=1}
  bars+=((cine?1:0)-bars)*.12;if(bars>.01){const b=v.h*(v.h>v.w?.05:.085)*bars;q.fillStyle='#0b0b0d';q.fillRect(0,v.top,v.w,b);q.fillRect(0,v.top+v.h-b,v.w,b+1)}
  if(snapQ&&(snapQ.in-=1/60)<=0){takeSnap(snapQ);snapQ=null}
  if(L.i==4&&(L.tick=(L.tick||0)+1)%3==0){const m=canvasOf('mon',200,Math.round(200*H/W));m.getContext('2d').drawImage(cv,0,0,m.width,m.height)}
}
let bars=0;
const vignette=(q,v,i)=>{const c=spr('vig',160,100,p=>{const e=p.createRadialGradient(80,50,34,80,50,98);e.addColorStop(0,'#00000000');e.addColorStop(1,'#000000');p.fillStyle=e;p.fillRect(0,0,160,100)},1);q.globalAlpha=[.16,.3,.2,.4,.38,.05,.34][i]||.2;q.drawImage(c,0,v.top,v.w,v.h);q.globalAlpha=1};

/* a little mist between the background and the stage, so the stage reads clearly */
const mist=(c,a,b,k)=>(q,v)=>{q.fillStyle=lin(q,a*T,b*T,c+'00',c+k);q.fillRect(0,a*T,v.w,v.top+v.h-a*T+2)};
const HAZE=[mist('#fff3c8',4,12,'5c'),mist('#c4d8cc',2,11,'80'),mist('#ffb27a',4,12,'50'),null,mist('#24262d',2,11,'66'),null,mist('#7f9ad0',4,9,'50')];

/* ---------- the ground ---------- */
function drawTiles(q,v,i){
  /* the back wall of a hidden room */
  for(const r of L.rooms){if(r.x*T>cam.x+v.w||(r.x+r.n)*T<cam.x)continue;const fill=(x,y)=>{const X=x*T,Y=(ROWS-1-y)*T;q.drawImage(soil(i,((x*5+y*7)%11+11)%11),X,Y,T+.6,T+.6)};for(let x=r.x;x<r.x+r.n;x++)for(let y=r.y;y<r.y+r.m;y++)fill(x,y);if(r.up!=null)for(const x of[r.up,r.up+1])for(let y=r.y+r.m;y<r.top;y++)fill(x,y);
    q.fillStyle='rgba(12,6,10,.62)';q.fillRect(r.x*T,(ROWS-r.y-r.m)*T,r.n*T+.6,r.m*T);if(r.up!=null)q.fillRect(r.up*T,(ROWS-r.top)*T,2*T+.6,(r.top-r.y-r.m)*T);const c=L.card;if(c&&!c.got&&c.x>r.x*T&&c.x<(r.x+r.n)*T)stamp(q,glow('#fff0c0',150),c.x,c.y,1.1)}
  const a=Math.max(0,Math.floor(cam.x/T)-1),b=Math.min(L.x-1,Math.ceil((cam.x+v.w)/T)+1),lo=Math.max(0,ROWS-2-Math.floor((cam.y+v.top+v.h)/T)),hi=ROWS-Math.floor((cam.y+v.top)/T),bot=cam.y+v.top+v.h+40,tops=[],drips=[];
  for(let x=a;x<=b;x++){const c=L.col[x];if(!c||!c.length)continue;const m=Math.min(c.length-1,hi);
    for(let y=m;y>=lo;y--){const k=c[y];if(!k)continue;const X=x*T,Y=(ROWS-1-y)*T;
      if(k==1){
        if(!y){q.fillStyle=i==4?'#101114':LOOK[i].dirt;q.fillRect(X,Y,T+1,bot-Y);
          /* tall screens can see further down */
          if(!L.paper)for(let n=1,Y2=Y+T;Y2<bot-40;n++,Y2+=T){q.drawImage(soil(i,((x*7-n*3)%11+11)%11),X,Y2,T+.6,T+.6);q.fillStyle='rgba(0,0,0,'+Math.min(.62,.22+n*.09)+')';q.fillRect(X,Y2,T+.6,T+.6)}}
        q.drawImage(soil(i,(x*7+y*3)%11),X,Y,T+.6,T+.6);
        if(c[y+1]==1){const d=c[y+2]==1?c[y+3]==1?.22:.14:.07;q.fillStyle='rgba(0,0,0,'+d+')';q.fillRect(X,Y,T+.6,T+.6)}
        for(const s of[-1,1])if(cell(x+s,ROWS-1-y)!=1){q.fillStyle=s<0?'#ffffff1c':'#00000026';q.fillRect(s<0?X:X+T-6,Y,6,T+.6)}
        if(c[y+1]!=1)tops.push([x,X,Y]);if(i==3&&y>0&&!c[y-1])drips.push([x,X,Y+T]);
      }else if(k==4)q.drawImage(branch(i,x%3),X-8,Y-12,T+16,44);
      else if(k==6){const s=L.shown[x];if(s!=null&&t-s<.9){q.globalAlpha=1-(t-s)/.9;ghostTile(q,X,Y);q.globalAlpha=1}}
      else if(k==8)q.drawImage(hay(i,(x+y)%3),X,Y,T+.6,T+.6);
      else if(k==7);                                           // a closed curtain, drawn with the stage
      else if(k==5)q.drawImage(cracked(i,(x+y)%3),X,Y,T+.6,T+.6);
      else q.drawImage(wood(i,x%3),X,Y,T,T);
    }}
  for(const[x,X,Y]of drips)q.drawImage(drip(i,x%5),X,Y-1,T,64);
  for(const[x,X,Y]of tops)q.drawImage(L.edge&&x<L.edge?cardTurf(x%3):turf(L.dark&&i===3&&Y<(ROWS-L.dark+1)*T?0:i,x%5),X-6,Y-22,T+12,56);
}
const goldHeart=(q,h,k,i)=>{const a=q.globalAlpha;stamp(q,glow('#ffd84a',62),h.x,h.y);q.globalAlpha=a*(save.lv[i]?.gold[k]?.45:1);heart(q,h.x,h.y+Math.sin(t*3+k)*4,1.5,GOLD);q.globalAlpha=1};
const ghostTile=(q,X,Y)=>{q.fillStyle='#dfe8ff';rrect(q,X-.5,Y,T+1,14,3);q.fill();q.fillStyle='#8fa8ff80';q.fillRect(X,Y+10,T,4)};
/* a few blades in front of his feet */
function drawTufts(q,v,i){const a=Math.max(1,Math.floor(cam.x/T)-1),b=Math.min(L.x-2,Math.ceil((cam.x+v.w)/T)+1);
  for(let x=a;x<=b;x++){if(rnd(x*13+i)>.34)continue;const c=L.col[x];if(!c)continue;for(let y=c.length-1;y>=0;y--)if(c[y]==1&&!c[y+1]){const Y=(ROWS-1-y)*T;if(Y<cam.y+v.top-20||Y>cam.y+v.top+v.h+20)continue;const li=L.dark&&i===3&&y+1>=L.dark?0:i,sw=Math.abs(P.x-x*T-24)<40?P.vx*.02:0;q.drawImage(tuftSpr(li,x%4),x*T-10+sw,Y-26,70,44)}}
}
/* on the unfinished page the ground is a pencil line */
function inkLines(q,v){
  const a=Math.max(0,Math.floor(cam.x/T)-1),b=Math.min(L.x-1,Math.ceil((cam.x+v.w)/T)+1),k=boil(),j=n=>(rnd(n+k*31)-.5)*1.8,al=1-smooth(L.dawn||0);if(al<.02)return;
  q.globalAlpha=al*.9;q.strokeStyle='#4a5058';q.lineWidth=2.6;q.lineCap='round';q.beginPath();
  for(let x=a;x<=b;x++){const c=L.col[x];if(!c?.length)continue;for(let y=0;y<c.length;y++){if(c[y]!=1&&c[y]!=2)continue;const X=x*T,Y=(ROWS-1-y)*T;
    if(!c[y+1]||c[y+1]==4){q.moveTo(X-1,Y+j(x));q.quadraticCurveTo(X+T/2,Y+j(x+9)*1.6,X+T+1,Y+j(x+1))}
    for(const s of[0,1])if(!solid(x+(s?1:-1),ROWS-1-y)){q.moveTo(X+s*T+j(y+x),Y);q.lineTo(X+s*T+j(y+x+5),Y+T)}
    if(c[y]==2){q.moveTo(X+7,Y+8);q.lineTo(X+T-8,Y+T-8)}
    else if(!c[y+1]&&x%3==0){q.moveTo(X+8,Y+12);q.lineTo(X+22,Y+25);q.moveTo(X+18,Y+11);q.lineTo(X+34,Y+27)}}}
  q.stroke();q.globalAlpha=1;
}

/* ---------- things to stand on ---------- */
function drawPlat(q,m,i){
  if(m.k=='boat'||m.k=='drop'||m.k=='daisy')drawElse(q,m);else if(m.k=='key'||m.k=='sheep'||m.k=='zee')dreamPlat(q,m);
  else if(m.k=='leaf'){q.save();q.translate(m.x+m.w/2,m.y);const w=m.w;
    if(i==6){q.fillStyle=lin(q,-4,20,'#dfe8ff','#7f93d8');rrect(q,-w/2,0,w,17,8);q.fill();stamp(q,glow('#cfdcff',60),0,8)}
    else{q.fillStyle=lin(q,-6,24,i==2?'#ffcf6a':'#b6e07a',i==2?'#c4702a':'#4d8f45');q.beginPath();q.moveTo(-w/2-10,4);q.quadraticCurveTo(-20,-8,w/2-8,0);q.quadraticCurveTo(w/2+10,0,w/2+16,-6);q.quadraticCurveTo(w/2,28,-10,26);q.quadraticCurveTo(-w/2,22,-w/2-10,4);q.fill();line(q,'#ffffff70',2,-w/2,6,0,6,w/2+8,2);for(let k=-2;k<3;k++)line(q,'#ffffff48',1.4,k*20,5,k*20+10,14,k*20+7,20)}q.restore()}
  else if(m.k=='cloud'){const c=puffSpr(m.w),k=m.z;q.save();q.translate(m.x+m.w/2,m.y+26);q.scale(1+k*.16,1-k*.3);q.drawImage(c,-m.w/2-30,-50,m.w+60,96);q.restore()}
  else if(m.k=='pad'){const c=padSpr(m.w);q.globalAlpha=cl(1.5-m.z/40,.15,1);q.drawImage(c,m.x-8,m.y-9,c.w,c.h);q.globalAlpha=1}
  else if(m.k=='crumb'){if(m.off)return;const s=m.f&&m.f<.62?Math.sin(t*60)*2.4:0,k=m.back?cl((t-m.back)*2.5,0,1):1;q.save();q.globalAlpha=k;q.translate(m.x+m.w/2+s,m.y+(m.f>.62?0:s*.4));q.rotate(m.f>.62?(m.y-m.y0)*.0012:s*.012);
    for(const[d,c1,c2]of[[1,'#e88a3a','#a8452a'],[-1,'#ffb84a','#cf6a2c']]){q.save();q.scale(d,1);q.fillStyle=lin(q,-8,26,c1,c2);q.beginPath();q.moveTo(-m.w*.54,2);q.lineTo(-m.w*.34,-6);q.lineTo(-m.w*.2,0);q.lineTo(0,-7);q.lineTo(m.w*.16,0);q.lineTo(m.w*.34,-5);q.lineTo(m.w*.5,4);q.quadraticCurveTo(m.w*.2,28,-m.w*.1,22);q.quadraticCurveTo(-m.w*.4,22,-m.w*.54,2);q.fill();q.restore()}line(q,'#7a2f1e80',2,-m.w*.44,4,0,10,m.w*.44,4);q.restore()}
  else if(m.k=='flip'){const on=!m.off,A=m.grp==0;q.save();q.translate(m.x,m.y);
    if(on){q.fillStyle='#8a6238';q.fillRect(0,4,m.w,14);q.fillStyle=A?'#e2475a':'#3f7fd0';rrect(q,0,0,m.w,13,3);q.fill();q.fillStyle='#ffffff40';q.fillRect(3,2,m.w-6,3);q.fillStyle='#fff';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText(A?'ACTION':'CUT',m.w/2,10.6)}
    else{q.setLineDash([7,6]);q.strokeStyle=A?'#ff8a98a0':'#8fc0ffa0';q.lineWidth=2.4;rrect(q,1,1,m.w-2,13,3);q.stroke();q.setLineDash([])}q.restore()}
  else if(m.k=='ride'){if(m.who=='duchess')duchess(q,m);else if(m.who=='letter')bigLetter(q,m);else if(m.who=='worm')worm(q,m);else if(!L.paper)duck(q,m)}
  else if(m.k=='rise'&&(m.go||St.up)){const x=m.x+m.w/2,b=(ROWS-4)*T;/* Maybe's stem */
    line(q,'#3f7d3a',16,x,b,x+Math.sin(t*2)*4,(b+m.y)/2,x,m.y+10);line(q,'#8fcf6a',6,x-3,b,x-3+Math.sin(t*2)*4,(b+m.y)/2,x-3,m.y+10);
    for(let y=b-90,k=0;y>m.y+50;y-=120,k++){const s=k%2?1:-1;q.fillStyle='#5fae4a';q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+s*40,y-46,x+s*88,y-30);q.quadraticCurveTo(x+s*50,y+4,x,y);q.fill()}
    q.fillStyle=lin(q,m.y-4,m.y+24,'#9be07a','#4a9440');q.beginPath();q.moveTo(m.x-6,m.y+4);q.quadraticCurveTo(x,m.y-7,m.x+m.w+6,m.y+4);q.quadraticCurveTo(x,m.y+36,m.x-6,m.y+4);q.fill();line(q,'#e2ffc480',2,m.x+8,m.y+6,x,m.y+2,m.x+m.w-8,m.y+6)}
}
function drawSpring(q,s){
  if(s.k=='frog'){frog(q,{x:s.x,y:s.y,z:s.z,s:1.12,d:s.x>P.x?-1:1});return}
  const k=1-s.z*.5+(s.z<.5?s.z*.3:0);q.save();q.translate(s.x,s.y);q.scale(1/k**.5,k);
  if(s.k=='tramp'){for(const x of[-34,34])line(q,'#565c66',5,x,0,x*.86,-26);q.fillStyle='#22252b';q.beginPath();q.ellipse(0,-27,42,8,0,0,TAU);q.fill();q.strokeStyle='#3f7fd0';q.lineWidth=5;q.stroke();q.fillStyle='#ffffff20';el(q,-8,-29,20,3)}
  else{const gl=s.k=='glow';if(gl)stamp(q,glow('#5affc8',90),0,-34,1+Math.sin(t*2)*.05);q.drawImage(drumSpr(gl),-52,-80,104,84);if(s.z>.03){q.strokeStyle='#ffffff';q.globalAlpha=s.z;q.lineWidth=3;for(const r of[1,1.5]){q.beginPath();q.ellipse(0,-57,40*r*(1.5-s.z*.5),10*r*(1.5-s.z*.5),0,0,TAU);q.stroke()}q.globalAlpha=1}}
  q.restore();
}
/* the bells he bites. They hang from something out of shot. */
const HOOKC=[['#c9a6ff','#7a4fd0'],['#ff9ac8','#c43a80'],['#ffd27a','#d9742a'],['#8affdc','#1f9a80'],['#ff8a98','#c22a40'],['#ffffff','#e6e9ee'],['#dfe8ff','#8296e8']];
function drawHook(q,h,i){
  const[a,b]=HOOKC[i],sw=calm?0:Math.sin(t*1.6+h.x)*.07+Math.sin(t*30)*h.z*.2;q.save();q.translate(h.x,h.y);if(i==3||i==6)stamp(q,glow(a,70),0,6);
  line(q,i==4?'#c8b48a':i==5?'#4a5058':i==6?'#cfdcff70':'#5f8f4a',i==4?3:2.6,0,L.dark?Math.max(-900,(ROWS-L.dark+1)*T-h.y):-900,0,-24);q.rotate(sw);
  const near_=Math.abs(P.x-h.x)<150&&P.y-P.h-h.y<250;if(near_){q.strokeStyle='#ffffff';q.globalAlpha=.35+.3*Math.sin(t*6);q.lineWidth=2.5;q.beginPath();q.arc(0,4,34+Math.sin(t*6)*3,0,TAU);q.stroke();q.globalAlpha=1}
  if(i==5){q.fillStyle='#fffef8';q.strokeStyle='#4a5058';q.lineWidth=2.4}else q.fillStyle=lin(q,-24,24,a,b);
  q.beginPath();q.moveTo(-6,-26);q.bezierCurveTo(-24,-14,-17,8,-26,20);q.quadraticCurveTo(-17,16,-13,25);q.quadraticCurveTo(-5,17,0,26);q.quadraticCurveTo(5,17,13,25);q.quadraticCurveTo(17,16,26,20);q.bezierCurveTo(17,8,24,-14,6,-26);q.closePath();q.fill();if(i==5)q.stroke();
  q.fillStyle=i==5?'#4a5058':'#fff7d0';for(const x of[-6,0,6]){line(q,i==5?'#4a5058':'#fff7d0',1.6,x*.5,8,x,28+Math.abs(x)*-.4);el(q,x,29+Math.abs(x)*-.4,2.4,3)}
  if(i!=5){line(q,'#ffffff70',2.4,-10,-14,-13,2,-15,12);q.fillStyle='#5f9a4a';el(q,0,-26,8,5)}q.restore();
}
/* marks: where the scene picks up again. A strip of tape on the floor, and a heart on a vine. */
function drawMark(q,f,i){
  q.save();q.translate(f.x,f.y);q.fillStyle='#fffbe0';q.globalAlpha=.9;q.save();q.scale(1,.42);q.rotate(.5);q.fillRect(-22,-5,44,10);q.rotate(-1);q.fillRect(-22,-5,44,10);q.restore();q.globalAlpha=1;
  if(i==4){line(q,'#565c66',5,0,0,0,-96);line(q,'#565c66',4,-16,0,0,-20);line(q,'#565c66',4,16,0,0,-20)}
  else if(i==5){line(q,'#4a5058',3,0,0,5,-50,0,-98)}
  else{line(q,'#6b4328',7,0,0,4,-50,0,-98);line(q,'#6fae5a',3,0,0,-9,-50,0,-94);q.fillStyle='#6fae5a';for(const[x,y,r]of[[-7,-36,.6],[8,-58,-.5],[-6,-78,.6]])el(q,x,y,7,4,r)}
  if(f.on)stamp(q,glow('#ff8fb0',60),0,-110);heart(q,0,-110,1.5+(f.on?Math.sin(t*6)*.1:0),f.on?RED:'#8d9499');q.restore();
}
function drawReel(q,x,y,s=1,had){
  q.save();q.translate(x,y);q.scale(s,s);stamp(q,glow('#fff3a8',56),0,0);q.globalAlpha=had?.5:1;q.rotate(calm?0:t*.8);q.fillStyle='#e8ebf0';el(q,0,0,25,25);q.fillStyle='#8d949e';el(q,0,0,22,22);q.fillStyle='#2b2f36';for(let i=0;i<5;i++){const a=i/5*TAU;el(q,Math.cos(a)*13,Math.sin(a)*13,5.4,5.4)}q.fillStyle='#e8ebf0';el(q,0,0,5,5);q.restore();
}
/* somebody's post */
function drawPost(q,c,had,a=1){
  if(a<=0)return;q.save();q.translate(c.x,c.y+(calm?0:Math.sin(t*2.2)*5));q.globalAlpha=a*(had?.5:1);stamp(q,glow('#fff6d8',60),0,0);q.rotate(-.12+(calm?0:Math.sin(t*1.4)*.08));q.fillStyle='#fffdf4';q.strokeStyle='#c9b48a';q.lineWidth=1.6;rrect(q,-25,-17,50,34,3);q.fill();q.stroke();
  line(q,'#c9b48a',1.4,2,-12,2,12);for(let i=0;i<4;i++)line(q,'#6b7fa8',1.4,-20,-9+i*6,-4-i%2*4,-9+i*6);q.fillStyle='#ff9fb8';q.fillRect(11,-12,9,11);q.fillStyle='#fff';el(q,15.5,-6.5,2.4,2.4);for(let i=0;i<2;i++)line(q,'#6b7fa8',1.4,7,5+i*5,20,5+i*5);q.restore();
}
function drawPike(q,f){
  if(f.bub)for(let i=0;i<4;i++){const k=(t*3+i*.3)%1;q.strokeStyle='#ffffffb0';q.lineWidth=2;q.beginPath();q.arc(f.x+(i-1.5)*9+Math.sin(i*4)*3,L.water-k*16,3+k*4,0,TAU);q.stroke()}
  if(!f.in)carol(q,f.x,f.y,f.rot,f.open,.86);
}
const rock=(q,f)=>{q.save();q.translate(f.x+(f.shake&&!f.down?Math.sin(t*60)*3:0),f.y);q.rotate(f.down?f.y*.01:0);q.fillStyle='#8a7886';poly(q,-22,4,-14,-18,6,-22,22,-8,20,12,4,22,-14,18);q.fill();q.fillStyle='#ffffff28';poly(q,-14,-14,6,-18,2,-6,-10,-2);q.fill();q.fillStyle='#00000030';poly(q,20,12,4,22,-14,18,0,10);q.fill();q.restore()};

/* ---------- people ---------- */
function drawNpc(q,n){
  switch(n.k){
   case'gary':snail(q,{x:n.x,y:n.y,gary:1,d:1,hat:n.hat,sketch:n.sketch,s:1.15});break;
   case'franklin':/* his bus stop */line(q,'#8a949a',5,n.x+74,n.y,n.x+74,n.y-128);q.fillStyle='#3f8256';el(q,n.x+74,n.y-138,22,22);q.fillStyle='#fff';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText('POND',n.x+74,n.y-134);q.fillStyle='#6b5a48';q.fillRect(n.x-54,n.y-20,104,7);q.fillRect(n.x-46,n.y-14,7,14);q.fillRect(n.x+36,n.y-14,7,14);
     if(!St.met)frog(q,{x:n.x-4,y:n.y-20,tie:1,brolly:1,letter:!n.had&&!St.letter,talk:n.talk,s:1.25,d:1});break;
   case'josephine':q.fillStyle='#6b5238';rrect(q,n.x-56,n.y-22,112,22,10);q.fill();q.fillStyle='#8a6d4c';el(q,n.x-52,n.y-11,8,11);if(!(St.met&&P.x>n.x+500))frog(q,{x:n.x,y:n.y-20,pearls:1,letter:St.letter==2,talk:n.talk,s:1.2,d:-1,c:['#dfe58a','#9fb044','#5f7422']});break;
   case'maybe':if(!n.grow)maybe(q,n);else{const k=smooth((t-(n.at||-9))*.9);line(q,'#5fae4a',6,n.x,n.y,n.x+3,n.y-40*k,n.x,n.y-78*k);q.fillStyle='#5fae4a';for(const s of[-1,1]){q.beginPath();q.moveTo(n.x,n.y-6);q.quadraticCurveTo(n.x+s*26,n.y-32*k,n.x+s*44,n.y-14);q.quadraticCurveTo(n.x+s*22,n.y-4,n.x,n.y-6);q.fill()}stamp(q,glow('#ffe34a',80),n.x,n.y-84*k);q.save();q.translate(n.x,n.y-86*k);q.scale(2*k,2*k);q.rotate(Math.sin(t*1.4)*.05);q.drawImage(bloomSpr('dandelion'),-42,-42,84,84);q.restore();if(k>.8){eyeball(q,n.x-9,n.y-90,5.4,n.lx||0,0);eyeball(q,n.x+9,n.y-90,5.4,n.lx||0,0);line(q,'#7a4a0a',2.2,n.x-6,n.y-79,n.x,n.y-74,n.x+6,n.y-79)}n.top=150}break;
   case'temp':temp(q,n);break;
  }
}
const outCirc=k=>Math.sqrt(1-(1-k)*(1-k));
/* a bubble with something in it */
const bubbleSpr=()=>spr('bubble',120,120,q=>{q.translate(60,60);q.fillStyle=rad(q,-10,-14,58,'#ffffff08','#cfe9ff20','#bfe0ff70');el(q,0,0,48,48);q.strokeStyle='#ffffffc0';q.lineWidth=3;q.beginPath();q.arc(0,0,47,0,TAU);q.stroke();q.strokeStyle='#ffb3d860';q.lineWidth=4;q.beginPath();q.arc(0,0,42,.4,1.9);q.stroke();q.strokeStyle='#a8e8ff80';q.beginPath();q.arc(0,0,42,2.3,3.6);q.stroke();q.fillStyle='#ffffffd8';el(q,-20,-24,11,6,-.7);el(q,-29,-10,3.4,3.4)});
function drawBubble(q,b){
  const y=b.y+Math.sin(t*1.8+b.ph)*6,w=calm?0:Math.sin(t*2.6+b.ph)*.035;q.save();q.translate(b.x,y);
  if(b.k=='petal'){const w=wearing(),i=w.indexOf(0),h=i<0?hueAt(b.n%Math.max(1,ownPetals())):hueAt(i);q.save();q.rotate(Math.sin(t*1.3+b.ph)*.35);q.translate(0,20);q.scale(.17,.17);q.drawImage(petalSpr(save.fit,'#fff',h),-130,-258,260,270);q.restore()}
  else for(const[x,y,s]of[[-11,5,.62],[10,8,.66],[0,-10,.7]])heart(q,x,y+Math.sin(t*3+x)*2,s,RED);
  q.scale(1+w,1-w);q.drawImage(bubbleSpr(),-42,-42,84,84);q.restore();
}
/* nobody move */
const statue=(q,f)=>{q.globalAlpha=.5+.14*Math.sin(t*9+f.x);stamp(q,glow('#b58cff',46),f.x,f.y);q.globalAlpha=1};
/* somebody turned the lights down, and pointed one at him */
function partyLights(q,v){
  const D=L.party,k=Math.min(1,D.t*5)*cl((DANCET+.5-D.t)*3,0,1),c=TINT[D.k],x=P.x,y=P.y-60;q.save();q.globalAlpha=k*.62;const e=q.createRadialGradient(x,y,70,x,y,460);e.addColorStop(0,'#12081a00');e.addColorStop(.4,'#12081a80');e.addColorStop(1,'#12081ae0');q.fillStyle=e;q.fillRect(cam.x-80,cam.y+v.top-80,v.w+160,v.h+160);
  if(!calm){q.globalCompositeOperation='lighter';for(let i=0;i<10;i++){const a=i/10*TAU+D.t*(i%2?1.5:-1.2);q.globalAlpha=k*.26;q.fillStyle=TINT[HUES[(HUES.indexOf(D.k)+(i%3?0:i))%7]][1];poly(q,x,y,x+Math.cos(a-.075)*620,y+Math.sin(a-.075)*620,x+Math.cos(a+.075)*620,y+Math.sin(a+.075)*620);q.fill()}q.globalAlpha=k*.5;stamp(q,glow(c[1],170),x,y,1.3+.1*Math.sin(D.t*19));q.globalCompositeOperation='source-over'}
  q.globalAlpha=k*.8;q.fillStyle=c[1];q.beginPath();q.ellipse(x,P.y+2,74,13,0,0,TAU);q.fill();q.globalAlpha=k*.6;q.fillStyle='#fff';q.beginPath();q.ellipse(x,P.y+2,50,8,0,0,TAU);q.fill();q.restore();
}
/* the wheel: every color has a place of its own, and the ones he hasn't got yet are only an outline */
function drawWheel(q,v){
  const W=Wheel,a=Math.min(1,(performance.now()-W.at)/170),k=outBack(a),R=Math.min(v.w,v.h)*.36,cx=v.w/2,cy=v.top+v.h*(v.h>v.w?.4:.46),own=W.list(),now=performance.now()/1000;
  q.fillStyle='#150c1cb0';q.globalAlpha=a;q.fillRect(0,v.top,v.w,v.h);q.globalAlpha=1;q.save();q.translate(cx,cy);if(flipped())q.scale(-1,1);
  for(const h of HUES){const n=own.filter(x=>x==h).length,on=W.sel==h,g=W.ang(h)+Math.PI/2,s=R/250*k*(on?1.16:1)*(n?1:.86);q.save();q.rotate(g+(calm||!n?0:Math.sin(now*2+HUES.indexOf(h))*.02));
    if(n){if(on)stamp(q,glow(TINT[h][1],90),0,-R*.7,1.5);q.globalAlpha=W.sel&&!on?.55:1;q.save();q.scale(s,s);q.drawImage(petalSpr(save.fit,'#fff',h),-130,-262,260,270);q.restore();
      q.save();q.translate(0,-R*(on?.86:.74));q.rotate(-g);if(n>1){q.fillStyle='#1e1f21e0';el(q,0,0,R*.115,R*.115);q.fillStyle='#fff';q.font=Math.round(R*.14)+'px '+BIG;q.textAlign='center';q.fillText(n,0,R*.05)}q.restore()}
    else{q.globalAlpha=hasHue(h)?.5:.28;q.save();q.scale(s,s);q.strokeStyle=hasHue(h)?TINT[h][1]:'#fff';q.lineWidth=9;q.setLineDash([22,18]);q.stroke(new Path2D(PSHAPE));q.setLineDash([]);q.restore()}
    q.restore()}
  /* his face in the middle, looking at the one you're leaning towards */
  q.globalAlpha=1;q.save();const f=R*.0017*k;q.scale(f,f);q.translate(-355,-505);const A=W.sel?W.ang(W.sel):0;face(q,{ring:[],spin:0,lw:15,eye:1.35,out:'#fff',lx:W.sel?Math.cos(A)*1.2:0,ly:W.sel?Math.sin(A)*1.2:0,happy:!!W.sel,shut:now%3.1<.1?1:0});q.restore();
  const w=W.sel?DANCES[W.sel]:null,ty=R*1.34;q.textAlign='center';q.fillStyle='#1e1f21ee';const s1=w?w[0]:touchy()?W.stay?'Tap a petal':'Slide to a petal, and let go':'Point with the arrows, and let go',s2=w?w[1]:'Dancing uses the petal up';q.font='900 25px '+BIG;let bw=q.measureText(s1).width;q.font='800 16px '+BODY;bw=Math.max(bw,q.measureText(s2).width)+40;rrect(q,-bw/2,ty-30,bw,66,16);q.fill();q.strokeStyle=W.sel?TINT[W.sel][1]:'#ffffff70';q.lineWidth=3;q.stroke();q.fillStyle=W.sel?TINT[W.sel][0]:'#fff';q.font='900 25px '+BIG;q.fillText(s1,0,ty);q.fillStyle='#d5dbe0';q.font='800 16px '+BODY;q.fillText(s2,0,ty+24);
  q.restore();
}
function pose(){const D=P.dance;return{...P,ring:wearing(),pose:P.fallD?{rot:Math.sin(t*.9)*.55,arms:[-2+Math.sin(t*8)*.3,-1.1+Math.cos(t*8)*.3],legs:[[-13+Math.sin(t*5)*4,-3],[17+Math.cos(t*5)*4,-8]],n:6}:D?POSE[D.k](Math.min(1,D.t/DANCET),Math.min(1,D.t/DANCET)*BEATS):Portal.on?Portal.w<.62?POSE.orange(Portal.w/.62,Portal.w/.62*2):POSE.white(cl((Portal.w-.62)/.8,0,1),0):null,ground:P.ground||D?1:0,out:L?.paper?'#3b4149':'#fff',near:0,fit:save.fit}}
function drawHero(q){
  if(P.fell||P.cut)return;
  if(P.inv>0&&P.inv<1.4&&P.ouch<=0&&!P.dance&&!(P.fever>0)&&mode=='play'&&!lock&&Math.floor(t*14)%2)return;
  const p=pose(),idle=P.still;p.bite=!!P.hook||P.hookT>.2;
  for(const h of L.hearts)if(!h.got&&Math.abs(h.x-P.x-P.face*60)<60&&Math.abs(h.y-(P.y-P.h-P.n))<60)p.happy=1;
  if(idle>1.2||cine){p.lx=0;p.ly=.1}else{p.lx=P.face*0+cl(P.vx/500,-.4,.6);p.ly=cl(P.vy/900,-.8,.8)}
  /* he looks at whatever you are pointing at */
  const w=t-pointer.look;if(w<2.4&&!cine){const k=cl((2.4-w)*2,0,1),py=L.flip>.5?1-pointer.y:pointer.y;p.lx=lerp(p.lx,cl((pointer.x*sceneV.w+cam.x-P.x)/170,-1.3,1.3),k);p.ly=lerp(p.ly,cl((py*sceneV.h+sceneV.top+cam.y-P.y+P.h*.75+P.n)/170,-1.1,1.1),k)}
  if(idle>6&&idle<9&&idle%3<1.4)p.wave=1;p.sit=idle>20?smooth((idle-20)*2):0;if(P.force)Object.assign(p,P.force);if(idle>45)p.shut=2;
  if(L.i==4&&L.boss?.on==1&&L.boss.st!='down')p.wow=P.ground&&Math.abs(P.vx)<20?1:0;
  p.of=maxPet();if(P.plant){p.sq=-.26;p.glide=0;p.shut=1}else if(P.wall){p.tilt=-.17;p.glide=0;p.wave=1;p.face=P.wall}
  if(P.fever>0&&!calm){const n=trail.length,k=P.fever<1.6?.4+.6*Math.abs(Math.sin(t*12)):1;for(let i=1;i<8;i++){const a=trail[n-1-i*6];if(!a)break;q.globalAlpha=k*(.62-i*.07);stamp(q,glow(TINT[HUES[(i+(t*9|0))%6]][1],46),a[0],a[1]-60,1.2-i*.1)}q.globalAlpha=k;stamp(q,glow('#ffb84a',84),P.x,P.y-62,1.1+Math.sin(t*11)*.06);q.globalAlpha=1}
  if(!calm&&L.zones.length&&zoneAt(P.x)?.k=='dream'&&Math.hypot(P.vx,P.vy)>120){const n=trail.length;for(let i=5;i>0;i--){const a=trail[n-1-i*6];if(!a||Math.hypot(a[0]-P.x,a[1]-P.y)>420)continue;q.globalAlpha=.5-i*.07;stamp(q,glow(TINT[HUES[(i+(t*4|0))%7]][1],44),a[0],a[1]-58,1.25-i*.1)}q.globalAlpha=1}
  if(P.magnet>0){q.globalAlpha=Math.min(1,P.magnet)*.6;stamp(q,glow('#ffe27a',100),P.x,P.y-62,1.3+Math.sin(t*13)*.1);q.globalAlpha=1}
  if(P.sun>.04&&!calm){const n=trail.length;for(let i=1;i<7;i++){const a=trail[n-1-i*8];if(!a)break;q.globalAlpha=P.sun*(.5-i*.065);stamp(q,glow('#ffc94a',46),a[0],a[1]-60,1.15-i*.09)}q.globalAlpha=P.sun;stamp(q,glow('#ffe89a',80),P.x,P.y-62,1.05+Math.sin(t*9)*.05);q.globalAlpha=1}
  if(P.swim){q.save();q.beginPath();q.rect(P.x-200,P.y-400,400,L.water+8-P.y+400);q.clip();guy(q,p);q.restore();q.globalAlpha=.4;guy(q,p);q.globalAlpha=1}else guy(q,p);
  const f=Four.b;if(f){bee(q,{...f,on:f.on,s:1.05});if(L.mirror)stamp(q,glow('#ffe27a',40),f.x,f.y)}
  /* a line, drawn in a hurry */
  for(const n of L.nets){const k=cl(n.slow?n.t/n.slow:n.t*8,0,1),w=n.slow?230:170,x=n.x-w/2,y=n.y+5+(n.slow?n.sag||0:Math.sin(Math.min(n.t,.5)*TAU*2)*9*Math.exp(-n.t*4));q.globalAlpha=n.keep?1:1-smooth(cl((n.t-(n.slow?1.4:.8))/.6,0,1));line(q,'#fffdf4',12,x,y,x+w*k*.5,y+3,x+w*k,y-1);line(q,'#3b4149',4.4,x,y,x+w*k*.5,y+3,x+w*k,y-1);for(let i=0;i<w*k-8;i+=13)line(q,'#3b4149',1.8,x+i+3,y+3,x+i+10,y+13);if(n.t<(n.slow?n.slow+.25:.5))pencil(q,x+w*k,y,.5+Math.sin(t*40)*.05);q.globalAlpha=1}
  const o=L.gift;if(o){const x=lerp(o.x0,P.x,o.u),y=lerp(o.y0,P.y-88,o.u)-Math.sin(o.u*Math.PI)*80;q.save();q.translate(x,y);if(!calm){q.rotate(t*.5);for(let i=0;i<9;i++){q.rotate(TAU/9);q.fillStyle='#fff3a83c';poly(q,0,0,150,-17,150,17);q.fill()}}q.restore();stamp(q,glow('#ffe27a',110),x,y,1+Math.sin(t*6)*.08);q.save();q.translate(x,y);q.rotate(calm?0:Math.sin(t*2.4)*.24);q.scale(.36,.36);q.drawImage(petalSpr(save.fit,'#fff',GIVES[o.k]),-130,-150,260,270);q.restore()}
}

/* ---------- one small badge for each move ---------- */
function badgeOf(q,k,x,y,s=1){
  q.save();q.translate(x,y);q.scale(s,s);q.fillStyle='#fffdf4';q.strokeStyle=GOLD;q.lineWidth=5;q.beginPath();q.arc(0,0,27,0,TAU);q.fill();q.stroke();
  if(k=='boost')bee(q,{x:1,y:2,on:1,s:1.05,f:1});
  else if(k=='plant'){line(q,'#4f9140',5,0,-15,0,4);poly(q,-9,2,9,2,0,14);q.fillStyle='#4f9140';q.fill();q.fillStyle='#ff9fb8';for(const a of[-2.5,-1.9,-1.2,-.6])el(q,Math.cos(a)*9,-13+Math.sin(a)*7,5,5);line(q,'#8a5a36',4,-15,17,15,17)}
  else if(k=='sun')q.drawImage(bloomSpr('sunflower'),-25,-25,50,50);
  else if(k=='fluff'){q.strokeStyle='#9aa3ad';q.lineWidth=1.5;for(let i=0;i<14;i++){const a=i/14*TAU;q.beginPath();q.moveTo(0,-3);q.lineTo(Math.cos(a)*15,-3+Math.sin(a)*15);q.stroke();q.fillStyle='#dfe6ec';el(q,Math.cos(a)*16,-3+Math.sin(a)*16,3,3)}line(q,'#6fae5c',3,0,0,0,21)}
  else if(k=='grip'){q.fillStyle='#8a8f98';q.fillRect(6,-19,9,38);q.fillStyle='#6cb552';for(let i=0;i<5;i++){q.save();q.translate(4,-2);q.rotate(-2.7+i*.5);el(q,9,0,9,4.6);q.restore()}el(q,2,-2,7,7)}
  else if(k=='net'){q.save();q.scale(.34,.34);pencil(q,-26,34,.7);q.restore()}
  q.restore();
}

/* ---------- small moving pictures that show how a move is done. Each draws around 0,0 (his feet) and says what the hands are doing ---------- */
const lob=(s,v,g)=>v*s-g*s*s/2;
const me=(q,o)=>guy(q,{x:0,y:0,vx:0,vy:0,face:1,sq:0,step:0,n:0,ring:fullRing(),spin:0,ground:1,ouch:0,happy:0,fly:0,fit:save.fit,out:'#fff',h:88,lx:.3,...o});
const bud=(q,x,k,b,s=1)=>drawFlower(q,{x,y:0,k,s,b,push:0,tilt:0},LOOK[0],0);
const DEMO={
 walk(q,s){const u=s%3,r=u<1.5,x=r?-62+u*83:62-(u-1.5)*83;me(q,{x,vx:r?240:-240,face:r?1:-1,step:s*10});return{x:r?1:-1}},
 jump(q,s){const u=s%1.7,a=u-.3,y=a<0?0:Math.max(0,lob(a,420,1050));me(q,{y:-y,ground:!y,vy:y?1050*a-420:0});return{j:u>.28&&u<.52}},
 float(q,s){const u=s%3.3,a=u-.3;let y=0,g=0;if(a>0){if(a<.4)y=lob(a,420,1050);else{y=Math.max(0,84-(a-.4)*42);g=y>0?1:0}}const x=-66+cl(a,0,2.4)*55;me(q,{x,y:-y,ground:!y,vx:y?150:0,vy:g?60:0,glide:g,spin:s*9});return{j:a>0&&y>0,x:y>0?.8:0}},
 stretch(q,s){const u=s%2.4,k=u<.4?0:u<.7?(u-.4)/.3:u<1.6?1:u<1.9?1-(u-1.6)/.3:0;if(u<.64||u>2.2)heart(q,0,-178,1);me(q,{n:62*k,happy:k>.9});return{y:u>.35&&u<1.6?-1:0}},
 bite(q,s){const u=s%2.8;let y=0,n=0,b=0,x=0;if(u>.4&&u<.7)n=66*(u-.4)/.3;else if(u>=.7&&u<1){b=1;const k=(u-.7)/.3;y=66*k;n=66*(1-k)}else if(u>=1){const a=u-1;y=Math.max(0,66+lob(a,330,760));x=Math.min(80,a*92)}line(q,'#5f8f4a',2.6,0,-260,0,-176);q.save();q.translate(0,-160);q.fillStyle='#b48af0';q.beginPath();q.moveTo(-6,-22);q.bezierCurveTo(-22,-12,-15,8,-24,20);q.lineTo(24,20);q.bezierCurveTo(15,8,22,-12,6,-22);q.fill();q.restore();me(q,{x,y:-y,n,ground:!y,bite:b||n>50,vx:x?160:0,vy:y&&!b?-100:0});return{y:u>.38&&u<1?-1:0,x:u>1&&u<1.9?1:0}},
 boost(q,s){const u=s%2.3,a=u-.25;let y=0,b=0;if(a>0){if(a<.42)y=lob(a,400,1000);else{y=Math.max(0,lob(.42,400,1000)+lob(a-.42,390,1000));b=a<.8?1:0}}bee(q,{x:b?2:-34,y:b?-y+13:-y-104+Math.sin(s*5)*5,on:1,s:1.1,f:1});if(b)for(let i=0;i<5;i++){q.fillStyle='#ffcf3faa';el(q,-20+i*10,-y+24+(a-.42)*60+i%2*8,4,4)}me(q,{y:-y,ground:!y,vy:y?-80:0});return{j:u>.22&&u<.42||u>.64&&u<.9}},
 plant(q,s){const u=s%2.8;let y=0,p=0;if(u>.2&&u<.62)y=lob(u-.2,430,1050);else if(u>=.62&&u<.76){y=88;p=1}else if(u>=.76&&u<.84){y=88*(1-(u-.76)/.08);p=1}const o=u>.84;[-104,-68,68,104].forEach((x,i)=>bud(q,x,['daisy','poppy','tulip','cornflower'][i],o?cl((u-.84-Math.abs(x)/520)*4,0,1):0,1.05));if(o&&u<1.5){const k=(u-.84)/.66;q.globalAlpha=1-k;q.strokeStyle='#fff3a8';q.lineWidth=4;q.beginPath();q.ellipse(0,-2,20+k*110,4+k*12,0,Math.PI,TAU);q.stroke();q.globalAlpha=1}me(q,{y:-y,ground:!y,vy:p?0:-60,sq:p?-.26:o&&u<1?.4:0,spin:p?s*34:0,happy:o});return{j:u>.18&&u<.4,y:u>.58&&u<.86?1:0}},
 sun(q,s){for(let i=0;i<7;i++){const x=((i*48-s*330)%336+336)%336-168;q.fillStyle='#ffffff30';q.fillRect(x,3,22,4)}for(let i=1;i<7;i++){q.globalAlpha=.5-i*.065;stamp(q,glow('#ffc94a',44),-i*18,-60,1.1-i*.09)}q.globalAlpha=1;stamp(q,glow('#ffe89a',74),0,-62);const u=s%1.6;if(u>.7){const a=u-.7;foeDraw(q,{kind:'beetle',x:26+a*190,y:-18-lob(a,360,900),vx:60,ph:0,r:20})}else foeDraw(q,{kind:'beetle',x:190-u*234,y:-18,vx:-60,ph:0,r:20});me(q,{vx:380,step:s*17,happy:1});return{x:1}},
 fluff(q,s){const u=s%5,y=cl(150-u*27,14,150);for(let i=0;i<9;i++){const a=(s*.5+i/9)%1;q.globalAlpha=Math.sin(a*Math.PI)*.9;const x=-10-a*70+Math.sin(i*7)*26,yy=-y-20-a*60+Math.cos(i*5)*30;line(q,'#fff',1.4,x,yy,x,yy+11);for(let k=-2;k<3;k++)line(q,'#fff',1.1,x,yy,x+k*4,yy-8+Math.abs(k))}q.globalAlpha=1;me(q,{x:Math.sin(s*1.4)*14,y:-y,ground:0,glide:1,vx:120,vy:40,spin:s*9});return{j:1,x:.7}},
 grip(q,s){const u=s%2.7,k=Math.min(2,Math.floor(u/.62)),a=u-k*.62;let y,off=0;if(u>1.86){y=150;off=0}else{y=k*50+(a<.2?0:Math.min(50,lob(a-.2,330,1050)));off=a>.2?Math.sin(Math.min(1,(a-.2)/.42)*Math.PI)*26:0}q.fillStyle='#6b4c30';q.fillRect(40,-215,46,215);q.fillStyle='#8a6238';for(let i=0;i<5;i++)q.fillRect(40,-215+i*44,46,5);me(q,{x:22-off,y:-Math.min(y,132),ground:0,face:1,tilt:off?0:-.17,wave:!off,vy:off?-120:0});return{x:1,j:a>.17&&a<.36&&u<1.86}},
 net(q,s){const u=s%2.2;let y;if(u<.55)y=230-230*(u/.55)**2;else y=Math.max(0,lob(u-.55,560,1120));const k=cl((u-.36)*7,0,1);if(u>.36){const w=130,d=u>.55?Math.sin(Math.min(u-.55,.5)*TAU*2)*8*Math.exp(-(u-.55)*4):0;line(q,'#fffdf4',11,-w/2,4+d,-w/2+w*k,4);line(q,'#3b4149',4,-w/2,4+d,0,6+d,-w/2+w*k,4);if(u<.62)pencil(q,-w/2+w*k,2,.5)}me(q,{x:0,y:-y,ground:0,vy:u<.55?400:-300,wow:u<.55,happy:u>.7,spin:u<.55?s*3:0});return{}}
};
/* the hands: a stick and a button for thumbs, or keys */
function hands(q,i={}){
  if(touchy()){const x=(i.x||0)*13,y=(i.y||0)*13;q.fillStyle='#1e1f2199';q.strokeStyle='#ffffffb0';q.lineWidth=2.5;q.beginPath();q.arc(-74,0,25,0,TAU);q.fill();q.stroke();q.fillStyle=i.x||i.y?LEM:'#ffffffc0';el(q,-74+x,y,13,13);q.fillStyle=i.j?'#fff':'#dde288a0';q.beginPath();q.arc(74,0,i.j?21:24,0,TAU);q.fill();q.stroke();q.fillStyle=INK;q.font='800 12px '+BODY;q.textAlign='center';q.fillText('Jump',74,4);return}
  const cap=(x,y,w,s,on)=>{q.fillStyle=on?LEM:'#3f484f';q.strokeStyle='#1e1f21';q.lineWidth=2;rrect(q,x-w/2,y-12+(on?2:0),w,24,6);q.fill();q.stroke();q.fillStyle=on?INK:'#fff';q.font='800 13px '+BODY;q.textAlign='center';q.fillText(s,x,y+5+(on?2:0))};
  cap(-98,14,25,'\u2190',i.x<-.2);cap(-70,14,25,'\u2193',i.y>.2);cap(-42,14,25,'\u2192',i.x>.2);cap(-70,-13,25,'\u2191',i.y<-.2);cap(66,14,104,'Space',i.j);
}
function drawDemo(c,k,s){
  /* a dance, with the lights on */
  if(k[1]==':'){const h=k.slice(2),q=c.getContext('2d'),z=c.width/280,u=(s%1.9)/DANCET,T=TINT[h],fr=fullRing();q.setTransform(z,0,0,z,0,0);q.fillStyle='#160d1e';rrect(q,0,0,280,300,20);q.fill();q.save();q.beginPath();rrect(q,0,0,280,300,20);q.clip();q.translate(140,214);if(!calm)for(let i=0;i<10;i++){const a=i/10*TAU+s*(i%2?1.1:-.9);q.fillStyle=TINT[HUES[(HUES.indexOf(h)+(i%3?0:i))%7]][1]+'38';poly(q,0,-60,Math.cos(a-.1)*300,-60+Math.sin(a-.1)*300,Math.cos(a+.1)*300,-60+Math.sin(a+.1)*300);q.fill()}
    stamp(q,glow(T[1],130),0,-70,1.1);q.fillStyle=T[1];el(q,0,2,86,15);q.fillStyle='#ffffffb0';el(q,0,2,60,9);q.scale(1.36,1.36);me(q,{ring:fr,pose:u<1?POSE[h](u,u*BEATS):null,happy:1});q.restore();return}
  const q=c.getContext('2d'),z=c.width/280;q.setTransform(z,0,0,z,0,0);q.clearRect(0,0,280,300);q.save();q.beginPath();q.rect(0,0,280,248);q.clip();q.translate(140,232);
  if(k!='net'){q.fillStyle='#63a550';rrect(q,-134,-2,268,30,8);q.fill();q.fillStyle='#8a5a36';q.fillRect(-134,8,268,30)}
  const i=DEMO[k](q,s);q.restore();q.save();q.translate(140,276);hands(q,i);q.restore();
}

/* ---------- speech bubbles and small signs ---------- */
function bubble(q,x,y,s,age,k=1){
  const size=17*k,max=230;q.font='800 '+size+'px '+BODY;q.textAlign='center';const words=s.split(' '),lines=[''];for(const w of words){const n=lines[lines.length-1]+(lines[lines.length-1]?' ':'')+w;if(q.measureText(n).width>max&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=n}
  const w=Math.max(...lines.map(l=>q.measureText(l).width))+28,h=lines.length*size*1.22+18,o=outBack(cl(age*5,0,1)),v=sceneV;x=cl(x,cam.x+w/2+8,cam.x+v.w-w/2-8);y=Math.max(y,cam.y+v.top+h+(v.h>v.w?150:64));
  q.save();q.translate(x,y);q.scale(flipped()?-o:o,o);q.fillStyle='#ffffff';q.strokeStyle=INK;q.lineWidth=3;rrect(q,-w/2,-h,w,h,14);q.fill();q.stroke();q.beginPath();q.moveTo(-9,-2);q.lineTo(0,14);q.lineTo(9,-2);q.fill();q.beginPath();q.moveTo(-10,0);q.lineTo(0,14);q.lineTo(10,0);q.stroke();q.fillStyle='#fff';q.fillRect(-8,-4,16,5);
  q.fillStyle=INK;let n=Math.floor(age*34);lines.forEach((l,i)=>{if(n>0)q.fillText(l.slice(0,n),0,-h+size*1.05+9+i*size*1.22);n-=l.length});q.restore();
}
const HINT={walk:['Left thumb: lean to walk','\u2190  \u2192  to walk'],jump:['Right thumb: tap to jump','Space to jump'],float:['Keep holding to float','Hold Space to float'],stretch:['Left thumb: push up to stretch','Hold \u2191 to stretch'],bite:['Stretch into the bell','Hold \u2191 at the bell'],boost:['Jump, then tap jump again','Jump, then Space again'],plant:['Jump, then pull the stick down','Jump, then \u2193'],sun:['Run, and don\u2019t stop','Run, and don\u2019t stop'],fluff:['Hold jump all the way across','Hold Space all the way across'],rain:['Bounce on the raindrops','Bounce on the raindrops'],hop:['Tap jump, again and again','Space, again and again'],grip:['Lean on the wall, tap jump to climb','Lean on the wall, Space to climb']};
function drawHint(q,h){if(save.aud==2&&BASICS[h.k])return;const s=HINT[h.k][touchy()?0:1],d=Math.abs(h.x-P.x);q.save();q.globalAlpha=cl(1.6-d/330,0,1);q.font='800 19px '+BODY;q.textAlign='center';const w=q.measureText(s).width+26,x=cl(h.x,cam.x+w/2+8,cam.x+sceneV.w-w/2-8),y=h.y+(calm?0:Math.sin(t*2)*3);q.fillStyle='#1e1f21c8';rrect(q,x-w/2,y-24,w,34,17);q.fill();q.strokeStyle='#ffffff90';q.lineWidth=2;q.stroke();q.fillStyle='#fff';q.translate(x,0);if(flipped())q.scale(-1,1);q.fillText(s,0,y);q.restore()}

/* ---------- the Director, in the background, where he thinks nobody can see ---------- */
let spotAt=null;
function drawSpot(q,v,S){
  spotAt=null;if(S.mirror)return;const x=S.world?S.at*T-cam.x:v.w*.62+(S.at*T-v.w*.44)*S.p-cam.x*S.p,y=S.y();if(x<-90||x>v.w+90)return;
  const f=L.found,k=f!=null?t-f:-1,o={lx:cl((P.x-cam.x-x)/200,-1,1),shut:(t+3)%4.1<.12};
  if(k>=0){o.wave=k<2.6;o.wow=k<.5;o.talk=k<4&&!hush();o.happy=1;if(S.behind)o.behind=0}
  q.save();q.translate(x,y);S.draw(q,o);q.restore();if(S.ink&&!(L.dawn>.5)){/* on the unfinished page, he shows through the paper */L.spotInk=[x,y,o]}
  spotAt={x:x*Z,y:(y-46-v.top)*Z,r:Math.max(46,62*Z)};
}

/* ---------- water that reflects ---------- */
function drawWater(q,v,i,sx,sy){
  const wy=L.water-cam.y,y0=(wy-v.top)*Z*DP,left=H-y0;
  if(L.mirror){/* the reflection is drawn first, so that it can disagree with what is above it */
    if(y0<H&&y0>0){const c=copyAbove(y0,left),r=c.getContext('2d'),k=c.width/W;r.setTransform(Z*DP*k,0,0,Z*DP*k,(sx)*Z*DP*k,((sy-v.top)*Z*DP-(y0-c.hh))*k);STORYART[6].inMirror(r,v);r.setTransform(1,0,0,1,0,0);pour(q,v,c,wy,i)}
    q.save();q.translate(sx,sy);STORYART[6].people(q,v);drawHero(q);q.restore();return}
  if(y0>=H)return;if(y0>0)pour(q,v,copyAbove(y0,left),wy,i);
}
function copyAbove(y0,need){const hh=Math.min(y0,need*1.05),c=canvasOf('ref',W/2,Math.max(2,hh/2)),r=c.getContext('2d');c.hh=hh;r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,c.width,c.height);r.drawImage(cv,0,y0-hh,W,hh,0,0,c.width,c.height);return c}
function pour(q,v,c,wy,i){
  const hw=c.hh/(Z*DP),bottom=v.top+v.h,step=i==6?5:4.5,mir=i==6;
  q.fillStyle=mir?'#0e1838':'#3f6660';q.fillRect(0,wy,v.w,bottom-wy+2);
  for(let y=0,n=0;y<hw&&wy+y<bottom;y+=step,n++){const sh=calm?0:Math.sin(t*(mir?1.3:2.1)+n*.5)*(mir?.5+n*.05:1+n*.16)+Math.sin(t*3.1+n*1.3)*(mir?.3:.9),s=c.height*(1-(y+step)/hw);q.globalAlpha=mir?.94:.72;q.drawImage(c,0,Math.max(0,s),c.width,Math.max(1,c.height*step/hw),sh-5,wy+y,v.w+10,step+.7)}
  q.globalAlpha=1;q.fillStyle=mir?lin(q,wy,bottom,'#3a54a030','#0c1534b0'):lin(q,wy,bottom,'#4f8a7c50','#1f443ec8');q.fillRect(0,wy,v.w,bottom-wy+2);
  q.fillStyle='#ffffff'+(mir?'66':'70');q.fillRect(0,wy-1,v.w,mir?1.6:2.2);
  if(!calm)for(let n=0;n<(mir?9:16);n++){const k=(t*(mir?.12:.5)+rnd(n))%1,x=((rnd(n*3+Math.floor(t*(mir?.12:.5)+rnd(n)))*v.w*1.2-cam.x)%v.w+v.w)%v.w,y=wy+6+rnd(n*7)*Math.min(150,bottom-wy-10);q.strokeStyle='#ffffff';q.globalAlpha=(1-k)*(mir?.16:.34);q.lineWidth=1.3;q.beginPath();q.ellipse(x,y,3+k*(mir?40:20),1+k*(mir?7:5),0,0,TAU);q.stroke()}
  for(const r of L.rings){q.globalAlpha=(1-r.t/1.6)*.7;q.strokeStyle='#fff';q.lineWidth=2;for(const d of[0,.25]){const k=r.t-d;if(k>0){q.beginPath();q.ellipse(r.x-cam.x,wy+3,k*90,k*13,0,0,TAU);q.stroke()}}}q.globalAlpha=1;
}
/* the whole picture, upside down */
function turnOver(q,v){const c=canvasOf('turn',W,H),r=c.getContext('2d');r.drawImage(cv,0,0);const k=Math.cos(Math.PI*smooth(L.flip));q.setTransform(1,0,0,1,0,0);q.fillStyle='#060a20';q.fillRect(0,0,W,H);q.setTransform(1,0,0,k,0,H/2*(1-k));q.drawImage(c,0,0);base()}

/* ---------- the dark ---------- */
const lamp=()=>spr('lamp',64,64,q=>{q.fillStyle=rad(q,32,32,32,'#ffffff','#ffffffd8','#ffffff66','#ffffff00');q.fillRect(0,0,64,64)},1);
function drawDark(q,v){
  const top=(ROWS-L.dark)*T-cam.y,D=4;if(top>v.top+v.h)return;
  const c=canvasOf('dark',v.w/D,v.h/D),r=c.getContext('2d'),l=lamp();r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='source-over';r.clearRect(0,0,c.width,c.height);r.setTransform(1/D,0,0,1/D,0,-v.top/D);
  r.fillStyle=lin(r,top-10,top+300,'#0a060e00','#0a060e8c','#0a060ebc');r.fillRect(0,Math.max(v.top,top-10),v.w,v.h+20);
  r.globalCompositeOperation='destination-out';const lit=(x,y,s,a=1)=>{x-=cam.x;y-=cam.y;if(x<-s||x>v.w+s||y<v.top-s||y>v.top+v.h+s)return;r.globalAlpha=a;r.drawImage(l,x-s,y-s,s*2,s*2)};
  const fl=calm?1:1+Math.sin(t*7)*.012+Math.sin(t*3.1)*.02;lit(P.x,P.y-60-P.n*.5,262*fl);
  for(const f of L.decor)if(f.b>.05&&FL[f.k].lamp)lit(f.x,f.y-14,150*f.b,.85);
  for(const s of L.springs)lit(s.x,s.y-30,170,.8);for(const h of L.hooks)lit(h.x,h.y,130,.7);for(const h of L.golds)if(!h.got)lit(h.x,h.y,110,.6);if(L.reel&&!L.reel.got)lit(L.reel.x,L.reel.y,100,.6);for(const f of L.flags)lit(f.x,f.y-90,f.on?190:70,f.on?.85:.4);for(const h of L.hearts)if(!h.got)lit(h.x,h.y,34,.55);
  const m=npc('maybe');if(m)lit(m.x,m.y-20,m.follow?130:170,.85);if(Four.b)lit(Four.b.x,Four.b.y,80,.5);for(const p of L.plats)if(p.who=='worm')lit(p.x+p.w*.4,p.y+10,190,.75);for(const p of L.props)if(p.k=='nursery')for(let i=-3;i<4;i++)lit(p.x+i*60,p.y-60,120,.4);
  if(spotAt)lit(spotAt.x/Z+cam.x,spotAt.y/Z+v.top+cam.y,150,.8);                   // somebody has left a lamp on
  /* daylight down the two shafts */
  for(const[a,b]of L.shafts??=[[12*T,18*T],[L.hole*T,(L.hole+9)*T]]){const x=a-cam.x,w=b-a;if(x>v.w||x+w<0)continue;r.globalAlpha=.8;r.fillStyle=lin(r,top,top+16*T,'#ffffff','#ffffffb0','#ffffff30');poly(r,x,top-20,x+w,top-20,x+w+60,v.top+v.h+20,x-60,v.top+v.h+20);r.fill()}
  r.globalAlpha=1;q.drawImage(c,0,v.top,v.w,v.h);
  q.globalCompositeOperation='lighter';for(const[a,b]of L.shafts){const x=a-cam.x,w=b-a;if(x>v.w+80||x+w<-80)continue;q.fillStyle=lin(q,top,top+17*T,'#fff0b04a','#fff0b020','#fff0b000');poly(q,x+10,top,x+w-10,top,x+w+50,top+17*T,x-50,top+17*T);q.fill()}q.globalCompositeOperation='source-over';
}

/* ---------- the paper ---------- */
function drawPaper(q,v){
  const D=3,al=.95*(1-smooth(L.dawn||0));if(al<.02)return;const c=canvasOf('paper',v.w/D,v.h/D),r=c.getContext('2d');r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='source-over';r.globalAlpha=1;r.clearRect(0,0,c.width,c.height);r.fillStyle='#fbfaf4';r.fillRect(0,0,c.width,c.height);
  r.globalCompositeOperation='destination-out';r.drawImage(L.mask,cam.x/12,(cam.y+v.top-L.maskY*T)/12,v.w/12,v.h/12,0,0,c.width,c.height);
  q.globalAlpha=al;q.drawImage(c,0,v.top,v.w,v.h);q.globalAlpha=(1-smooth(L.dawn||0))*.42;pan(q,cache.get('bg5ink'),.3,190);
  if(L.spotInk){const[x,y,o]=L.spotInk;q.globalAlpha=(1-smooth(L.dawn||0))*.95;if(![0,-30].some(d=>solid(Math.floor((x+cam.x)/T),Math.floor((y+d+cam.y)/T)))){q.save();q.translate(x,y);PLACE[5].spot.draw(q,o);q.restore()}L.spotInk=null}
  q.globalAlpha=1;
}

/* ================= pictures that belong to one scene ================= */
const wrapText=(q,s,x,y,max,lh)=>{let l='';for(const w of s.split(' ')){if(q.measureText(l+w).width>max&&l){q.fillText(l.trim(),x,y);y+=lh;l=''}l+=w+' '}q.fillText(l.trim(),x,y);return y};
const PROP={
 board(q,p){q.save();q.translate(p.x,p.y);line(q,'#7a5434',8,-34,0,-34,-60);line(q,'#7a5434',8,34,0,34,-60);q.rotate(-.03);q.fillStyle='#b98a58';rrect(q,-66,-104,132,56,6);q.fill();q.fillStyle='#ffffff28';q.fillRect(-62,-101,124,3);q.fillStyle='#3a2614';q.font='800 17px '+TYPE;q.textAlign='center';p.s.forEach((s,i)=>q.fillText(s,0,-81+i*21));q.restore()},
 bigdaisy(q,p){const s=calm?0:Math.sin(t*1.1)*3;line(q,'#4f9140',9,p.x,p.y+4,p.x-10,p.y-70,p.x+s,p.y-134);line(q,'#7fc060',3,p.x-2,p.y+4,p.x-12,p.y-70,p.x-2+s,p.y-134);q.fillStyle='#62ab4a';for(const d of[-1,1]){const y=p.y-(d>0?34:56);q.beginPath();q.moveTo(p.x-6,y);q.quadraticCurveTo(p.x+d*34,y-40,p.x+d*70,y-22);q.quadraticCurveTo(p.x+d*36,y+6,p.x-6,y);q.fill()}q.save();q.translate(p.x+s,p.y-132);q.scale(1,.55);q.scale(2.7,2.7);q.drawImage(bloomSpr('daisy'),-42,-42,84,84);q.restore();const z=L.sleeper;if(z)bee(q,{x:z.x+s,y:z.y+4,s:1.15})},
 hivetree(q,p){
  const c=spr('w0hivetree',560,520,k=>{k.translate(250,516);trunk(k,0,0,250,34,'#5b4028');line(k,'#5b4028',22,20,-216,100,-262,196,-258);leafy(k,-10,-350,150,['#6fb550','#458f3c'],46,5);leafy(k,180,-300,74,['#6fb550','#458f3c'],24,9);leafy(k,-140,-280,80,['#66ab49','#3f8638'],24,3)},1.5);q.drawImage(c,p.x-250,p.y-516,560,520);
  const hx=p.x+150,hy=p.y-252;hive(q,hx,hy,1.15);
  if(L.swarm)for(let i=0;i<7;i++){const a=t*(1.4+i*.13)+i*.9,r=L.swarm==1?70+i*9:52+i*7;bee(q,{x:hx+Math.cos(a)*r,y:hy+60+Math.sin(a*1.3)*r*.62,on:1,f:-Math.sin(a)>0?1:-1,s:.72})}},
 couple(q,p){if(!St.met)return;q.fillStyle='#6b5a48';q.fillRect(p.x-80,p.y-22,170,8);q.fillRect(p.x-70,p.y-16,8,16);q.fillRect(p.x+72,p.y-16,8,16);frog(q,{x:p.x+40,y:p.y-22,pearls:1,d:-1,s:1.15,c:['#dfe58a','#9fb044','#5f7422']});frog(q,{x:p.x-22,y:p.y-22,tie:1,brolly:1,s:1.15,d:1});const k=(t*.6)%1;q.globalAlpha=1-k;heart(q,p.x+10,p.y-96-k*50,.8+k*.4,RED);q.globalAlpha=1},
 harold(q,p){harold(q,p.x,p.y,p.turn,p.tall)},
 nursery(q,p){for(let i=0;i<11;i++){const x=p.x-250+i*50+rnd(i)*16,y=p.y,k=[...KINDS[0],...KINDS[1],...KINDS[2]][i*3%18],b=Math.sin(t*1.2+i)*1.4;q.save();q.translate(x,y);q.fillStyle=['#c99a5e','#a9774a','#8f6a48','#d8b27a'][i%4];q.beginPath();q.ellipse(0,-11+b*.3,11,14+b,rnd(i)*.5-.25,0,TAU);q.fill();line(q,'#4a3018',1.6,-6,-13,-3.5,-11,-1,-13);line(q,'#4a3018',1.6,2,-13,4.5,-11,7,-13);
   const f=.5+.5*Math.sin(t*.7+i*1.9);if(f>.25){q.globalAlpha=(f-.25)*1.1;q.fillStyle='#ffffff2e';el(q,2,-66,23,21);el(q,6,-38,4,3.6);el(q,3,-29,2.4,2.2);q.drawImage(bloomSpr(k),-20,-88,44,44);q.globalAlpha=1}q.restore()}},
 bigtree(q,p){/* a cardboard tree, held up from behind */q.save();q.translate(p.x,p.y);line(q,'#8a6238',8,30,-150,104,0);line(q,'#8a6238',7,28,-60,70,0);q.fillStyle='#b98a58';q.fillRect(-13,-160,34,160);q.fillStyle='#6b4a2c';q.fillRect(-18,-160,34,160);q.fillStyle='#00000022';for(let i=0;i<6;i++)q.fillRect(-12+i%3*10,-150+i*24,3,16);
  const blob=(o,c)=>{q.fillStyle=c;q.beginPath();for(let i=0;i<=11;i++){const a=i/11*TAU,r=i%2?98:122;q.lineTo(Math.cos(a)*r+o,-232+Math.sin(a)*r*.86+o)}q.closePath();q.fill()};blob(6,'#b98a58');blob(0,'#5fae4a');q.fillStyle='#86cf66';for(const[x,y]of[[-46,-268],[20,-290],[48,-226],[-30,-206],[-70,-226]]){q.beginPath();q.arc(x,y,15,Math.PI,0);q.fill()}q.fillStyle='#f2ead2';q.save();q.rotate(.05);q.fillRect(-36,-120,70,22);q.fillStyle='#2a2a2e';q.font='800 13px '+TYPE;q.textAlign='center';q.fillText('TREE 1',-1,-104);q.restore();q.restore()},
 coffee(q,p){q.save();q.translate(p.x,p.y);q.fillStyle='#e8e2d0';q.fillRect(-74,-52,148,10);line(q,'#8a8f98',5,-62,-42,-62,0);line(q,'#8a8f98',5,62,-42,62,0);q.fillStyle='#fff';q.fillRect(-74,-44,148,20);q.fillStyle='#c4303f';q.font='800 12px '+TYPE;q.textAlign='center';q.fillText('FREE NECTAR',0,-30);q.fillStyle='#565c66';rrect(q,-60,-94,34,42,6);q.fill();q.fillStyle='#ffcf3f';el(q,-43,-70,6,6);for(let i=0;i<3;i++){q.fillStyle='#fff';q.fillRect(-14+i*16,-64,11,12);q.fillStyle='#c4303f';q.fillRect(-14+i*16,-60,11,4)}for(let i=0;i<3;i++){q.fillStyle=['#ff9fb8','#c98a4a','#ffe08a'][i];el(q,52,-58-i*9,15,6);q.fillStyle='#e8e2d0';el(q,52,-59-i*9,4.5,1.8)}q.restore()},
 potatoes(q,p){q.fillStyle='#c79a62';q.fillRect(p.x-78,p.y-30,156,30);q.strokeStyle='#8a6238';q.lineWidth=4;q.strokeRect(p.x-76,p.y-28,152,26);q.fillStyle='#4a3420';q.font='800 13px '+TYPE;q.textAlign='center';q.fillText('BEES, EARLY',p.x,p.y-10);if(!p.gone)for(let i=0;i<3;i++)bee(q,{x:p.x-46+i*46,y:p.y-44,pot:i+1,s:1.3,f:i==2?-1:1})},
 monitors(q,p){q.save();q.translate(p.x,p.y);line(q,'#3a3f49',7,-96,0,-96,-190);line(q,'#3a3f49',7,96,0,96,-190);const m=spare.mon;for(let i=0;i<4;i++){const x=i%2?6:-90,y=i<2?-190:-108,w=84,h=68;q.fillStyle='#16181c';rrect(q,x-4,y-4,w+8,h+8,6);q.fill();q.save();rrect(q,x,y,w,h,4);q.clip();if(m){const r=m.width/m.height,hh=h,ww=hh*r;q.drawImage(m,x+w/2-ww/2,y,ww,hh);if(ww<w){q.drawImage(m,0,m.height*.2,m.width,m.width*h/w,x,y,w,h)}}q.fillStyle=['#ff000022','#00ff0018','#0060ff22','#ffffff00'][i];q.fillRect(x,y,w,h);q.fillStyle='#00000028';for(let k=0;k<h;k+=4)q.fillRect(x,y+k+(t*20%4),w,1.4);q.restore();q.fillStyle='#fff';q.font='800 8px '+TYPE;q.textAlign='left';q.fillText('CAM '+(i+1),x+4,y+h-4);q.fillStyle=Math.floor(t*2)%2?'#ff3040':'#601018';el(q,x+w-8,y+8,3,3)}q.restore()},
 storyboard(q,p){q.save();q.translate(p.x,p.y);line(q,'#8a6238',7,-90,0,-90,-200);line(q,'#8a6238',7,90,0,90,-200);q.fillStyle='#c9a87a';q.fillRect(-112,-214,224,150);q.strokeStyle='#8a6238';q.lineWidth=5;q.strokeRect(-112,-214,224,150);
  for(let i=0;i<6;i++){const x=-102+i%3*70,y=-206+Math.floor(i/3)*70;q.save();q.translate(x+32,y+28);q.rotate((rnd(i)-.5)*.08);q.fillStyle='#fffdf4';q.fillRect(-32,-28,64,58);q.beginPath();q.rect(-29,-25,58,42);q.save();q.clip();q.strokeStyle='#4a5058';q.lineWidth=1.6;
   if(i==5&&spare.mon){const m=spare.mon;q.drawImage(m,0,m.height*.15,m.width,m.width*42/58,-29,-25,58,42)}
   else{line(q,'#4a5058',1.6,-29,12,29,12);if(i==0){q.beginPath();q.ellipse(0,6,4,6,0,0,TAU);q.stroke()}else if(i==1){q.save();q.translate(0,10);q.scale(.2,.2);guy(q,{x:0,y:0,vx:0,vy:0,face:1,sq:0,step:0,n:0,pet:5,spin:0,ground:1,ouch:0,happy:0,fly:0,out:'#4a5058',fit:'paper'});q.restore()}else if(i==2){q.save();q.translate(-6,12);q.scale(.34,.34);frog(q,{x:0,y:0});q.restore()}else if(i==3){q.save();q.translate(0,-2);q.scale(.12,.12);q.drawImage(haroldSpr(1),-170,-170);q.restore()}else{q.save();q.translate(2,12);q.scale(.5,.5);maybe(q,{x:0,y:0,noglow:1});q.restore()}}
   q.restore();q.fillStyle='#4a5058';q.font='800 7px '+TYPE;q.textAlign='center';q.fillText(['A SEED','HIM','FROGS','HAROLD','MAYBE','YOU, NOW'][i],0,26);q.fillStyle='#e2475a';el(q,0,-27,2.6,2.6);q.restore()}q.restore()},
 frame(q,p){p={...p,y:p.y-22};const s=shotList(),a=s.length?s[p.n%s.length]:null,im=a&&p.n<Math.max(s.length,1)?photo(a.u):null;q.save();q.translate(p.x,p.y);line(q,'#3a3c5c',9,-70,24,-70,-190);line(q,'#3a3c5c',9,70,24,70,-190);line(q,'#3a3c5c',8,-84,-188,84,-188);line(q,'#cfdcff80',2,-50,-188,-50,-168);line(q,'#cfdcff80',2,50,-188,50,-168);q.rotate(calm?0:Math.sin(t*.7+p.x)*.012);
  q.fillStyle=lin(q,-170,-70,'#ffe9a0','#c9932f','#8a5f1a');rrect(q,-76,-170,152,112,6);q.fill();q.fillStyle='#1b2146';q.fillRect(-64,-158,128,88);if(im?.complete&&im.naturalWidth)q.drawImage(im,-64,-158,128,88);else{q.fillStyle='#8fa3d8';q.font='800 11px '+TYPE;q.textAlign='center';q.fillText('NO FALL',0,-118);q.fillText('TO SHOW',0,-104)}
  q.fillStyle='#ffe9b8';rrect(q,-62,-52,124,25,3);q.fill();q.fillStyle='#3a2a10';q.font='800 9.5px '+TYPE;q.textAlign='center';q.fillText(a&&im?SCENES[a.i].slug.split('. ')[1]+', TAKE '+a.n:'RESERVED',0,-41);q.fillText(a&&im?plaque(a):'FOR YOU',0,-31);q.restore()}
};
/* small photographs, loaded once */
const photos={};const photo=u=>photos[u.length+u.slice(-40)]??=(()=>{const i=new Image();i.src=u;return i})();
const PLAQ={fall:['\u201CConfident\u201D','\u201CGravity, a study\u201D','\u201CDown\u201D','\u201CNearly\u201D'],beetle:['\u201CA meeting\u201D'],wasp:['\u201CWith Wasp\u201D'],thorn:['\u201CIrony\u201D'],spider:['\u201CUninvited\u201D'],carol:['\u201CLunch\u201D'],mole:['\u201CHello, Keith\u201D'],bag:['\u201C25 KG\u201D'],hand:['\u201CStage fright\u201D'],paper:['\u201CReviews\u201D'],eraser:['\u201COops\u201D'],pike:['\u201CCarol, leaping\u201D'],snail:['\u201CSlowly\u201D']};
const plaque=a=>{const p=PLAQ[a.by]||['\u201CUntitled\u201D'];return p[a.n%p.length]};

const STORYART=[
{},
{
 mid(q){const f=L.fly;if(f){q.save();q.translate(lerp(f.x,f.x2,f.u),lerp(f.y,f.y2,f.u)-Math.sin(f.u*Math.PI)*90);q.rotate(f.u*TAU);letter(q);q.restore()}
  if(St.letter==1&&!f&&!(L.zones[0]&&P.x>L.zones[0].a*T&&P.x<L.zones[0].b*T)){q.save();q.translate(P.x+P.face*24,P.y-86-P.n);q.scale(.8,.8);q.rotate(-.2*P.face);letter(q);q.restore()}
  if(L.carol){const c=L.carol,k=c.t/1.3;{const big=zoneAt(c.x)?2.7:1;carol(q,c.x,L.water+50*big-Math.sin(k*Math.PI)*110*(big>1?1.7:1),-Math.PI/2+k*Math.PI,k<.4?1:.2,1.1*big)}}}
},
{
 behind(q,v,seen){/* wind, drawn as little lines */for(const u of L.gusts){if(!seen(u.x))continue;q.globalAlpha=Math.min(.75,u.l*1.4)*Math.min(1,(1-u.l)*5+.15);if(u.leaf){q.save();q.translate(u.x,u.y);q.rotate(u.a);q.fillStyle=['#ffb84a','#e8743a','#ffd98a'][Math.floor(u.a)%3];el(q,0,0,7,3.6);q.restore()}else{const k=.12;line(q,'#fff6d8',2.4,u.x,u.y,u.x-u.vx*k*.5+Math.sin(u.a)*3,u.y-u.vy*k*.5,u.x-u.vx*k,u.y-u.vy*k)}}q.globalAlpha=1}
},
{
 air(q,v){/* letters running along the roots: everything down here is connected */
  const top=(ROWS-L.dark)*T-cam.y;q.lineCap='round';for(let n=0;n<7;n++){const p=.62,x0=along(n*260+60,1900,p),y0=((n*211-cam.y*p)%700+700)%700+v.top-40;if(y0<top+60)continue;const at=u=>[x0+u*230+Math.sin(u*5+n)*26,y0+Math.sin(u*3.4+n*2)*52];q.strokeStyle='#7affd4';q.globalAlpha=.1;q.lineWidth=1.6;q.beginPath();for(let u=0;u<=1.001;u+=.1)q.lineTo(...at(u));q.stroke();const u=(t*.22+n*.37)%1,[x,y]=at(u);q.globalAlpha=.55*Math.sin(u*Math.PI);stamp(q,glow('#8affdc',22),x,y);q.globalAlpha=1}
  if(!calm)for(let i=0;i<16;i++){const x=((i*173+t*7*(1+rnd(i))-cam.x*.8)%(v.w+60)+v.w+60)%(v.w+60)-30,y=v.top+((i*97-t*6)%v.h+v.h)%v.h;if(y<top+40)continue;q.globalAlpha=.18+.2*Math.sin(t+i);q.fillStyle='#ffe9b8';el(q,x,y,1.8,1.8)}q.globalAlpha=1}
},
{
 behind(q,v){/* the painted meadow that hides the studio */const c=cache.get('bg4drop'),w=L.edge*T+40;if(c&&cam.x<w+60){q.drawImage(c,-60,-150,w+60,640);q.fillStyle='#8a6238';q.fillRect(w-10,-150,14,634);q.fillStyle='#6b4a2a';q.fillRect(w+4,-150,8,634);line(q,'#8a6238',9,w+8,220,w+120,480);line(q,'#8a6238',9,w+8,430,w+70,480);q.fillStyle='#4a3420';q.save();q.translate(w+58,330);q.rotate(1.1);q.font='800 13px '+TYPE;q.textAlign='center';q.fillText('SKY 1',0,0);q.restore()}
  /* what the first scene looks like from the wrong side */
  const B=L.boss;if(cam.x+v.w>B.x-200){q.fillStyle='#5a1424';for(const x of[B.x-10,B.x+B.w-60])for(let i=0;i<4;i++){q.fillStyle=i%2?'#7a1c30':'#94243c';q.fillRect(x+i*18,-400,19,B.floor+400)}q.fillStyle='#b8323f';for(let i=0;i<14;i++){const x=B.x-10+i*B.w/13.6;q.beginPath();q.ellipse(x,-14+Math.min(0,cam.y),B.w/26,64,0,0,Math.PI);q.fill()}
   }},
 mid(q){{/* a door that was only ever painted */const x=L.boss.door*T,y=L.boss.floor;q.fillStyle='#c9a87a';q.fillRect(x-2,y-T*9,16,T*9);q.fillStyle='#7a3a30';q.fillRect(x+20,y-122,74,122);q.fillStyle='#94483c';for(const[a,b]of[[28,-112],[60,-112],[28,-58],[60,-58]])q.fillRect(x+a,y+b,26,44);q.fillStyle=GOLD;el(q,x+85,y-60,4.5,4.5);q.fillStyle='#fffef4';q.save();q.translate(x+57,y-142);q.rotate(-.04);q.fillRect(-44,-11,88,22);q.fillStyle='#1e1f21';q.font='800 13px '+TYPE;q.textAlign='center';if(flipped())q.scale(-1,1);q.fillText('DOOR (SORRY)',0,4);q.restore()}if(L.spuds)for(const b of L.spuds)bee(q,b);const B=L.boss;if(B.on)drawBoss(q,B)},
 words(q){const B=L.boss;if(B.say)bubble(q,B.hx+(B.hp?0:120),B.hy-(B.hp?-150:96),B.say,t-B.sayT,B.hp>0?1.25:1.05)}
},
{
 mid(q,v){if(L.duck&&(L.duck.drawn||0)>0)duck(q,{...L.duck,tint:L.duck.go||L.dawn});const e=L.er;
  if(e){const k=v.h/300,w=230*k,sh=e.on==1?Math.sin(t*38)*10:0;q.fillStyle='#fbfaf4';q.globalAlpha=e.fade??1;q.fillRect(cam.x-60,cam.y+v.top-20,Math.max(0,e.x-cam.x-w*.3+60),v.h+40);q.save();q.translate(e.x+18-w*.86,cam.y+v.top-20+sh);q.rotate(.035+Math.sin(t*38)*.02);q.drawImage(eraserSpr(),0,0,w,v.h+60);q.restore();q.globalAlpha=1;q.fillStyle='#f0899f';for(let i=0;i<14;i++)el(q,e.x+rnd(i)*70-10,cam.y+v.top+((rnd(i*3)*v.h+t*340*(1+rnd(i)))%v.h),3+rnd(i)*5,2+rnd(i*2)*3,t*4+i)}},
 front(q){if(L.pen)pencil(q,L.pen.x,L.pen.y,L.pen.a)}
},
{
 behind(q,v,seen){/* the ring you are asked to jump into */for(const r of[L.ring,L.ring2]){const x=(r[0]+r[1])/2;if(!seen(x,120))continue;stamp(q,glow('#8affdc',90),x,L.water-4,1.2);for(let i=0;i<3;i++){const k=(t*.6+i/3)%1;q.globalAlpha=1-k;q.strokeStyle='#c8fff0';q.lineWidth=4;q.beginPath();q.ellipse(x,L.water+2,(r[1]-r[0])*(.35+k*.35),12+k*10,0,0,TAU);q.stroke()}q.globalAlpha=1}
  if(L.markOn){const k=.6+.4*Math.sin(t*4);stamp(q,glow('#fff3a8',90),L.mark,P.fin||L.mark?(ROWS-7)*T:0,1);q.globalAlpha=k;q.fillStyle='#fffbe0';q.save();q.translate(L.mark,(ROWS-7)*T+2);q.scale(1.5,.62);q.rotate(.78);q.fillRect(-26,-5,52,10);q.rotate(-1.56);q.fillRect(-26,-5,52,10);q.restore();q.globalAlpha=1}},
 /* only true in the water: the missing steps, the one who does what you did, and somebody in a chair */
 inMirror(q,v){
  const a=Math.max(0,Math.floor(cam.x/T)-1),b=Math.ceil((cam.x+v.w)/T)+1;for(let x=a;x<=b;x++){const c=L.col[x];if(c)for(let y=0;y<c.length;y++)if(c[y]==6)ghostTile(q,x*T,(ROWS-1-y)*T)}
  L.golds.forEach((h,k)=>{if(h.ghost&&!h.got)goldHeart(q,h,k,6)});if(L.card&&!L.card.got)drawPost(q,L.card,save.lv[6]?.card);
  const S=PLACE[6].spot,X=S.at*T,k=L.found!=null?t-L.found:-1;if(Math.abs(X-cam.x-v.w/2)<v.w){let Y=(ROWS-7)*T;const c=L.col[Math.floor(X/T)];if(c?.length)Y=(ROWS-c.length)*T;q.save();q.translate(X,Y);S.draw(q,{wave:k>=0&&k<3,happy:k>=0,lx:cl((P.x-X)/200,-1,1)});q.restore();
   const wy=L.water-cam.y,sy=wy+(L.water-(Y-46)),up=L.flip>.5;spotAt={x:(X-cam.x)*Z,y:up?innerHeight-(sy-v.top)*Z:(sy-v.top)*Z,r:Math.max(48,64*Z)}}
  const e=L.away||L.echo[Math.max(0,L.echo.length-(L.pals||L.hold?2:22))];if(e&&!P.fell)guy(q,{...P,...e,out:'#fff',fit:save.fit,wave:e.wave,inv:0});if(Four.b)bee(q,Four.b)},
 people(q){if(!L.pals)return;for(const p of[...L.pals].sort((a,b)=>(b.back||0)-(a.back||0)))if(!p.front)drawPal(q,p);const s=L.star;if(s){q.save();q.translate(s.x,s.y-(s.hop||0));q.scale(1.5,1.5);director(q,{bloom:s.bloom||0,lx:-1,wow:s.bud&&!s.bloom,happy:s.bloom,talk:!hush(),f:1});if(s.bud&&!s.bloom){q.fillStyle='#8fd07a';el(q,0,-80,6,10);q.fillStyle='#fff6e0';el(q,0,-84,3.4,7)}q.restore()}},
 front(q){const p=L.pals?.find(p=>p.front);if(p)drawPal(q,p)},
 air(q,v){if(L.wave!=null&&L.wave>4&&!calm)for(let i=0;i<40;i++){const x=((i*131+t*(14+i%5*6)-cam.x*.9)%(v.w+60)+v.w+60)%(v.w+60)-30,y=v.top+(((i*71-t*(18+i%7*4))%v.h)+v.h)%v.h;q.save();q.translate(x,y);q.rotate(Math.sin(t+i)*.5);q.globalAlpha=.85;/* dandelion seeds */line(q,'#fff',1,0,0,0,10);for(let k=-2;k<3;k++)line(q,'#fff',.8,0,0,k*3.4,-7+Math.abs(k));q.restore()}q.globalAlpha=1}
}];
function drawPal(q,p){
  if(p.t<0)return;const y=p.y-(p.hop||0),k=smooth(p.t*1.2);
  switch(p.who){
   case'weed':q.save();q.translate(p.x,y-110*k);q.scale(.62,.62);q.drawImage(weedHead(),-180,-170,360,330);for(const s of[-1,1]){q.fillStyle='#1d2126';el(q,s*40+(P.x-p.x>0?7:-7),-20,10,12)}q.fillStyle=RED;el(q,0,24,22,20);q.fillStyle='#ffffff90';el(q,-7,17,6,5);q.restore();break;
   case'harold':q.save();q.translate(p.x,y+(1-k)*220);q.scale(.78,.78);harold(q,0,0,1,238);q.restore();break;
   case'franklin':frog(q,{x:p.x,y,tie:1,s:1.15,d:p.f});break;
   case'josephine':frog(q,{x:p.x,y,pearls:1,s:1.1,d:p.f,c:['#dfe58a','#9fb044','#5f7422']});break;
   case'temp':temp(q,{x:p.x,y,tree:1,f:p.f,lx:p.f*1.4});break;
   case'maybe':line(q,'#5fae4a',5,p.x,y,p.x+2,y-34,p.x,y-62*k);q.save();q.translate(p.x,y-68*k);q.scale(1.6*k,1.6*k);q.drawImage(bloomSpr('dandelion'),-42,-42,84,84);q.restore();if(k>.8){eyeball(q,p.x-7,y-71,4.4,p.f,0);eyeball(q,p.x+7,y-71,4.4,p.f,0);line(q,'#7a4a0a',2,p.x-5,y-62,p.x,y-58,p.x+5,y-62)}break;
   case'keith':q.save();q.translate(p.to,y-18);mole(q,{up:k,w:0});q.restore();break;
   case'potatoes':for(let i=0;i<3;i++)bee(q,{x:p.x+i*34,y:y-150-i*22+Math.sin(t*3+i)*12,on:1,pot:i+1,s:1.2,f:p.f,rot:Math.sin(t*3+i)*.2});break;
   case'duchess':duchess(q,{x:p.x-70,y:y-262+Math.sin(t*1.4)*12,w:130});break;
   case'dot':ladybug(q,{x:p.x,y});break;
   case'carol':{const c=(t%3.4)/1.5;if(c<1)carol(q,p.to-c*160,L.water+60-Math.sin(c*Math.PI)*230,-Math.PI/2-c*Math.PI,.4,1)}break;
   case'duck':duck(q,{x:p.x-60,y:L.water-14+Math.sin(t*2)*3,w:120,tint:1,drawn:1});break;
   case'worm':q.save();q.beginPath();q.rect(p.to-90,y-160,220,160);q.clip();q.translate(p.to,y+90-120*k);q.rotate(-.9);worm(q,{x:-150,y:-10,w:150,go:1});q.restore();break;
   case'gary':snail(q,{x:p.x,y,gary:1,d:1,s:1.2});break;
  }
}
function drawBoss(q,B){
  const blink=B.hurt>0&&Math.floor(t*18)%2;q.lineCap='round';
  for(const h of B.hands){for(const s of[-40,40])line(q,'#c8b48a',2,h.x+s,h.y-30,h.x+s*.6,-900);q.save();q.translate(h.x,h.y);q.scale(h.s*.9,.9);q.rotate(B.st=='aim'&&h==B.hands[B.turn]?Math.sin(t*24)*.05:0);q.drawImage(weedHand(),-95,-66,190,130);q.restore()}
  if(B.st=='aim'||B.st=='drop'){const h=B.hands[B.turn];q.fillStyle='#00000055';el(q,h.x,B.floor+3,70*cl(B.tm*1.4,.3,1),7)}
  for(const b of B.bags){q.fillStyle='#00000040';el(q,b.x,B.floor+3,16+b.t*10,4);if(b.t>.5){q.save();q.translate(b.x,b.y);q.rotate(t*5);q.fillStyle='#f4f1e6';poly(q,-18,-6,-8,-19,9,-17,19,-3,13,15,-4,19,-17,10);q.fill();q.strokeStyle='#b8b4a4';q.lineWidth=2;q.stroke();line(q,'#c8c4b4',2,-8,-8,6,4);q.restore()}}
  const cut=3-B.hp;for(const[i,s]of[-90,0,90].entries())if(i>=cut)line(q,'#c8b48a',3,B.hx+s*.7,B.hy-70,B.hx+s,-900);else line(q,'#c8b48a',3,B.hx+s*.7,B.hy-74,B.hx+s*.9+Math.sin(t*4+i)*10,B.hy-130);
  q.save();q.translate(B.hx,B.hy);q.rotate((B.tilt||0)+Math.sin(t*2)*.02+(B.hurt>0?Math.sin(t*40)*.08:0));q.scale(.64,.64);q.drawImage(weedHead(),-180,-170,360,330);
  const dx=cl((P.x-B.hx)/40,-9,9),dy=cl((P.y-90-B.hy)/40,-8,9);for(const s of[-1,1]){if(B.hurt>0||B.joy&&t%3<.12){line(q,'#1d2126',6,s*40-14,-34,s*40+14,-18);line(q,'#1d2126',6,s*40+14,-34,s*40-14,-18)}else{q.fillStyle='#1d2126';el(q,s*40+dx,-24+dy,10,12);q.fillStyle='#fff';el(q,s*40+dx-3,-29+dy,3.4,3.4)}if(B.joy){/* no longer frowning */q.save();q.translate(s*40,-60);q.fillStyle='#8fcf6a';q.fillRect(-36,-12,72,24);q.rotate(s*-.22);q.fillStyle='#2f3a2a';q.fillRect(-30,-6,60,12);q.restore()}}
  const puls=B.st=='rest'?1+Math.sin(t*12)*.14:1;if(B.st=='rest')stamp(q,glow('#ff6a80',60),0,34,1.3);q.fillStyle=blink?'#fff':RED;el(q,0,34,25*puls,23*puls);q.fillStyle='#ffffff90';el(q,-8,26,7,5);if(B.talk){q.fillStyle='#3a1420';el(q,0,70,40,8+Math.abs(Math.sin(t*15))*12)}q.restore();
  if(B.joy)for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;q.globalAlpha=1-k;heart(q,B.hx-60+i*60,B.hy-70-k*70,.7+k*.3,PINK)}q.globalAlpha=1;
}

/* ================= weather, in front of everything ================= */
const petals=(q,v,cs,n=14)=>{if(calm)return;for(let i=0;i<n;i++){const x=((i*173+t*24*(1+rnd(i))-cam.x*(.7+rnd(i+5)*.5))%(v.w+60)+v.w+60)%(v.w+60)-30,y=v.top+((i*97+t*17)%(v.h*.9))+Math.sin(t*1.3+i)*16;q.globalAlpha=.8;q.fillStyle=cs[i%cs.length];el(q,x,y,5,2.6,t+i)}q.globalAlpha=1};
const WEATHER=[
 (q,v)=>petals(q,v,['#fff','#ffc4d6','#ffe28a']),
 (q,v)=>{if(!calm){q.strokeStyle='#e4f2f0';q.lineCap='round';for(const[n,sp,a,l,w]of[[46,1050,.2,26,1.4],[22,1500,.34,44,2.2]]){q.globalAlpha=a;q.lineWidth=w;q.beginPath();for(let i=0;i<n;i++){const y=((rnd(i)*v.h+t*sp*(1+rnd(i*3)*.3))%(v.h+60)),x=((rnd(i*7)*v.w*1.3-cam.x*(l>30?1.2:.8)-y*.14)%(v.w+40)+v.w+40)%(v.w+40);q.moveTo(x,v.top+y-40);q.lineTo(x-l*.14,v.top+y-40+l)}q.stroke()}q.globalAlpha=1}
  /* rain on the lens. It can be wiped off. */
  const l=L.lens;if(l)for(const d of l.drops){const x=d.x*v.w,y=v.top+d.y*v.h,r=d.r/Z;q.save();q.translate(x,y);q.scale(1,d.s);q.fillStyle=lensSpr();q.globalAlpha=.9;q.drawImage(lensC(),-r,-r,r*2,r*2);q.restore()}q.globalAlpha=1},
 (q,v)=>petals(q,v,['#ffb84a','#e8743a','#ffd98a','#c9452f'],18),
 null,
 (q,v)=>{if(!calm)for(let i=0;i<22;i++){const x=((i*173+t*6*(1+rnd(i))-cam.x*.9)%(v.w+60)+v.w+60)%(v.w+60)-30,y=v.top+((i*97+t*9)%v.h);q.globalAlpha=.12+.16*Math.sin(t*1.3+i);q.fillStyle='#fff3c4';el(q,x,y,2,2)}q.globalAlpha=1},
 (q,v)=>{if(!calm)for(let i=0;i<34;i++){const x=((i*131+Math.sin(t*.8+i)*22-cam.x*(.5+rnd(i)*.7))%(v.w+40)+v.w+40)%(v.w+40)-20,y=v.top+((i*83+t*(26+rnd(i)*30))%v.h);q.globalAlpha=(.75)*(1-(L.dawn||0)*.7);q.strokeStyle='#8d97a4';q.lineWidth=1.4;const r=2.4+rnd(i)*2.4;q.beginPath();for(let k=0;k<3;k++){const a=k*1.047+t*.5+i;q.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r);q.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}q.stroke()}q.globalAlpha=1},
 (q,v)=>{if(!calm)for(let i=0;i<26;i++){const x=((i*173+t*9*(1+rnd(i))-cam.x*(.7+rnd(i+5)*.5))%(v.w+60)+v.w+60)%(v.w+60)-30,y=v.top+v.h*.25+((i*97+t*4)%(v.h*.5))+Math.sin(t*1.3+i)*16;q.globalAlpha=.3+.6*Math.abs(Math.sin(t*1.7+i*2));stamp(q,glow('#e8ff7a',15),x,y);q.fillStyle='#fbffd0';el(q,x,y,2,2)}q.globalAlpha=1}
];
const lensSpr=()=>'#fff',lensC=()=>spr('lens',64,64,q=>{q.fillStyle=rad(q,24,22,34,'#ffffff30','#cfe4e620','#8fb0b466','#ffffff90','#ffffff00');el(q,32,32,31,31);q.fillStyle='#ffffffb0';el(q,22,19,7,4.6,-.6);q.fillStyle='#ffffff50';q.beginPath();q.arc(32,32,23,.5,1.7);q.lineWidth=3;q.strokeStyle='#ffffff70';q.stroke()});

/* ================= the clapperboard ================= */
function jaws(q,v,k,words){
  const h=v.h/2,o=(1-k)*(h+70);for(const s of[-1,1]){q.save();if(s<0){q.beginPath();q.rect(0,v.top-80,v.w,h+80);q.translate(0,v.top-o)}else q.translate(0,v.top+h+o);
    q.fillStyle='#16171a';q.fillRect(0,s<0?-70:0,v.w,h+70);const y=s<0?h-46:0;q.save();q.beginPath();q.rect(0,y,v.w,46);q.clip();q.fillStyle='#f4f1e6';q.fillRect(0,y,v.w,46);q.fillStyle='#16171a';for(let x=-60;x<v.w+60;x+=84){const d=s<0?46:-46;poly(q,x,y+46,x+42,y+46,x+42+d,y,x+d,y);q.fill()}q.restore();if(s>0&&words)words(q,h);q.restore()}
}
function drawJaws(q,v,c){
  const shut=c.quick?.3:.5,open=c.quick?.62:1.25,k=c.t<shut?smooth(c.t/shut):c.t<open-.3?1:smooth((open-c.t)/.3);
  jaws(q,v,k,(q,h)=>{if(c.quick)return;const s=Math.min(1,v.w/560);q.textAlign='center';q.fillStyle='#f4f1e6';q.font='800 '+26*s+'px '+TYPE;q.fillText(Run.i==AUD?SCENES[AUD].no:c.words?'SCENES 1 TO 7':'SCENE '+(Run.i+1),v.w/2,100);lettering(q,c.words||'Take '+Run.takes,v.w/2,100+76*s,68*s,LEM,'#000')});
}
/* the card before each scene, while the scenery is being painted */
let card=null;
function drawCard(q,v,c){
  const k=c.out!=null?1-smooth((t-c.out)/.45):smooth(Math.min(1,c.age*3));if(k<=0)return;const m=SCENES[c.i],s=Math.min(1,v.w/620,v.h/520);
  jaws(q,v,k,(q,h)=>{q.textAlign='center';q.fillStyle='#b9bcc4';q.font='800 '+19*s+'px '+TYPE;q.fillText(m.slug,v.w/2,92);q.fillStyle='#fff';let size=46*s;q.font=size+'px '+BIG;const wide=q.measureText(m.name).width;if(wide>v.w-40)size*=(v.w-40)/wide;lettering(q,m.name,v.w/2,92+58*s,size,'#fff','#000');q.fillStyle='#8d929c';q.font='800 '+17*s+'px '+TYPE;q.fillText(m.no||'SCENE '+(c.i+1)+'   TAKE '+c.take,v.w/2,92+96*s);
    /* a stem that grows as the scenery is painted */
    const y=92+150*s,w=150*s;line(q,'#3a3d44',5,v.w/2-w,y,v.w/2+w,y);line(q,SAGE,5,v.w/2-w,y,v.w/2-w+Math.max(1,w*2*c.done),y);q.save();q.translate(v.w/2-w+w*2*c.done,y);q.scale(.55*s,.55*s);q.rotate(t*2);q.drawImage(bloomSpr(KINDS[c.i][0]),-42,-42,84,84);q.restore()});
}

/* ================= pictures of the player's own disasters ================= */
function takeSnap(s){
  if(!P||!L)return;if(s.kind=='end'||s.kind=='bloom')keepStill();const list=save.shots[L.i]??=[];const n=list.filter(x=>x.k!='win'&&x.k!='bloom').length;if(s.kind!='win'&&s.kind!='bloom'&&n>=3){if(Math.random()<.65)return;list.splice(list.findIndex(x=>x.k!='win'&&x.k!='bloom'),1)}
  const c=document.createElement('canvas');c.width=192;c.height=132;const ww=360*Z*DP,hh=ww*132/192,x=cl((P.x-cam.x)*Z*DP-ww/2,0,Math.max(0,W-ww)),y=cl((P.y-60-cam.y-sceneV.top)*Z*DP-hh/2,0,Math.max(0,H-hh));
  try{c.getContext('2d').drawImage(cv,x,y,Math.min(ww,W),Math.min(hh,H),0,0,192,132);list.push({k:s.kind,by:s.by,n:Run.takes,u:c.toDataURL('image/jpeg',.62)});persist()}catch{}
}
/* the last frame of a scene, kept large enough to share */
let lastShot=null;
function keepStill(){
  const c=lastShot??=document.createElement('canvas');c.width=1080;c.height=760;const ww=Math.min(W,640*Z*DP),hh=ww*760/1080,x=cl((P.x-cam.x)*Z*DP-ww*.42,0,Math.max(0,W-ww)),y=cl((P.y-cam.y-sceneV.top)*Z*DP-hh*.72,0,Math.max(0,H-hh));
  try{c.getContext('2d').drawImage(cv,x,y,ww,Math.min(hh,H),0,0,1080,760);lastShot.i=L.i;lastShot.take=Run.takes}catch{}
}
const snapNow=kind=>{snapQ={in:0,kind}};

/* ================= the title garden, which grows as he does ================= */
const titlePlace=()=>{const h=new Date().getHours();return h>=20||h<6?6:h>=17?2:0};
const pointer={x:.5,y:.4,at:-9,look:-9};
let titleI=0;
function drawTitle(q,v){
  const li=titleI;cam.x=calm?300:300+t*9;cam.y=0;PLACE[li].sky(q);PLACE[li].back(q);HAZE[li]?.(q,v);
  const gy=v.top+v.h*(v.h>v.w?.74:.79),n=Math.min(1,.22+save.stats.blooms/420),th=LOOK[li];
  q.fillStyle=lin(q,gy,gy+200,th.g[0],th.dirt,th.dirt2);q.fillRect(0,gy,v.w,v.top+v.h-gy+2);for(let x=-10;x<v.w+50;x+=T)q.drawImage(turf(li,(x/T+9|0)%5),x-6,gy-22,T+12,56);
  /* friends who have turned up so far */
  const cx=v.w/2,w=v.w>v.h?v.w*.98:Math.min(v.w,980),fr=save.friends,put=(k,dx,f)=>{if(!fr[k])return;f(cx+dx*w/2,gy)};
  put('harold',.78,(x,y)=>harold(q,x,y+30,1,190));
  if(fr.weed){q.save();q.translate(cx-w*.41,gy-70);q.scale(.5,.5);q.drawImage(weedHead(),-180,-170,360,330);for(const s of[-1,1]){q.fillStyle='#1d2126';el(q,s*40+6,-22,10,12)}q.fillStyle=RED;el(q,0,34,24,22);q.restore()}
  const count=Math.round(n*v.w/15);for(let i=0;i<count;i++){const x=((i*61.8)%100)/100*v.w,k=KINDS[li][i%KINDS[li].length];drawFlower(q,{x,y:gy+3,k,s:.8+rnd(i)*.55,b:1,push:0,tilt:(rnd(i*3)-.5)*.4},th,(pointer.x*v.w-x)/200)}
  const side=v.w>v.h;put('franklin',side?-.2:-.62,(x,y)=>frog(q,{x,y,tie:1,s:.95}));put('josephine',side?-.07:-.5,(x,y)=>frog(q,{x,y,pearls:1,s:.9,d:-1,c:['#dfe58a','#9fb044','#5f7422']}));put('temp',.5,(x,y)=>temp(q,{x,y,tree:save.done}));put('maybe',.62,(x,y)=>{line(q,'#5fae4a',5,x,y,x,y-50);q.drawImage(bloomSpr('dandelion'),x-50,y-104,100,100)});
  put('gary',-.36,(x,y)=>snail(q,{x:x+Math.sin(t*.05)*30,y,gary:1,d:1}));if(save.trueEnd){q.save();q.translate(cx+w*.36,gy+2);q.scale(1.25,1.25);director(q,{bloom:1,happy:1,lx:-1});q.restore()}
  if(mode!='credits'){
    /* upright he stands over his name. Sideways he stands next to it */
    const wide=v.w>v.h,s=wide?Math.min(v.h/880,v.w/1240):Math.min(v.h/1240,v.w/720)*(v.h>v.w*1.9?1:.9),X=wide?v.w*.215:cx,Y=v.top+v.h*(wide?.4:v.h>v.w*1.9?.38:.28),b=calm?0:Math.sin(t*1.8)*8;faceLook.at=[X/v.w,(Y-v.top)/v.h,s*300/v.h];
    q.save();q.translate(X,Y);q.scale(s,s);q.translate(-372,-505);
    q.beginPath();q.moveTo(298,570+b);q.lineTo(290,628+b);q.bezierCurveTo(335,700,362,765,362,830);q.bezierCurveTo(362,900,318,950,262,995);q.lineTo(150,1500);q.lineTo(700,1500);q.lineTo(575,995);q.lineTo(457,882);q.lineTo(510,768);q.lineTo(395,763);q.lineTo(395,622+b);q.lineTo(450,570+b);q.closePath();q.lineJoin='miter';q.strokeStyle='#fff';q.lineWidth=26;q.stroke();q.fillStyle=SAGE;q.fill();
    q.translate(0,b);const px=(pointer.x*v.w-X)/v.w*2.4,py=(v.top+pointer.y*v.h-Y)/v.h*2.4,look=t-pointer.at<6;faceLook.x+=((look?cl(px,-1,1):Math.sin(t*.5)*.4)-faceLook.x)*.12;faceLook.y+=((look?cl(py,-1,1):0)-faceLook.y)*.12;
    q.translate(355,560);q.rotate(faceLook.x*.05);q.translate(-355,-560);face(q,{ring:fullRing(),spin:calm?0:Math.sin(t*.5)*.12,lw:13,eye:1.12,fit:save.fit,lx:faceLook.x,ly:faceLook.y,happy:t-(faceLook.poke||-9)<.9,blush:t-(faceLook.poke||-9)<1.6,shut:t%4.3<.12?1:0});q.restore();
    if(fr.four){const a=t*.7,r=s*300;bee(q,{x:X+Math.cos(a)*r*1.02,y:Y+Math.sin(a)*r*.9,on:1,f:Math.sin(a)>0?-1:1,s:s*3.4})}
  }
  drawFront(q,li,.9);WEATHER[li==1?0:li]?.(q,v);vignette(q,v,li);
}
const faceLook={x:0,y:0};

/* ================= the very beginning: one seed ================= */
const seed={n:0,k:0,tap:-9,open:0,look:0};
function drawPrologue(q,v){
  q.fillStyle='#0c0b0d';q.fillRect(0,v.top,v.w,v.h);const x=v.w/2,gy=v.top+v.h*.66,u=Math.min(1.25,v.w/420,v.h/640);
  seed.k+=(seed.n-seed.k)*.06;const k=seed.k,grow=cl(k-1,0,2)/2;
  q.fillStyle=(()=>{const e=q.createRadialGradient(x,gy-120*u,20,x,gy-90*u,430*u);e.addColorStop(0,'#ffeebc'+(k>.1?'58':'30'));e.addColorStop(.55,'#ffeebc14');e.addColorStop(1,'#ffeebc00');return e})();q.fillRect(0,v.top,v.w,v.h);
  q.fillStyle=lin(q,gy,gy+260,'#5a3a28','#2a1a16','#0c0b0d');q.beginPath();q.moveTo(0,gy+8);for(let i=0;i<=v.w+16;i+=16)q.lineTo(i,gy+Math.sin(i*.03)*3);q.lineTo(v.w+16,v.top+v.h);q.lineTo(0,v.top+v.h);q.fill();for(let i=0;i<60;i++){q.fillStyle=i%3?'#6b4836':'#00000030';el(q,rnd(i)*v.w,gy+16+rnd(i*3)*v.h*.3,2+rnd(i*5)*5,2+rnd(i*7)*3)}
  q.save();q.translate(x,gy);q.scale(u,u);const hit=Math.max(0,1-(t-seed.tap)*3);
  /* roots, then a stem, then a bud, then him */
  if(k>.4){q.lineCap='round';for(let i=0;i<5;i++){const L_=cl(k-.4,0,1)*(60+i*14),a=(i-2)*.5;line(q,'#d8b890',3-i%2,0,44,Math.sin(a)*L_*.4,50+L_*.5,Math.sin(a)*L_,50+Math.cos(a)*L_)}}
  if(grow>0){const h=grow*150;line(q,'#4f9140',9,0,34,-9*Math.sin(grow*3),-h*.5,0,-h);line(q,'#8fd05a',3,-2,34,-2-9*Math.sin(grow*3),-h*.5,-2,-h);for(const s of[-1,1])if(grow>.4){const m=(grow-.4)*1.6;q.fillStyle='#62ab4a';q.beginPath();q.moveTo(0,-h*.35);q.quadraticCurveTo(s*30*m,-h*.35-34*m,s*62*m,-h*.35-14*m);q.quadraticCurveTo(s*30*m,-h*.35+6,0,-h*.35);q.fill()}
   if(k>2.4&&seed.open<=.02){const m=cl(k-2.4,0,1);q.fillStyle='#62ab4a';el(q,0,-h-14*m,20*m,30*m);q.fillStyle='#ff9dbb';el(q,0,-h-34*m,9*m,14*m)}}
  if(k<2.6){q.save();q.translate(0,30+hit*3);q.scale(1+hit*.12,1-hit*.1);if(k<.5)stamp(q,glow('#ffe9a0',70),0,0,1+Math.sin(t*3)*.08);q.fillStyle=rad(q,-5,-6,26,'#f0cf98','#b98a50','#7a5428');q.beginPath();q.moveTo(0,-24);q.bezierCurveTo(16,-14,18,14,0,22);q.bezierCurveTo(-18,14,-16,-14,0,-24);q.fill();line(q,'#5a3c1c70',2,0,-18,3,0,0,16);q.restore()}
  if(seed.open>0){const o=seed.open;q.save();q.translate(0,-150-24);q.rotate(Math.sin(t*1.6)*.02);q.scale(.46,.46);q.translate(-345,-560);seed.lx=(seed.lx||0)+((seed.look?cl((pointer.x*v.w-x)/(v.w*.3),-1,1):0)-(seed.lx||0))*.14;seed.ly=(seed.ly||0)+((seed.look?cl((v.top+pointer.y*v.h-(gy-190*u))/(v.h*.3),-1,1):0)-(seed.ly||0))*.14;
    face(q,{all:1,open:o,spin:calm?0:t*.05,lw:13,eye:1.15,lx:seed.lx,ly:seed.ly,shut:o<.9?2:t%3.7<.12?1:0,wow:o>=.9&&t-seed.openAt<4.2&&t-seed.openAt>2.6,happy:t-seed.tap<1&&o>=1});q.restore()}
  if(t-seed.tap<.7){const m=(t-seed.tap)/.7;q.globalAlpha=1-m;q.strokeStyle='#fff';q.lineWidth=3;q.beginPath();q.arc(0,seed.open?-170:30,20+m*60,0,TAU);q.stroke();q.globalAlpha=1}
  q.restore();
}
