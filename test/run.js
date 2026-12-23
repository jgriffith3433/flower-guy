'use strict';
/* node test/run.js            check everything (about a second)
   node test/run.js 3 5        only these scenes
   node test/run.js --new 3    make a new tape for scene 3 even if the old one still works
   A tape that no longer reaches the end (because a scene was changed) is made again by itself. */
const T0=Date.now(),fs=require('fs'),path=require('path'),vm=require('vm'),{fork}=require('child_process');
const FILE=path.join(__dirname,'tapes.json'),args=process.argv.slice(2),renew=args.includes('--new'),only=args.filter(a=>/^[0-7]$/.test(a)).map(a=>a-1),scenes=only.length?only.filter(i=>i>=0):[0,1,2,3,4,5,6],aud=!only.length||only.includes(-1);
require('./page.js');vm.runInThisContext(fs.readFileSync(path.join(__dirname,'bot.js'),'utf8'),{filename:'bot.js'});
const run=s=>vm.runInThisContext(s,{filename:'check'}),js=(s,...a)=>{const f=run('('+s+')');return typeof f=='function'?f(...a):f};
let tapes={};try{tapes=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
const bad=[],good=[],check=(ok,name,info='')=>{(ok?good:bad).push(name);if(!ok)console.log('  \u2717 '+name+(info?'  '+info:''));return ok};
let lapT=Date.now();const lap=n=>{if(process.env.LAPS)console.log('part',n,Date.now()-lapT,'ms');lapT=Date.now()};
const errors=[];console.error=(...a)=>errors.push(a.map(e=>e?.stack||e).join(' '));

/* ---------- performances: something to do, and how to know that it was done ---------- */
js(`globalThis.PLAY={
  goal:[(x,y)=>x+y*.1,(x,y)=>{const z=L.zones[0].a;return x>z+68&&x<z+79&&y<11.6?z+68+y*.9+x*.01:x+y*.12+(L.pit&&x>L.pit-.3&&x<L.pit+10&&y<4.6?5:0)},(x,y)=>x+y*.5,(x,y)=>{const z=L.zones[0],d=x-z.a,B=z.base;if(x>z.a&&x<z.b)return z.a+(d>97&&y<B+16?105+(B+16-y)*.4:d<74?d:d<86.4&&y<B+17.6?74+(y-B)*.9+d*.02:92+(d-86)*.9);return y>22&&x<40?20-Math.abs(x-15):x>L.hole&&x<L.hole+9&&y<23&&!St.up?L.hole+6-Math.abs(x-(L.hole+6.6)):x+y*.05},(x,y)=>x<84?x+y*.05:x<96&&y<13.5?84+Math.max(0,y-3)*1.2+x*.02:L.boss&&St.boss&&x>L.boss.door-2.5&&x<L.boss.door?x+10+y*1.5:x+16+(x>=L.boss.door?16:0)+y*.05,(x,y)=>x>80.6&&x<82&&y<12?x+y*1.3-15.4:x+y*.12,(x,y)=>L.markOn?L.x-10-Math.abs(x-L.mark/T):x+y*.05,
   (x,y)=>{const f=L.foes[0];return x<70?x+y*.2:f&&!f.dead?70-Math.abs(x-f.x/T)*.5:100+x}],
  /* stepping stones for the things that take more than one move */
  way:{'0.0':[[134.2,2.6],[137.5,8,1]],'1.2':[[263,6],[263,11],[260.7,14.4],[257.1,15.6]],'2.2':[[173.9,28.1,1],[181.9,35.1,1],[188.9,29.7,1],[196.4,37.4,1]],'3.0':[[86.5,3.6],[89.5,10,1],[94.9,14.2],[98.5,14,1]],'3.2':[[219,92],[222.1,96.4]],'4.0':[[93.6,5,1],[89.2,7.6,1],[93.6,10.2,1],[89.2,12.6,1]],'4.2':[[143.5,12.6],[149.9,19,1]],'4.3':[[143.5,12.6],[150.9,19,1]],'4.tower':[[93.6,5,1],[89.2,7.6,1],[93.6,10.2,1],[89.2,12.6,1],[97.5,14,1]]},
  begin(i,cur){UI.close();save=freshSave();save.open=7;save.intro=1;save.set.voice='off';if(i)save.friends.four=1;MOVES.forEach((k,n)=>{if(n<i&&i<7)save.can[k]=1});Dir.hush();DICE.set(7+i);t=1;acts=[];clapper=null;SIM=0;React.jumps=[];React.play=0;view();loadScene(i,cur);mode='play';jbuf=0},
  /* near a golden heart (0 to 2) or the deleted scene (3), on firm ground */
  beginFind(i,k){this.begin(i);const o=k==3?L.reel:L.golds[k];L.cues=[];let x0=null,y0=2;const c=x=>L.col[x]||[],top=x=>{for(let q=1;q<=c(x).length;q++)if(c(x)[q-1]&&![4,6].includes(c(x)[q-1])&&!c(x)[q]&&!c(x)[q+1]&&(!L.dark||q<20||q>40))return q;return 0};
    if(i==0&&k==3){x0=4;y0=2}else for(let x=Math.floor(o.x/T)-2;x>1&&x0==null;x--){const y=top(x);if(y&&y<ROWS-o.y/T+3&&c(x-1).length&&c(x-2).length){x0=x-.5;y0=y}}
    P.x=(x0+.5)*T;P.y=(ROWS-y0)*T;P.sx=P.x;P.sy=P.y;L.start=[P.x,P.y];cam.base=P.y;if(L.paper)for(const q of L.inks)if(!q.oops)STORY[5].finishInk(q);if(i==5){STORY[5].makeDuck(1);St.duck=St.safe=1}for(let n=0;n<10;n++)this.idle();return o},
  /* a postcard: from somewhere nearby, to the card, and out again */
  mail:[()=>{const r=L.rooms[0];return{can:['plant'],at:[r.x+.4,9],way:[[r.x+2,9.1,1],[r.x+2,4],[L.card.x/T,ROWS-L.card.y/T],[r.up+1,3.4],[r.up+1,9.2,1]]}},()=>({can:['grip'],at:[4.4,2],way:[[1.5,15.6]]}),()=>({can:['sun'],at:[27,2],way:[[L.card.x/T,3],[12.4,2,1]]}),()=>{const r=L.rooms[0];return{can:['plant'],at:[r.x-.6,11],way:[[r.x+2.9,6],[L.card.x/T,ROWS-L.card.y/T],[r.up+1,5.4],[r.up+1,11.2,1]]}},()=>({can:['fluff','boost'],at:[L.card.x/T+33.6,14],way:[[L.card.x/T,ROWS-L.card.y/T]]}),()=>({can:['net'],at:[L.card.x/T-3,12],way:[[L.card.x/T,ROWS-L.card.y/T]]}),()=>({can:['boost'],at:[L.card.x/T-5,7],way:[[L.card.x/T,ROWS-L.card.y/T]]})],
  beginMail(i){this.begin(i);L.cues=[];const m=this.mail[i]();save.can={};for(const k of m.can)save.can[k]=1;Run.net=nets();this.w=m.way;P.x=m.at[0]*T;P.y=(ROWS-m.at[1])*T;P.sx=P.x;P.sy=P.y;L.start=[P.x,P.y];cam.base=P.y;for(let n=0;n<10;n++)this.idle()},
  idle(){step(1/60);Dir.step(1/60)}
}`);
const parts=[];                                                 // {id, start(), done(), record()}
for(const i of scenes){
  const part=(id,start,done,opt)=>parts.push({id,i,start,done,opt});
  if(i==4){
    part('5 to the tower',()=>js('i=>PLAY.begin(i)',4),()=>js('Run.mark>=1'),"{goal:PLAY.goal[4],until:()=>Run.mark>=1}");
    part('5 the tower',()=>js('i=>{PLAY.begin(i,{i,mark:1,st:{out:1,temp:1}})}',4),()=>js('Run.mark>=2'),"{way:PLAY.way['4.tower'],until:()=>Run.mark>=2}");
    part('5 to the end',()=>js('i=>{PLAY.begin(i,{i,mark:2,st:{out:1,temp:1}})}',4),()=>js("mode=='win'"),"{goal:PLAY.goal[4]}");
  }else part((i+1)+' start to finish',()=>js('i=>PLAY.begin(i)',i),()=>js("mode=='win'||mode=='credits'"),`{goal:PLAY.goal[${i}]}`);
  {const last="L.card.got&&P.ground&&(()=>{const w=PLAY.w[PLAY.w.length-1];return !w[2]||P.y<=(ROWS-w[1]+.4)*T&&(i!=2||P.x>w[0]*T)})()".replace('i!=2',i!=2);part((i+1)+' postcard',()=>js('i=>PLAY.beginMail(i)',i),()=>js("!!("+last+")"),"{way:PLAY.w,until:()=>"+last+",sec:60}")}
  for(let k=0;k<4;k++)part((i+1)+(k==3?' deleted scene':' golden heart '+(k+1)),()=>js('(i,k)=>{globalThis.AIM=PLAY.beginFind(i,k)}',i,k),()=>js('!!AIM.got'),`{way:[...(PLAY.way['${i}.${k}']||[]),[AIM.x/T,ROWS-AIM.y/T]],until:()=>AIM.got,sec:50}`);
}
if(aud){const part=(id,start,done,opt)=>parts.push({id,i:-1,start,done,opt});
  part('audition, first half',()=>js('()=>PLAY.begin(7)'),()=>js('!!L?.lit'),'{way:[[14.8,5,1],[24.9,7,1],[31,5,1],[44.4,5,1],[48.5,9.05]],until:()=>L.lit}');
  part('audition, second half',()=>js('()=>{PLAY.begin(7);acts=[];cine=lock=0;L.lit=L.lights=L.rise=1;STORY[7].open(0);P.x=55.6*T;act(()=>STORY[7].second())}'),()=>js('!!Aud.box'),'{goal:PLAY.goal[7],until:()=>Aud.box}')}
const attempt=p=>{const tape=tapes[p.id];if(!tape)return false;p.start();js('(a,u)=>Bot.replay(a,u)',js('s=>Bot.unpack(s)',tape),/tower|audition/.test(p.id)?()=>p.done():/heart|deleted|postcard/.test(p.id)?()=>p.done():null);return p.done()};
const record=p=>{for(let n=0;n<4;n++){p.start();if(n)js('n=>{for(let k=0;k<n*17;k++)PLAY.idle()}',n);const lead=n?Array(n*17).fill(0):[];const tape=js('o=>Bot.play(o)',js(p.opt));if(p.done()){tapes[p.id]=js('a=>Bot.pack(a)',[...lead,...tape]);p.start();return attempt(p)}}return false};
if(process.env.PART){const p=parts.find(p=>p.id==process.env.PART),ok=record(p);process.send({id:p.id,ok,tape:tapes[p.id],errors:[...new Set(errors)].slice(0,3),where:js('P?[+(P.x/T).toFixed(1),+(ROWS-P.y/T).toFixed(1)]:null')},()=>process.exit(0));return}

/* ---------- 1. play everything back ----------
   And while it plays: nobody may be left in a pose once he can walk again, and every speech bubble stays up long enough to be read */
js(`()=>{const T0=Bot.tick;globalThis.WATCH={stuck:{},short:{},seen:0};let free=0,up=new Map();Bot.tick=function(b){const r=T0.call(this,b);if(SIM||!P||!L)return r;
  free=mode=='play'&&!cine&&!lock&&!clapper&&!P.fell&&!P.cut?free+1/60:0;if(free>.6){const o=[P.force&&!P.force.drop&&!P.force.shut&&'pose',P.puppet&&'puppet',L.encore&&'encore',L.tilt&&'tilt',L.plane&&'plane'].filter(Boolean);if(o.length)WATCH.stuck[(Run.i+1)+': '+o]=1}
  for(const n of[...L.npcs,...L.props,L.boss||{}]){const u=up.get(n);if(u&&u.s!=n.say){const d=t-u.t;WATCH.seen++;if(!u.tap&&d>0&&d<1.5+u.s.length*.05)WATCH.short[(Run.i+1)+': "'+u.s+'" '+d.toFixed(1)+' s']=1;up.delete(n)}if(n.say&&!up.has(n))up.set(n,{s:n.say,t,tap:0});if(b&32&&up.has(n))up.get(n).tap=1}return r}}`);
const again=[];
for(const p of parts){let ok=false;try{ok=!renew&&attempt(p)}catch(e){errors.push(p.id+': '+e.stack)}ok?good.push(p.id):again.push(p)}

lap(1);
/* ---------- 2. saves: come back at every mark ---------- */
for(const i of scenes){const n=js('i=>{PLAY.begin(i);return L.flags.length}',i);
  for(let m=1;m<=n;m++){const r=js(`(i,m)=>{PLAY.begin(i);const w=L.x,n=L.hearts.length;PLAY.begin(i,{i,w,n,mark:m,st:i==3?{maybe:1,up:m==L_FLAGS?1:0}:i==4?{out:1,temp:1,spuds:m>2?1:0}:i==5?{cold:1,duck:1}:{},hearts:9,gold:[0,1,0],h:'101',d:'01',q:[],takes:3});for(let k=0;k<90;k++)PLAY.idle();const f=L.flags[m-1];saveMark(1);const c=JSON.parse(JSON.stringify(save.cur));return{near:Math.abs(P.x-f.x)<30||i==6&&m==L.flags.length,alive:!P.fell&&!P.cut&&mode=='play'&&!!P.ground,kept:c.hearts>=9&&c.gold[1]==1&&L.hearts[0].got&&!L.hearts[1].got||L.hearts[1].got,takes:c.takes}}`.replace(/L_FLAGS/g,n),i,m);check(r.near&&r.alive&&r.kept&&r.takes==3,'scene '+(i+1)+' carries on from mark '+m,JSON.stringify(r))}}

/* a place saved by an older version of the game, when the scene was laid out differently */
for(const i of scenes)try{const r=js(`i=>{PLAY.begin(i,{i,mark:1,st:i==3?{maybe:1}:i==4?{out:1,temp:1}:{},hearts:9,h:'1'.repeat(400),d:'1'.repeat(400),q:[[3000,7],[-4,2],[12,30]],takes:2});for(let k=0;k<60;k++)PLAY.idle();return L.hearts.filter(h=>h.got).length<9&&Run.hearts>=9&&!!P.ground}`,i);check(r,'scene '+(i+1)+' carries on from an old save')}catch(e){check(0,'scene '+(i+1)+' opens an old save',e.message)}

lap(2);
{const w=js('WATCH'),a=Object.keys(w.stuck),b=Object.keys(w.short);check(!a.length,'he is never left in a pose',a.join(' | '));check(!b.length,'every speech bubble can be read ('+w.seen+' seen)',b.slice(0,5).join(' | '))}
/* a conversation, with nobody touching anything, with one tap for every line, with two quick ones, and with a thumb that won't stop */
{const talk=(how)=>js(`how=>{PLAY.begin(1);L.cues=[];acts=[];Dir.hush();const n=npc('frank'),ls=['Yes.','Would you give her this letter, please?','And tell her that I waited.'],out=[];t=50;filmT=-9;act(function*(){film(1);yield*speak(n,ls);film(0);out.done=t});let was=null,at=t,done=0,k=0;
   while(out.done==null&&k++<4000){PLAY.idle();if(n.say!=was){if(was)out.push(+(t-at).toFixed(2));was=n.say;at=t;done=0}
    if(n.say){const s=n.say,up=t-at;if(how==1&&!done&&up>TYPED(s)+.7&&t-filmT>1.1){done=1;press('jump',1);press('jump',0)}if(how==2&&!done&&up>.3){done=1;for(let j=0;j<2;j++){press('jump',1);press('jump',0)}}if(how==3&&k%6==0){press('jump',1);press('jump',0)}}}return[...out]}`,how),
  need=[4,39,27].map(n=>1.8+n*.075-.15),r=[0,1,2,3].map(talk);
 check(r[0].length==3&&r[0].every((d,i)=>d>=need[i]),'bubbles wait until they have been read',JSON.stringify(r[0]));check(r[1].length==3&&r[1].every((d,i)=>d<need[i]),'a tap turns to the next line',JSON.stringify(r[1]));
 check(r[2].length==3&&r[2].every((d,i)=>d>=need[i]),'a double tap only writes the line out, and skips nothing',JSON.stringify(r[2]));check(r[3].length==3&&r[3].every(d=>d>.5),'even a thumb that will not stop sees every line',JSON.stringify(r[3]))}
/* the audition ends with a signature, and then with the title */
if(aud&&tapes['audition, second half']){try{attempt(parts.find(p=>p.id=='audition, second half'));const r=js('()=>{Aud.sign();for(let k=0;k<1500&&mode!="title";k++)PLAY.idle();return{mode,aud:save.aud,sig:!!save.sig,can:Object.keys(save.can).length,cur:save.cur}}');check(r.mode=='title'&&r.aud==2&&r.sig&&!r.cur,'the audition ends with the part',JSON.stringify(r))}catch(e){check(0,'the end of the audition',e.stack.split('\n').slice(0,3).join(' '))}}
/* every scene ends with a new move, and every move has a film that shows it */
for(const i of scenes)if(i<6&&tapes[(i==4?'5 to the end':(i+1)+' start to finish')]){const id=i==4?'5 to the end':(i+1)+' start to finish',p=parts.find(p=>p.id==id);let ok=0;try{ok=attempt(p)}catch{}check(ok&&js('i=>!!save.can[MOVES[i]]',i),'scene '+(i+1)+' gives him a new move')}
try{js('()=>{const c=document.createElement("canvas");for(const k in DEMO)for(let s=0;s<6;s+=.13)drawDemo(c,k,s);for(const k of MOVES)badgeOf(c.getContext("2d"),k,0,0)}');good.push('films')}catch(e){check(0,'the films of his moves',e.stack.split('\n').slice(0,3).join(' '))}
/* ---------- 3. knocks, falls and retakes leave him in one piece ---------- */
for(const i of scenes)for(const how of['hurt','fall','lastfall','cut','again']){
  const r=js(`(i,how)=>{PLAY.begin(i,{i,mark:1,st:i==1?{letter:1}:i==3?{maybe:1}:i==4?{out:1,temp:1}:i==5?{cold:1}:{}});for(let k=0;k<20;k++)PLAY.idle();if(how=='hurt')hurt('wasp',P.x+9);if(how=='fall')P.y=ROWS*T+400;if(how=='lastfall'){P.pet=1;P.y=ROWS*T+400}if(how=='cut'){P.pet=1;hurt('wasp',P.x)}if(how=='again'){P.pet=0;Run.takes--;Run.cuts--;cut('again')}for(let k=0;k<200;k++)PLAY.idle();return{ghost:P.fell||P.cut||0,pet:P.pet,max:maxPet(),ground:P.ground,lock}}`,i,how);
  check(!r.ghost&&r.ground&&!r.lock&&r.pet==r.max-(how=='hurt'||how=='fall'?1:0),'scene '+(i+1)+' recovers from '+how,JSON.stringify(r))}

/* three falls into the same hole, and somebody draws a bridge */
{const out=[];for(const i of scenes){const r=js(`i=>{PLAY.begin(i);L.cues=[];let ok=0,all=0;for(let x=6;x<L.x-6;x++){const c=L.col[x]||[],d=L.col[x+1]||[],h=c.length;if(!h||d.length||c[h-1]!=1||h>ROWS+20||L.leap&&(x+3)*T>L.leap[0]||[L.ring,L.ring2].some(r=>r&&r[0]/T>x&&r[0]/T<x+5))continue;all++;PLAY.begin(i);L.cues=[];L.foes=[];const holes=L.col.filter(c=>!c||!c.length).length;for(let n=0;n<3;n++){Run.net=0;P.pet=9;P.x=(x-.5)*T;P.y=(ROWS-h)*T;P.sx=P.x;P.sy=P.y;P.vy=0;P.ground=1;P.inv=9;P.x=(x+2.5)*T;P.y=ROWS*T+400;for(let k=0;k<70;k++)PLAY.idle()}for(let k=0;k<200;k++)PLAY.idle();const y=h-1;let w=0;for(let q=x+1;q<L.x&&(L.col[q]||[])[y]==4;q++)w++;if(w||Run.spare)ok++}return{ok,all}}`,i);out.push(r);check(r.ok==r.all,'scene '+(i+1)+' helps somebody who keeps falling',JSON.stringify(r))}}

lap(3);
/* ---------- 4. thumbs, keys and the mirror ---------- */
{const st=()=>js('({x:P.x/T,vx:P.vx,n:P.n,g:P.ground,k:{...keys},axis})'),go=n=>js('n=>{for(let k=0;k<n;k++)PLAY.idle()}',n),ev=(k,id,x,y)=>fire(k,{pointerId:id,clientX:x,clientY:y,pointerType:'touch',buttons:1});
 run('PLAY.begin(0);document.body.classList.add("touch");letGo();spots=null');go(30);const x0=st().x;
 ev('pointerdown',1,150,280);ev('pointermove',1,190,280);go(30);check(st().x>x0+1.5,'stick walks');ev('pointermove',1,170,280);go(25);const h=st().vx;check(h>60&&h<270,'half a lean is half speed',h);ev('pointermove',1,124,280);go(20);check(st().vx<-60,'turns round without lifting');ev('pointermove',1,185,280);
 const miss=[];for(let x=440;x<844;x+=36)for(let y=70;y<390;y+=32){ev('pointerdown',2,x,y);const k=st().k;if(!k.jump&&!k.up)miss.push([x,y]);ev('pointerup',2,x,y)}check(!miss.length,'no dead spots on the jump side',JSON.stringify(miss.slice(0,4)));
 go(80);run('P.x=6*T;P.y=(ROWS-2)*T;P.vy=0');go(8);ev('pointerdown',2,774,322);go(12);const a=st();check(!a.g&&a.vx>150,'runs and jumps at the same time');ev('pointermove',2,774,262);go(8);check(st().k.up==1,'sliding up from Jump stretches');ev('pointerup',2,774,262);ev('pointerup',1,185,280);go(60);
 ev('pointerdown',1,150,290);ev('pointermove',1,150,246);go(20);check(st().n>60,'pushing the stick up stretches');ev('pointerup',1,150,246);const z=st();check(!Object.values(z.k).some(Boolean)&&!z.axis,'letting go lets go');
 /* the moves his friends give him, done with thumbs */
 run('letGo();save.can={boost:1,plant:1};Four.wake(P.x-40,P.y-90);Four.b.rest=0;P.x=14*T;P.y=(ROWS-2)*T;P.vy=0;P.ground=1');go(20);ev('pointerdown',2,774,322);go(9);ev('pointerup',2,774,322);go(9);ev('pointerdown',2,770,318);go(2);check(js('P.boosted')==1&&js('P.vy')<-500,'a second tap in the air is a push from Four',js('[P.boosted,P.vy,!!Four.b,P.air]'));ev('pointerup',2,770,318);go(12);
 ev('pointerdown',1,150,280);ev('pointermove',1,152,318);go(3);check(js('P.plant')>0,'pulling the stick straight down plants him',js('[P.plant,keys.down,P.ground]'));go(40);check(js('P.ground')&&!js('P.plant'),'and he lands');ev('pointerup',1,152,318);
 run('letGo();P.vy=0');go(10);ev('pointerdown',2,774,300);go(8);ev('pointermove',2,776,352);go(3);check(js('P.plant')>0,'so does sliding down from Jump',js('[P.plant,keys.down,P.ground,P.vy]'));ev('pointerup',2,776,352);go(60);
 ev('pointerdown',1,150,280);ev('pointermove',1,188,300);go(6);check(!js('keys.down'),'leaning forwards and a bit down is still only walking');ev('pointerup',1,188,300);go(4);run('letGo();save.can={}');
 fire('keydown',{key:'ArrowRight'});go(20);check(st().vx>200,'arrow keys walk',JSON.stringify([st(),js('[mode,UI.shown,lock,cine]')]));fire('keyup',{key:'ArrowRight'});
 run('save.done=1;save.set.mirror=1');fire('keydown',{key:'ArrowLeft'});go(20);check(st().vx>150,'in the mirror cut, left is forwards');fire('keyup',{key:'ArrowLeft'});run('save.done=0;save.set.mirror=0;document.body.classList.remove("touch")')}

lap(4);
/* ---------- 5. every picture and every page can be drawn ---------- */

for(const i of scenes)try{js(`i=>{for(const j of sceneJobs(i))j();PLAY.begin(i);for(let k=0;k<9;k++){P.x=L.w*(k+.5)/9;P.y=groundUnder(P.x,-30*T)??0;cam.base=P.y;camera(9);camera(9);step(1/60);clapper=null;draw()}for(const s of[[390,844],[1280,720]]){[innerWidth,innerHeight]=s;draw()}innerWidth=844;innerHeight=390;dropScene(i)}`,i);good.push('draws')}catch(e){check(0,'scene '+(i+1)+' can be drawn',e.stack.split('\n').slice(0,3).join(' '))}
if(aud)try{js(`()=>{for(const j of sceneJobs(7))j();for(const touch of[0,1]){document.body.classList.toggle('touch',!!touch);PLAY.begin(7);for(let k=0;k<9;k++){L.lights=L.rise=k/8;L.coach=Object.keys(COACH)[k%5];P.x=L.w*(k+.5)/9;P.y=groundUnder(P.x,-30*T)??0;cam.base=P.y;camera(9);step(1/60);clapper=null;draw();UI.hud()}}document.body.classList.remove('touch');PLAY.begin(7);Aud.contract();Aud.clear();dropScene(7)}`);good.push('draws the audition')}catch(e){check(0,'the audition can be drawn',e.stack.split('\n').slice(0,3).join(' '))}
try{js(`()=>{for(const how of[0,1])for(let i=0;i<PAGES.length;i++){save=freshSave();save.done=1;save.trueEnd=1;save.set.voice='off';for(let k=0;k<7;k++)lvs(k).done=1;let went=0;acts=[];clapper=null;Book.play(i,()=>{went=1});for(let k=0;k<9000&&!went;k++){t+=1/30;stepActs(1/30);Dir.step(1/30);if(k%7==0)draw();if(how&&k%9==0)Book.tap()}if(!went)throw new Error('page '+i+' never ends');if(!save.pages[i])throw new Error('page '+i+' not remembered')}acts=[]}`);good.push('the sketchbook')}catch(e){check(0,'every page of the sketchbook',e.stack.split('\n').slice(0,3).join(' '))}
for(const page of['UI.title()','save.open=3;UI.title();document.getElementById("pop").all().find(e=>e.names.has("sub")).onclick();const L_=document.getElementById("pop").all().filter(e=>e.names.has("left"));if(L_.length!=allOf().length)throw new Error("what is left: "+L_.length);for(const e of L_){UI.title();e.onclick()}','save.open=3;for(const k in NOTES){save.note={d:today(),k,from:save.stats[k]||0,done:0};const n=save.purse;if(noteTick())throw new Error(k+" is done before it starts");save.stats[k]=(save.stats[k]||0)+NOTES[k][0];if(!noteTick()||save.purse!=n+NOTEPAY||noteTick())throw new Error("the note about "+k);UI.title()}','save.open=4;save.news=1;for(let i=0;i<3;i++)lvs(i).done=1;UI.title();const q=()=>document.getElementById("pop").all();q().find(e=>e.names.has("new")).onclick();const rows=q().filter(e=>e.names.has("nw"));if(rows.length!=8)throw new Error("what is new: "+rows.length);for(const[n,i]of[[2,0],[3,1],[4,3],[5,5],[6,6],[7,4]]){rows[n].onclick();for(let k=0;k<900&&mode!="play";k++){t+=1/60;stepCard(1/60)}if(mode!="play"||L.i!=i)throw new Error("cannot go and see number "+n);for(let k=0;k<60;k++){step(1/60);draw()}}acts=[];clapper=null;save.cur=null;L=null;save.news=1;UI.title();q().find(e=>e.names.has("new")).onclick();q().filter(e=>e.names.has("nw"))[0].onclick();if(mode!="prologue")throw new Error("no beginning");for(let k=0;k<6000&&mode=="prologue";k++){t+=1/30;if(k%25==0)tapSeed();stepActs(1/30);if(clapper)stepClapper(1/30);Dir.step(1/30);if(k%9==0)draw()}if(mode!="title")throw new Error("the beginning never ends: "+mode+seed.x);acts=[];Dir.hush();save.news=9;UI.title()',"UI.book('story')","UI.book('post')","for(let i=0;i<7;i++){lvs(i).card=1;UI.postcard(i);UI.gone()}UI.book('post');UI.book('friends')",'UI.scenes()','save.day="";save.open=3;UI.title();const b=document.getElementById("pop").all().find(e=>e.names.has("daily")),n=save.purse;b.onclick();if(save.purse!=n+15||dailyDue())throw new Error("no hearts for coming back")','if(complete()>99)throw 1;for(let i=0;i<7;i++)Object.assign(lvs(i),{done:1,gold:[1,1,1],reel:1,spot:1,card:1});for(const k in GIFTS)save.can[k]=1;for(const k in GROW)save.up[k]=GROW[k].max;for(const k in FRIENDS)save.friends[k]=1;for(const k in FLOWERS)save.flowers[k]=1;for(const k in AWARDS)if(k!="every")save.awards[k]=1;if(complete()!=100)throw new Error("everything is only "+complete());UI.title();if(!save.awards.every)throw new Error("no prize for everything")',"UI.book('flowers')","UI.book('friends')","UI.book('scenes')","UI.book('awards')","UI.book('wear')",'UI.settings(UI.title)','PLAY.begin(1);UI.hud();UI.pause();UI.resume()','PLAY.begin(1);UI.results()','save.purse=99;save.can={boost:1};UI.shed(null);draw();document.getElementById("pop").all().find(e=>e.names.has("yes")).onclick({currentTarget:document.createElement("i")});if(!Object.values(save.up).some(Boolean))throw new Error("nothing grew");draw()','save.shots={0:[{k:"hit",by:"wasp",n:1,u:""}]};UI.credits()'])try{js('()=>{'+page+'}');good.push(page)}catch(e){check(0,page,e.stack.split('\n').slice(0,3).join(' '))}

/* the best take is kept, and plays back beside him next time */
if(scenes.includes(0)&&tapes['1 start to finish']){js('i=>PLAY.begin(i)',0);js('a=>Bot.replay(a)',js('s=>Bot.unpack(s)',tapes['1 start to finish']));js('i=>PLAY.begin(i)',0);const r=js('()=>{const n=Echo.old?.p.length||0;for(let k=0;k<400;k++)PLAY.idle();for(const j of sceneJobs(0))j();draw();const a=Echo.old?.at;return{n,ahead:a?a.x>P.x+T*5:0}}');check(r.n>100&&r.ahead,'the last take plays back',JSON.stringify(r));js('()=>localStorage.removeItem(Echo.key(0))')}

/* the page itself wears some of these names, so a style must never belong to one of them on its own */
{const css=fs.readFileSync(path.join(__dirname,'../css/game.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,''),worn=[...new Set(['game','ui','audition','sketchbook','main','greenhouse'].flatMap(f=>{try{return[...fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8').matchAll(/document\.body\.classList\.(?:toggle|add)\(([^)]*)/g)].flatMap(m=>[...m[1].matchAll(/'([a-z]+)'/g)].map(x=>x[1]))}catch{return[]}}))],clash=worn.filter(n=>new RegExp('(^|[,}])\\s*\\.'+n+'\\s*[{,]').test(css));check(worn.length>8&&!clash.length,'no style is meant for the whole page by accident',clash.join())}

