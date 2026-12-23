'use strict';
/* Flower Guy: the layout of every scene.

   Units are tiles. Heights count up from the bottom, so ground of height 3 means you stand at 3.
   g(length,height) lays ground, gap(length) leaves a hole. Everything after that is placed from
   the left end of the last piece:  h(4,5,3) is three hearts, 4 along and 5 up. */
function build(i){
  const L={i,zones:[],halos:[],seeds:[],pots:[],x:0,s:0,h:0,col:[],used:{},shown:{},hearts:[],golds:[],reel:null,foes:[],thorns:[],springs:[],plats:[],hooks:[],flags:[],hints:[],ladies:[],flies:[],npcs:[],props:[],pins:[],jig:[],winds:[],cues:[],decor:[],slick:[],rings:[],rooms:[],card:null,water:0,start:[3.5*T,10*T],goal:0,goalY:0,side:0,inks:[]};
  const X=dx=>(L.s+dx)*T,Y=y=>(ROWS-y)*T,set=(x,y,v)=>{x=Math.round(x);if(y>=0)(L.col[x]??=[])[y]=v};
  const foe=(kind,dx,y,o={})=>{const f={kind,x:X(dx+.5),y,r:20,vx:0,ph:dx*1.7,...o};f.home={...f};L.foes.push(f);return f};
  const plat=(k,dx,top,w,o={})=>{const m={k,x:X(dx),y:Y(top),x0:X(dx),y0:Y(top),w:w*T,dx:0,dy:0,ph:dx,...o};L.plats.push(m);return m};
  const b={L,X,Y,
    at(dx,y){L.start=[(dx+.5)*T,Y(y)]},
    g(n,h=2){L.s=L.x;L.h=h;for(let k=0;k<n;k++)for(let y=0;y<h;y++)set(L.x+k,y,1);L.x+=n},
    gap(n){L.s=L.x;L.x+=n},
    roof(dx,y,n,m){for(let k=0;k<n;k++)for(let j=0;j<m;j++)set(L.s+dx+k,y+j,1)},
    b(dx,y,n=1,m=1){for(let k=0;k<n;k++)for(let j=0;j<m;j++)set(L.s+dx+k,y+j,2)},     // wooden blocks
    /* a paper star on a string. Two of them side by side are one star */
    q(dx,y){const x=X(dx+.5),v=Y(y+.5),o=L.pins.find(p=>Math.abs(p.x-x)<T*1.7&&Math.abs(p.y-v)<T*1.6);if(o)o.x=(o.x+x)/2;else L.pins.push({x,y:v,k:L.pins.length+i,a:0,va:0,hp:4,cool:0,z:0})},
    p(dx,top,n){for(let k=0;k<n;k++)set(L.s+dx+k,top-1,4)},                           // a branch you can jump up through
    crack(dx,y,n=1,m=1){for(let k=0;k<n;k++)for(let j=0;j<m;j++)set(L.s+dx+k,y+j,5)}, // cracked planks: plant yourself to break them
    hay(dx,y,n,m){for(let k=0;k<n;k++)for(let j=0;j<m;j++)set(L.s+dx+k,y+j,8)},       // only somebody running in the sunset gets through
    /* a hidden room inside solid ground. Nobody can see it until they are in it. up: where the way out is */
    room(dx,y,n,m,up,top){for(let k=0;k<n;k++)for(let j=0;j<m;j++)set(L.s+dx+k,y+j,0);if(up!=null){for(const k of[0,1]){for(let j=y+m;j<top-1;j++)set(L.s+up+k,j,0);set(L.s+up+k,top-1,4)}L.springs.push({x:X(up+1),y:Y(y),z:0,k:'glow',v:Math.sqrt(2*2200*T*(top-y+1.7))})}L.rooms.push({x:L.s+dx,y,n,m,cover:1,up:up==null?null:L.s+up,top})},
    card(dx,y,o){L.card={x:X(dx+.5),y:Y(y+.5),...o}},                                  // somebody's post
    ghost(dx,top,n){for(let k=0;k<n;k++)set(L.s+dx+k,top-1,6)},                       // only visible in the reflection
    h(dx,y,n=1,arc=0){for(let k=0;k<n;k++)L.hearts.push({x:X(dx+k+.5),y:Y(y+.5+(n>1?arc*Math.sin(k/(n-1)*Math.PI):0))})},
    col(dx,y,n){for(let k=0;k<n;k++)b.h(dx,y+k)},
    path(n,...p){const seg=p.length-1;for(let k=0;k<n;k++){const u=k/(n-1)*seg,j=Math.min(seg-1,Math.floor(u)),f=u-j,e=f*f*(3-2*f);L.hearts.push({x:X(lerp(p[j][0],p[j+1][0],f)+.5),y:Y(lerp(p[j][1],p[j+1][1],e)+.5)})}},
    k(dx,y){L.golds.push({x:X(dx+.5),y:Y(y+.5),gold:1})},
    reel(dx,y){L.reel={x:X(dx+.5),y:Y(y+.5)}},
    e(dx,y=L.h,o){foe('beetle',dx,Y(y)-18,{vx:-65,...o})},
    sn(dx,y=L.h){foe('snail',dx,Y(y)-18,{vx:-28})},
    f(dx,y,a=1.1,o){const v=Y(y+.5);foe('wasp',dx,v,{y0:v,x0:X(dx+.5),amp:a*T,...o})},
    sp(dx,y,drop=3){foe('spider',dx,Y(y),{y0:Y(y-drop/2),amp:drop/2*T})},
    mole(dx,ph=dx*.7){foe('mole',dx,Y(L.h)-18,{ph})},
    pike(dx,ph=dx*.9,a=5.2){foe('pike',dx,L.water+90,{ph,amp:a*T,in:1})},
    bag(dx,y,skin){const v=Y(y);foe('bag',dx,v,{y0:v,skin})},
    t(dx,n=1){for(let k=0;k<n;k++)L.thorns.push({x:X(dx+k),y:Y(L.h)})},
    s(dx,y=L.h,k='drum',v=1300){L.springs.push({x:X(dx+.5),y:Y(y),z:0,k,v})},
    m(dx,top,d,vert=0,w=2.6){plat('leaf',dx,top,w,{d:d*T,vert})},
    cloud(dx,top,w=3){plat('cloud',dx,top,w,{z:0,land(m){m.z=1;jump(1010);P.boost=1;if(!SIM){Snd.fx.cloud?.();puff(m.x+m.w/2,m.y,'#ffffff',8,150)}}})},     // soft enough to bounce on
    pad(dx,w=2.5){const m=plat('pad',dx,0,w,{z:0});m.y=m.y0=L.water-9;m.reset=()=>{m.z=0;m.off=0}},
    crumb(dx,top,w=2){const m=plat('crumb',dx,top,w,{f:0,v:0});m.reset=()=>{m.f=0;m.v=0;m.y=m.y0;m.off=0}},
    flip(dx,top,w,grp){L.flips=1;plat('flip',dx,top,w,{grp})},
    ride(who,dx,top,w,v,...p){const q=p.map(([a,c])=>[X(dx+a),Y(top+c)]),ls=[];let len=0;for(let k=1;k<q.length;k++){const d=Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]);ls.push(d);len+=d}
      const m=plat('ride',dx,top,w,{who,v,len,u:0,go:0,at(u){let d=u*len;for(let k=0;k<ls.length;k++){if(d<=ls[k]||k==ls.length-1){const f=ls[k]?d/ls[k]:0,e=(1-Math.cos(f*Math.PI))/2;return[lerp(q[k][0],q[k+1][0],f),lerp(q[k][1],q[k+1][1],e)]}d-=ls[k]}}});m.reset=()=>{m.u=0;m.go=0};return m},
    hook(dx,y){L.hooks.push({x:X(dx+.5),y:Y(y),z:0})},                                // a bell to bite
    wind(dx,y,w,h,vx,vy){L.winds.push({x:X(dx),y:Y(y+h),w:w*T,h:h*T,vx,vy})},
    slick(dx,n){L.slick.push([L.s+dx,L.s+dx+n])},
    c(dx){L.flags.push({x:X(dx+.5),y:Y(L.h)})},                                       // a mark: progress is saved here
    lady(dx,y=L.h){L.ladies.push({x:X(dx+.5),y:Y(y)-4})},
    fly(dx,y){L.flies.push({x:X(dx+.5),y:Y(y+.5),off:0})},
    npc(k,dx,o={}){const n={k,x:X(dx+.5),y:Y(o.y??L.h),f:1,...o};n.y=Y(o.y??L.h);L.npcs.push(n);return n},
    prop(k,dx,o={}){const p={k,x:X(dx+.5),y:Y(o.y??L.h),...o};p.y=Y(o.y??L.h);L.props.push(p);return p},
    hint(dx,y,k){L.hints.push({x:X(dx+.5),y:Y(y),k})},
    say(dx,id,o={}){L.cues.push({x:X(dx),id,z:L.zones.some(z=>z.b>1e5)?1:0,...o})},                                  // a line for the Director
    on(dx,f,o={}){L.cues.push({x:X(dx),f,z:L.zones.some(z=>z.b>1e5)?1:0,...o})},                                     // something that happens
    ink(dx,top,n,trig,o={}){L.inks.push({x:L.s+dx,y:top-1,n,at:trig==null?null:X(trig),i:0,...o})},   // drawn while you watch
    goal(dx){L.goal=X(dx+1);L.goalY=Y(L.h)}
  };
  Object.assign(b,elsewhere(b,L,plat,X,Y),dreaming(b,L,plat,X,Y),toys(b,L,plat,X,Y),lastPage(b,L,plat,X,Y));
  PLAN[i](b,L);
  L.w=L.x*T;
  /* plant the garden: buds wherever there is open soil */
  const busy=[...L.pots.flatMap(p=>[p.x-T,p.x,p.x+T]),...L.props.filter(p=>p.k=='finish'||p.k=='sunbeam').flatMap(p=>[p.x-T*1.4,p.x-T*.7,p.x,p.x+T*.7,p.x+T*1.4]),...L.thorns.map(h=>h.x+T/2),...L.springs.map(q=>q.x),...L.flags.map(q=>q.x)],no=(x,y)=>busy.some(q=>Math.abs(q-x)<T*.8);
  for(let x=1;x<L.x-1;x++){const c=L.col[x];if(!c)continue;
    for(let y=0;y<c.length;y++){if(L.rooms.some(r=>x>=r.x&&x<r.x+r.n&&y+1>=r.y&&y+1<r.y+r.m))continue;if(c[y]!=1||c[y+1]||c[y+2]||(c[y+1]==null&&L.bare?.(x,y+1)))continue;
      /* in beds, mostly of one kind, with bare grass in between: something for the eyes to rest on */
      const bed=Math.floor((x+rnd(i*9+y)*6)/6),lush=rnd(bed*7.3+i*31+y),own=rnd(bed*3.1+i*17+y);
      for(let j=0;j<2;j++){const r=rnd(x*2+j+i*77+y),px=(x+.2+j*.5+r*.2)*T,thin=Math.max(L.thin?.(x)??0,L.zones.some(z=>z.k=='small'&&x>z.a&&x<z.b)?(lush<.4?.97:.74):lush<.3?.93:.46);if(r<thin||no(px))continue;
        const set=L.flora?.(x,y+1)||KINDS[i],kin=rnd(x*5+j*3+i);L.decor.push({x:px,y:(ROWS-1-y)*T,k:set[Math.floor((kin<.22?kin/.22:own)*set.length)],s:.72+rnd(x+j*9)*.5,b:0,push:0,tilt:(rnd(x*3+j)-.5)*.5})}}}
  if(L.water&&!L.mirror)for(let x=2;x<L.x;x++){if(!L.col[x]?.length&&rnd(x*3)>.62&&!L.plats.some(m=>m.k=='pad'&&x*T>m.x-60&&x*T<m.x+m.w+20))L.decor.push({x:(x+.5)*T,y:L.water+8,k:'waterlily',s:.8+rnd(x)*.4,b:0,push:0,tilt:0})}
  for(const f of L.decor)if(L.zones.some(z=>z.k=='small'&&f.x>z.a*T&&f.x<z.b*T)){f.s*=f.k=='waterlily'?2.6:1.9+rnd(f.x)*1.7;f.big=1}else if(L.zones.some(z=>z.k=='dream'&&f.x>z.a*T&&f.x<z.b*T)){f.k=WILD[Math.floor(rnd(f.x)*WILD.length)];f.s*=1.5}
  L.total=L.hearts.length;
  /* bubbles, a little too high to reach by accident: most of them have a petal in them, and the rest are full of hearts */
  L.bubs=[];if(i<7){const top=x=>{const c=L.col[x]||[];for(let y=1;y<=c.length;y++)if(c[y-1]&&![4,6].includes(c[y-1])&&!c[y]&&!c[y+1]&&!c[y+2]&&!c[y+3]&&!c[y+4]&&!c[y+5])return y;return 0},clear=(x,y)=>![...L.hearts,...L.golds,...L.hooks,...L.springs,...L.flags,...L.npcs,...L.foes.filter(f=>f.kind!='beetle'&&f.kind!='snail'),L.reel,L.card].some(o=>o&&Math.abs(o.x-x)<T*1.7&&Math.abs(o.y-y)<T*3);
    [.13,.22,.31,.4,.49,.58,.67,.76,.86].forEach((f,k)=>{for(let d=0;d<26;d++){const x=Math.round(L.x*f)+(d%2?-1:1)*Math.ceil(d/2),h=top(x);if(!h||top(x-1)!=h||top(x+1)!=h||L.nobub?.(x))continue;const X=(x+.5)*T,Y=(ROWS-h-3.4)*T;if(!clear(X,Y))continue;L.bubs.push({x:X,y:Y,k:k%3==2?'hearts':'petal',n:k,ph:k*1.7});break}})}
  return L;
}

const PLAN=[
/* ================= 1. THE MEADOW: learn to be a flower ================= */
b=>{
 b.at(15,2);
 b.g(23);b.prop('board',5,{s:['NOTHING','THIS WAY']});b.reel(1.2,2.4);b.say(11,'left',{left:1});b.hint(18.5,6.2,'walk');
 b.g(11);b.h(1,2,6);b.say(-1,'hearts');b.hint(9.2,6.6,'jump');b.say(6,'leap',{on:()=>!Run.said.jumped&&save.aud!=2});
 b.g(5,3);b.h(1,5.4,3,.6);
 b.g(6,4);b.c(0);b.h(1,4,3);b.say(1,'gap');b.hint(4.6,9.4,'float');
 b.gap(6);b.h(0,6.4,6,1.2);
 b.g(16,3);b.on(1,()=>ev('overgap'));b.npc('gary',6,{f:1});b.say(3,'gary');b.e(12);b.say(8.4,'beetle');b.h(10,6.4,4,.7);
 b.g(13,3);b.say(1,'stretch');b.hint(3.6,8.8,'stretch');b.col(4,5,2);b.col(6,5,2);b.q(8,7);b.q(9,7);b.col(11,5,2);
 b.g(8,3);b.say(1,'bite');b.hook(5.4,7.7);b.hint(3,9.6,'bite');
 b.g(9,9);b.h(2,9,6);b.on(1,()=>Run.said.bitten||(Run.said.bitten=1,Dir.line('bitten')));b.room(1,3,7,4,5,9);b.crack(2,7,2,2);b.card(1,3.5);b.h(3,3.2,2);b.say(1.8,'cracked');
 b.gap(12);b.path(10,[0,9.6],[11,4.4]);
 b.g(20,2);b.c(1);b.say(3,'bee',{on:()=>!St.four});b.hint(14.6,8.4,'dance');b.say(13.4,'dance',{on:()=>P.pet>1});b.prop('bigdaisy',9,{id:'bed'});b.e(16);b.h(13,5.4,4,.8);
 b.g(15,2);b.s(4);b.say(.5,'spring');b.p(7,8,5);b.h(7,8,3);b.k(10,12.4);b.e(9);b.e(13);
 b.gap(6);b.m(.8,3,2.6);b.h(0,6,6,1);
 b.g(12,4);b.say(1,'spot');b.lady(2);b.b(6,4,3);b.b(7,5,2);b.q(8,9);b.h(6,7,3,1);
 b.g(5,2);b.fly(2,4);b.say(-.5,'fly');
 /* the flight. Wings last for as long as there is nothing underneath him, and there are islands to rest on */
 b.gap(76);b.L.sky=[(b.L.s-2)*T,(b.L.s+75)*T];b.path(14,[1,5],[7,11],[14,14]);b.roof(16,9,6,2);b.fly(18.4,13.2);
 b.path(15,[23,13],[28,7.6],[35,16]);b.f(28,13,1.3);b.cloud(25,8.4,3);b.cloud(31,11,3);b.roof(37,12,6,2);b.fly(39.4,16.2);b.k(39.6,20.6);
 for(let k=0;k<18;k++)b.h(50.2+Math.cos(k/18*TAU)*4.4,14.6+Math.sin(k/18*TAU)*4.4);b.q(50,14.6);b.cloud(45,10,3);b.cloud(54,18.6,3);b.roof(59,10,6,2);b.fly(61.4,14.2);
 b.path(16,[66,14],[70,18],[75,7]);b.f(70.6,11,1.3);b.cloud(68,7.4,3);
 b.g(6,3);b.c(2);b.say(3.4,'after');
 b.g(36,2);b.sn(5);b.say(1,'bowl');b.seed(8);b.e(12);b.e(15);b.e(18);b.h(10,2,8);b.pot(23.4,2);b.b(30,2,2,2);b.k(30.5,9);
 b.gap(5);b.h(0,5,5,1);
 b.g(19,2);b.prop('hivetree',12,{id:'hive'});b.on(7,()=>STORY[0].hive());b.hint(16.6,9.6,'boost');b.col(17,4.8,4);
 b.g(9,7);b.on(.6,()=>STORY[0].boosted());b.h(1,7,6);
 b.gap(8);b.path(7,[0,9],[3.4,12],[7.4,8.4]);
 b.g(24,6);b.h(1,6,4);b.npc('gary',13,{f:1,end:1});b.say(10,'garyend');b.goal(17);
},
/* ================= 2. THE POND: things that hold you for a moment ================= */
b=>{
 b.at(7,2);b.L.water=b.Y(1.3);b.g(3,15);b.h(0,15.2,2);b.card(1,16.2);b.col(3.1,5,9);b.say(3.6,'cliff',{left:1});
 b.g(16,2);b.say(8,'rain');b.h(7,2,5);b.sn(13);
 b.g(14,3);b.npc('franklin',7,{f:1,id:'frank'});b.on(3.6,()=>STORY[1].meet());b.h(10,3,3);
 b.gap(14);b.say(-1.4,'pads');b.pad(.8);b.pad(5.4);b.pad(10);b.h(1.4,3.4,2);b.h(3.6,5.6,2);b.h(6,3.4,2);b.h(8.2,5.6,2);b.h(10.6,3.4,2);
 b.g(6,3);b.say(.4,'look');b.h(1,3,4);
 b.gap(3);b.g(2,2);b.s(.5,2,'frog',1260);b.say(-4,'frogs');b.col(.5,5,4);
 b.gap(2);b.g(1,2);b.s(0,2,'frog',1260);/* a colleague at the foot of the wall, for anyone who fell short */b.g(10,7);b.h(1,7,4);b.hook(7,12.2);b.k(7,16.4);b.sn(3);
 b.gap(3);b.path(4,[-1,8.6],[2.4,5]);
 b.g(14,3);b.sn(4);b.sn(9);b.q(6,7);b.q(7,7);b.c(12);
 b.gap(38);b.say(-1.8,'dragon');b.ride('duchess',.5,3.4,3,172,[0,0],[9,3.2],[18,.4],[27,3.8],[34,.2]);b.sp(8.6,12,4.6);b.sp(18,10.4,5);b.f(26,8.6,.8);b.path(24,[2,6],[9,9.8],[18,6],[27,10.2],[33,6]);b.k(13.4,11.6);
 b.g(12,3);b.c(1);b.on(4,()=>STORY[1].lens());b.h(3,3,6);
 b.gap(19);b.say(-1.4,'pike');b.pad(1);b.pike(4.4,0);b.pad(5.8);b.pike(9.2,1.4);b.pad(10.6);b.pike(13.8,.5);b.pad(15.2);b.h(4,5.4,2);b.h(8.8,5.4,2);b.h(13.4,5.4,2);b.reel(9.4,9.2);
 b.g(6,3);b.lady(2);b.sn(4);
 b.gap(3);b.g(2,2);b.s(.5,2,'frog',1260);b.h(.5,8,1);
 /* one drop of dew, and he's the size of a ladybird */
 b.gap(3);b.g(11,3);b.c(1);b.h(3.4,3,3);b.prop('dew',8.6);b.on(6.4,()=>STORY[1].dew());b.prop('burrow',9.6,{over:1});b.g(5,18);
 b.zone('small');
 b.g(5,18);b.g(15,3);b.prop('mouth',-2.4,{over:1});b.c(1.4);b.prop('lost',5.4,{s:'button',a:-.05});b.e(10.4,3,{skin:'bear',vx:65});b.e(13.4,3,{skin:'bear'});b.h(4,3,5);b.prop('pencil',13,{a:.36});
 b.gap(24);b.say(-1.6,'boats');b.boats(0,24,2.3,6);b.path(18,[2,6.2],[7,8.8],[12,5.8],[17,8.8],[22.4,5.8]);
 b.g(33,3);b.on(1.4,()=>STORY[1].race());b.prop('finish',2.6,{id:'finish'});b.c(4.6);b.prop('lost',9.4,{s:'marble'});b.e(10.6,3,{skin:'bear'});b.hint(13.4,8.6,'rain');b.say(12.4,'climb');b.rain(13.2,3,19,5);b.rain(16.2,3,19,5);b.col(13.5,7,3);b.col(16.5,10,3);b.col(13.5,13,2);
 b.daisy(19.4,11.4);b.h(20.4,14,2);b.daisy(24.6,13);b.k(25.6,18.6);b.daisy(28.2,12.2);b.h(29.2,15,2);b.prop('lost',22.6,{s:'spool',z:.9});b.h(20,3,4);b.lady(26.6);b.rain(31.2,3,17,4);
 b.g(5,12);b.c(1);b.say(.6,'post');
 b.gap(36);b.ride('letter',.1,12.2,3.9,292,[0,0],[6,2.8],[13,-3.4],[20,1.6],[26,-1],[31.6,-7.8]);b.path(26,[5,16.4],[12,10.4],[19,15.4],[25,12.6],[31,6.4]);b.h(8.6,18.4,2);b.h(22,18,2);b.prop('lost',0,{s:'cap',y:-40});
 b.g(17,3);b.h(1,3,4);b.prop('lost',4.4,{s:'clip'});b.prop('sunbeam',10);b.on(8.2,()=>STORY[1].sunny());b.g(6,18);
 b.unzone();
 b.g(5,18);
 b.g(18,3);b.c(1);b.npc('josephine',10,{f:-1,id:'jo'});b.on(6,()=>STORY[1].deliver());b.h(12,3,4);
 b.gap(6);b.pad(1.8);b.h(0,5,6,1);
 b.g(17,5);b.prop('couple',9,{id:'couple'});b.on(3.6,()=>STORY[1].ending());b.hint(17.6,10.4,'plant');
 b.g(4,2);b.L.pit=b.L.s;b.crack(0,3,4,2);
 b.g(6,2);b.roof(0,5,6,8);b.on(1,()=>STORY[1].through());b.h(1,2,4);
 b.g(33,2);b.h(2,2,3);b.seed(6);b.pot(13,2);b.npc('gary',21,{f:1,end:1,hat:'snorkel'});b.say(18,'garyend');b.goal(25);
},
/* ================= 3. THE CLIFFS: climb with the wind ================= */
b=>{
 b.at(15,2);b.g(11,8);b.room(1,2,8,3);b.hay(9,2,2,3);b.card(2,2.6);b.h(4,2.2,4);b.say(12.6,'hay',{left:1});
 b.g(17,2);b.h(8,2,5);b.say(9,'sun1');b.e(14);
 b.g(6,4);b.h(1,4,4);
 b.gap(12);b.say(-1.5,'leaf');b.crumb(.8,4,2.2);b.crumb(4.4,5,2.2);b.crumb(8,6,2.2);b.h(2.4,7,2);b.h(6,8,2);b.h(9.6,8.6,2);
 b.g(11,6);b.say(1,'sun2');b.e(6);b.say(7,'wind');b.h(3,6,4);
 b.gap(6);b.wind(.2,2,5.6,14,0,-330);b.say(-1,'lift');b.col(2.6,8,7);
 b.g(9,13);b.c(2);b.f(6,16,1);b.h(3,13,5);
 b.gap(15);b.say(-2,'gust');b.wind(-1,8,17,14,190,0);b.path(11,[0,16],[7,14.8],[14,13]);b.f(5,18.8,1);b.cloud(9,9.4,3);
 b.g(12,11);b.say(1,'sun3');b.sn(5);b.e(9);b.q(6,15);b.q(7,15);
 b.g(6,14);b.hook(2.5,19.4);b.p(4,20.4,2);b.k(4.5,24.4);b.h(1,14,2);
 b.g(5,17);b.say(1,'harold');b.lady(3);
 b.gap(13);b.crumb(1,17,2);b.crumb(4.4,18,2);b.crumb(7.8,19,2);b.f(3.4,20.4,1.2,{dive:1});b.h(1.4,19,1);b.h(4.8,20,1);b.h(8.2,21,1);
 b.g(10,19);b.c(2);b.say(4,'up');b.h(4,19,4);b.e(7);
 b.gap(24);b.wind(.2,10,5.2,17,0,-330);b.wind(10.4,10,4.4,20,0,-350);b.wind(18.4,10,5.6,20,0,-330);/* right up to the rock, or he hangs under the ledge */b.col(3,21,4);b.path(7,[5.4,24],[10,20]);b.col(12.4,20,6);b.path(5,[14.6,25.6],[18.4,22]);b.f(8,23.4,1.2);b.cloud(6.4,17.6,3.2);b.cloud(15.4,17.4,3);b.k(12.4,29.6);
 b.g(8,22);b.sn(4);b.hook(6.4,26.8);
 b.g(7,28);b.reel(-8.4,31.4);b.h(1,28,4);b.c(4);
 b.gap(47);b.say(-1.6,'kite');b.ride('kite',.5,28,2.7,285,[0,0],[8,7],[15,1.6],[23,9.4],[31,2],[37,5],[43.4,0]);b.path(26,[3,33],[9,37],[16,31.4],[24,39.4],[32,31.6],[38,35],[43,30.6]);b.k(24.4,42.2);b.f(19.6,30.4,1.2);b.f(33.4,39.4,1);for(const[x,y]of[[5,22],[12.6,21],[20,22.4],[27.6,21.4],[34.6,22.6],[39.6,24],[43.7,26]])b.cloud(x,y,3.2);b.q(12,40.4);
 b.g(72,28);b.say(3,'top');b.prop('harold',17,{id:'harold',tall:300});b.on(11.4,()=>STORY[2].turn());b.hint(23,34,'sun');b.h(24,28,28);b.e(33);b.e(37);b.e(41);b.e(45);b.e(49);b.npc('gary',61,{f:1,end:1});b.say(58,'garyend');b.goal(66);
},
/* ================= 4. UNDER THE MEADOW: find your way by what glows ================= */
(b,L)=>{
 const TOP=24,tun=(n,fl,room)=>{b.g(n,fl);b.roof(0,fl+room,n,TOP-fl-room)},pit=(n,y)=>{b.gap(n);b.roof(0,y,n,TOP-y)};
 L.dark=TOP;L.flora=(x,y)=>y>=TOP?KINDS[0]:null;L.thin=x=>.52;L.bare=(x,y)=>y>=TOP&&x>30&&x<L.hole+7&&!L.zones.some(z=>x>=z.a&&x<z.b);
 b.at(3,TOP);
 b.g(12,TOP);b.h(5,TOP,4);b.prop('board',7,{s:['PLEASE','JUMP IN']});
 b.g(6,11);b.col(2.6,13,8);
 tun(13,11,7);b.b(12,TOP,1,7);b.prop('board',9,{s:['SURFACE','CLOSED'],y:TOP});b.say(1,'over',{lo:b.Y(20)});b.say(10.4,'over2',{lo:b.Y(20)});
 b.say(-1,'fall',{hi:b.Y(20)});b.say(5,'dark',{hi:b.Y(20)});b.e(10);b.h(3,11,5);b.room(2,5,9,4,8,11);b.crack(4,9,2,2);b.card(2.4,5.6);b.h(5,5.2,3);b.say(3.4,'cracked',{hi:b.Y(20)});
 tun(6,9,8);b.h(1,11.4,4,.7);
 tun(16,9,8);b.npc('maybe',9,{id:'maybe'});b.on(5.4,()=>STORY[3].meet());b.say(-3,'bulbs');
 pit(6,17);b.p(2,9,2);b.h(2,11,2);
 tun(17,8,8);b.sp(5,15.4,4.6);b.sp(11,15.4,4.6);b.sn(14);b.h(3,8,4);b.h(8,8,3);b.say(3,'bones');
 tun(7,6,10);b.c(3);
 tun(22,3,17);b.s(3,3,'glow',1290);b.p(5,10,4);b.h(5,10,3);b.hook(11.4,14.6);b.p(13.4,14,4);b.h(13.4,14,3);b.e(9);b.e(16);b.k(20.6,17.4);b.reel(1,16.4);b.p(0,15,2);b.hook(2.4,12.6);b.h(8,3,6);
 pit(38,18);b.say(-2.4,'worm');b.ride('worm',.6,3.6,6,168,[0,0],[9,1.4],[18,-.6],[30.6,1.6]);b.sp(10,16,6.6);b.sp(17,14.6,7);b.bag(23,15,'rock');b.bag(27,15,'rock');b.path(20,[4,6.6],[12,8.2],[21,5.8],[33,8]);b.k(20,12.6);b.hook(20.4,9.6);
 tun(9,5,9);b.c(3);b.lady(6);
 tun(25,4,7);b.say(.6,'mole');b.mole(5,0);b.mole(10,1.6);b.mole(15,.7);b.mole(20,2.3);b.h(3,4,4);b.h(8,6.6,3,.6);b.h(13,6.6,3,.6);b.h(18,6.6,3,.6);
 tun(17,4,12);b.say(1,'wait');b.say(7,'nursery');b.prop('nursery',8);b.on(12.6,()=>STORY[3].doze());b.g(5,TOP);
 /* asleep. B is how high up her dream is */
 {const B=88,isle=(dx,y,n,m=4)=>b.roof(dx,y-m,n,m);b.zone('dream');Object.assign(L.zones[0],{base:B,floor:B-9});b.gap(118);L.h=B;
  isle(0,B,13);b.c(7.4);b.h(9,B,3);b.hint(12.6,B+5.6,'hop');b.keys(14.1,B+.3,17);b.path(15,[14.6,B+2],[20,B+3.6],[26,B+2],[31,B+3.6]);
  for(let k=0;k<19;k++)b.h(22.6+Math.cos(k*.66)*(1.3+k*.26),B+12+Math.sin(k*.66)*(1.3+k*.26));b.k(22.6,B+12);
  L.h=B+1;isle(33.4,B+1,6);b.c(35.4);b.prop('stairs',29.6,{y:B+7.4});b.flock(40.2,22.6,B+1.7,5);b.say(37,'sheep');b.prop('fence',51,{y:B-3});b.path(16,[41,B+5],[46,B+7.4],[51,B+5.4],[56,B+7.4],[61.4,B+5]);b.f(50.6,B+10.4,1.4,{skin:'alarm'});
  isle(63.4,B+1,8);b.c(65);b.lady(68);b.prop('moon',74.6,{y:B+3.4});b.say(66,'moon');b.snore(75.6,B+4.6,B+18.4,9,6);b.path(11,[76.4,B+8],[84,B+20]);b.f(79,B+15,1.7,{skin:'alarm'});b.prop('stairs',70,{y:B+13});
  L.h=B+18;isle(86,B+18,10);b.c(88);b.prop('door',90.6,{y:B+18});b.h(92.4,B+18,3);b.p(96,B+18,3);L.drop=[b.X(97),b.X(113.4),b.Y(B+16.4),b.Y(B-44)];
  for(let k=0;k<52;k++){const a=k*.37,y=B+11.4-k*1.02;b.h(104.7+Math.sin(a)*4.7,y);if(k%2)b.h(104.7-Math.sin(a)*4.7,y)}b.halo(105.2,B+3);b.halo(101.4,B-10);b.halo(109,B-22.4);b.halo(105.2,B-35);b.unzone()}
 b.g(5,TOP);tun(11,4,12);b.h(6,4,4);
 b.g(9,4);L.hole=L.s;b.say(-1.5,'shaft');b.on(1.2,()=>STORY[3].shaft());b.col(6,9,5);b.col(6,16,5);
 b.g(13,TOP);b.c(2);b.hint(9,TOP+7.4,'fluff');
 b.gap(23);b.m(9.6,TOP+.4,0,0,3);b.path(9,[-1,TOP+3],[3,TOP+6],[8.6,TOP+2.6]);b.path(9,[13,TOP+3.4],[16,TOP+6],[21.6,TOP+2.4]);b.on(4,()=>Dir.line('gift2'));
 b.g(25,TOP);b.npc('gary',13,{f:1,end:1});b.say(10,'garyend');b.goal(18);
},
/* ================= 5. THE STUDIO: every jump changes the set ================= */
(b,L)=>{
 b.at(3,2);L.thin=x=>x<L.edge?.2:x%7<2?.1:2;
 b.g(25,2);L.edge=25;b.say(8,'paper');b.h(6,2,5);b.prop('bigtree',20);b.on(16,()=>STORY[4].edge());
 b.g(16,2);b.say(7,'studio');b.e(12,2,{crew:1});b.prop('coffee',9);b.h(4,2,4);
 b.gap(12);b.say(-3,'flip');b.flip(1,2.6,2.6,0);b.flip(4.8,3.4,2.6,1);b.flip(8.6,2.6,2.6,0);b.h(1.6,4,2);b.h(5.4,5,2);b.h(9.2,4,2);
 b.g(14,3);b.p(8,12,5);b.card(10,12.8);b.h(8,12.2,2);b.npc('temp',6,{id:'temp'});b.on(3,()=>STORY[4].temp());b.h(9,3,4);
 b.g(17,3);b.say(1,'bags');b.bag(4,11);b.bag(8,11);b.bag(12,11);b.h(3,3,11);b.e(14,3,{crew:1});
 b.g(12,2);b.c(1);b.flip(8.2,5,2.8,1);b.flip(3.8,7.6,2.8,0);b.flip(8.2,10.2,2.8,1);b.flip(3.8,12.6,2.8,0);b.h(9,6.4,2);b.h(4.6,9,2);b.h(9,11.6,2);b.k(1,14.4);
 b.g(16,14);b.c(1);b.path(9,[-4,19],[-14,18.6],[-28,14.4]);b.say(.4,'catwalk');b.prop('potatoes',5,{id:'spuds'});b.on(2,()=>STORY[4].potato());b.prop('monitors',11);b.say(8.4,'monitors');
 b.g(9,14);b.prop('storyboard',4);b.say(2,'board');b.e(6,14,{crew:1});
 b.gap(17);b.flip(1,14,2.4,0);b.flip(4.8,14.8,2.4,1);b.flip(8.6,14,2.4,0);b.flip(12.6,13.2,2.4,1);b.bag(6,22);b.bag(13.8,21);b.h(1.6,15.6,1);b.h(5.4,16.4,1);b.h(9.2,15.6,1);b.h(13.2,14.8,1);b.hook(9.4,20);b.k(9.4,24.4);
 b.g(9,12);b.s(5,12,'tramp',1290);b.lady(2);
 b.gap(8);b.p(1.4,19,5);b.h(1.4,19,4);b.reel(5.6,23.4);b.k(3.4,25.6);b.path(5,[6,17],[8,9.6]);
 b.g(11,7);b.c(2);b.say(5,'bosspre');
 b.g(28,2);L.boss={x:b.X(0),w:28*T,floor:b.Y(2),door:L.x};b.on(3,()=>STORY[4].boss());
 b.g(3,11);b.hint(-1.6,9.4,'grip');b.col(-2,5,6);b.on(.4,()=>STORY[4].over());b.h(0,11,3);
 b.g(44,2);b.c(4);b.prop('mark',12,{id:'mark'});b.on(8,()=>STORY[4].encore(),{enc:1});b.c(18);b.npc('gary',32,{f:1,end:1,hat:'set'});b.say(29,'garyend');b.goal(37);
},
/* ================= 6. THE UNFINISHED PAGE: it is drawn as you go ================= */
(b,L)=>{
 b.at(4,2);L.paper=1;L.noFour=0;
 b.g(28,2);b.say(5,'paper');b.on(14,()=>STORY[5].cold());b.say(24,'colour');b.h(20,2,5);
 b.g(8,3);b.g(9,4);b.slick(0,9);b.h(2,4,5);
 b.gap(12);b.say(-3,'gap');b.ink(0,4,12,-2.6,{v:5.2,wait:2.2});b.h(1,4.4,10);
 b.g(8,4);b.c(1);b.say(2,'bridge');
 b.gap(17);b.ink(1,5,3,-2);b.ink(5.6|0,7,3,1.4);b.ink(10,9,3,6);b.ink(14,11,3,10.4);b.say(1.4,'stairs');b.h(1.4,6.6,2);b.h(5.6,8.6,2);b.h(10.4,10.6,2);b.k(15,16.6);b.hook(15.4,16);
 b.g(8,12);b.slick(2,5);b.h(2,12,4);
 b.gap(13);b.card(.6,4.4);b.say(-4.4,'below');b.ink(2,16,4,-2.2,{oops:1});b.ink(2,12,9,null,{id:'fix',v:9});b.on(-.8,()=>STORY[5].wrong());b.path(6,[2,13.6],[10,13.6]);
 b.g(8,11);b.c(2);
 b.gap(32);b.on(-6.5,()=>STORY[5].duck());b.L.duckAt=[L.s+.6,10.6];b.path(16,[4,13.4],[11,14.6],[19,12.4],[27,14.4]);b.t(0,0);b.k(15.4,19);b.hook(15.4,17);b.sp(10,20.4,5.4);b.sp(21,20,6);
 b.g(12,9);b.c(2);b.say(4,'empty');b.h(5,9,5);
 b.g(9,7);b.reel(1,12);b.slick(0,9);
 b.g(12,5);b.c(1);b.on(8,()=>STORY[5].chase());
 /* the chase */
 b.g(10,5);b.h(1,5,6);b.g(5,7);b.g(5,9);b.gap(5);b.h(0,11,5,1);b.g(8,8);b.t(4);b.gap(4);b.ink(0,8,4,-5,{v:11});b.g(6,8);b.b(3,8,1,2);b.gap(6);b.ink(1,7,4,-4,{v:11});b.h(1,8,4);
 b.g(9,5);b.t(5);b.h(3,8,5,.6);b.g(5,7);b.gap(7);b.ink(2,8,3,-4,{v:10});b.g(7,6);b.b(4,6,1,2);b.gap(5);b.h(0,8,5,1);b.g(8,5);b.k(5.5,10.6);
 b.g(14,3);b.on(5,()=>STORY[5].safe());
 b.gap(21);b.on(-5,()=>STORY[5].leap());L.leap=[L.s*T,(L.s+23)*T,b.Y(4)];
 b.g(28,4);b.c(5);b.on(10,()=>STORY[5].dawn());b.h(8,4,8);b.prop('lastpage',21.6,{id:'lastpage'});b.on(18.6,()=>STORY[5].fold());
 b.page(102,[9,7.8,'sun'],[17,4.4,'house'],[25,8.2,'whale'],[33,5,'rocket'],[41,8.4,'fish'],[49,4.2,'rainbow',1.5],[57,7.8,'teapot'],[65,4.6,'boat'],[73,8.2,'cat'],[81,4.6,'jelly'],[89,7.8,'clock'],[96,4.8,'moon']);
 b.g(27,4);b.c(6);b.npc('gary',15,{f:1,end:1,sketch:1});b.say(12,'garyend');b.goal(20);
},
/* ================= 7. THE MIRROR: trust the reflection ================= */
(b,L)=>{
 b.L.water=b.Y(5.7);L.mirror=1;L.camAt=5.4;L.camMin=-58;b.at(4,7);     // the camera stays low, so the reflection is always in view
 b.g(20,7);b.say(10,'steps');b.h(8,7,5);
 b.gap(11);b.ghost(1,7,2);b.ghost(5,8,2);b.ghost(8,7,2);b.h(1,8,2);b.h(5,9,2);b.h(8,8,2);
 b.g(16,7);b.c(1);b.prop('frame',5,{n:0});b.prop('frame',11,{n:1});b.on(2,()=>STORY[6].frames());b.h(4,7,8);b.card(13.4,12.6,{ghost:1});b.say(9,'glint');
 b.gap(17);b.ghost(1,8,2);b.ghost(4,9,2);b.ghost(7,10,2);b.ghost(11,9,1);b.ghost(14,8,2);b.f(9.4,13.6,1.2);b.h(4,10,2);b.h(14,9,2);b.k(7.5,16.4);
 b.g(14,7);b.prop('frame',4,{n:2});b.prop('frame',10,{n:3});b.e(8);b.lady(12);
 b.g(6,9);b.c(3);
 b.gap(10);b.hook(3.6,13.7);b.ghost(6,10,3);b.h(6.5,11,2);b.f(2.6,16,1,{dive:1});
 b.g(13,9);b.on(3,()=>STORY[6].stopHere());b.prop('frame',6,{n:4});b.h(8,9,4);
 b.gap(27);b.ghost(1,9,2);b.ghost(4,10,2);b.ghost(8,9,1);b.ghost(10,8,2);b.ghost(14,9,1);b.ghost(16,10,2);b.ghost(20,9,2);b.ghost(23,8,3);b.L.lead=[L.s,L.s+27];b.h(4,11,2);b.h(16,11,2);b.h(23,9.4,3);b.reel(16.5,16.8);b.f(12.4,13.4,1.2);
 b.g(12,7);b.c(1);b.prop('frame',5,{n:5});b.say(6.4,'ring');
 b.gap(6);b.L.ring=[b.X(1.6),b.X(4.6),L.x];
 b.g(12,7);b.h(3,7,5);b.e(8);b.gap(4);b.h(0,9,4,1);b.g(9,8);b.t(5);b.gap(5);b.m(.6,8,2);b.h(0,10.4,5,1);b.g(9,8);b.k(4.5,14.4);
 b.gap(6);b.L.ring2=[b.X(1.6),b.X(4.6),L.x];
 b.g(11,7);b.c(2);b.say(3,'stars');
 b.gap(35);b.stars([1,8],[5.2,9.8],[9.5,12],[14,13.6],[18.5,12.4],[22.8,10.4],[27,8.6],[31.2,10]);for(const x of[3,11,19,25])b.ghost(x,7,2);
 b.g(16,7);b.on(2,()=>STORY[6].gary());b.c(5);b.say(9,'s1');b.g(9,8);b.say(3,'s2');b.h(1,8,6);b.gap(3);b.g(12,7);b.say(3,'s3');b.e(9);b.gap(8);b.ghost(1,8,2);b.ghost(5,9,2);b.k(3.5,12.4);b.L.golds[2].ghost=1;b.h(1,9,2);b.h(5,10,2);b.g(12,7);b.say(4,'s4');b.h(3,7,6);
 b.gap(3);b.g(52,7);b.c(2);L.mark=b.X(26);b.on(17,()=>STORY[6].finale());
}
];