lap(5);
/* ---------- 6. nothing is missing from the script ---------- */
for(const i of scenes){const r=js(`i=>{PLAY.begin(i);return{card:!!L.card,cues:L.cues.filter(c=>c.id&&!LINES[i][c.id]&&!TALE[i][c.id]).map(c=>c.id),npc:L.npcs.filter(n=>!FRIENDS[n.k]&&n.k!='gary').map(n=>n.k),golds:L.golds.length,reel:!!L.reel,goal:L.goal||i==6}}`,i);check(!r.cues.length&&!r.npc.length&&r.golds==3&&r.reel&&r.goal&&r.card,'scene '+(i+1)+' is complete',JSON.stringify(r))}

const finish=()=>{for(const e of[...new Set(errors)].slice(0,6))check(0,'error: '+e.split('\n').slice(0,3).join(' '));console.log((bad.length?bad.length+' PROBLEMS, ':'')+good.length+' checks passed in '+(Date.now()-T0)+' ms');process.exit(bad.length?1:0)};
if(!again.length)finish();
else{/* work out new performances, two at a time */
  console.log('new tape needed: '+again.map(p=>p.id).join(', '));let left=again.length;const queue=[...again];
  const next=()=>{const p=queue.shift();if(!p)return;let said=0;const c=fork(__filename,[String(p.i+1)],{env:{...process.env,PART:p.id},silent:true});c.on('message',m=>{said=1;errors.push(...m.errors);if(m.ok)tapes[m.id]=m.tape;check(m.ok,p.id,m.ok?'':'stopped at '+m.where)});let out='';c.stderr.on('data',d=>out+=d);c.on('exit',()=>{if(!said)check(0,p.id,out.split('\n').slice(0,6).join(' '));if(--left)next();else{const o={};for(const k of Object.keys(tapes).sort())o[k]=tapes[k];fs.writeFileSync(FILE,JSON.stringify(o,null,1)+'\n');finish()}})};
  for(let k=0;k<Math.max(2,require('os').cpus().length);k++)next()}
