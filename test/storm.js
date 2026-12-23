'use strict';
/* node test/storm.js        plays every scene while everything goes wrong: he is hit, dropped, paused, turned sideways,
                             closed and opened again, and he has moves and upgrades that he shouldn't have yet
   node test/storm.js 3 8    only scene 3, eight times. Scene 0 is the audition
   Anything that gets stuck, breaks, or never ends is a bug. */
const {fork}=require('child_process'),vm=require('vm'),fs=require('fs'),path=require('path');
if(!process.env.ONE){
  const[a,b]=process.argv.slice(2).map(Number),jobs=[],T0=Date.now();for(const i of a>=0?[a]:[0,1,2,3,4,5,6,7])for(let s=1;s<=(b||4);s++)jobs.push([i,s]);let left=jobs.length,wrong=0,ok=0;
  const next=()=>{const j=jobs.shift();if(!j)return;const c=fork(__filename,[],{env:{...process.env,ONE:j.join()},silent:true});let r=null;c.on('message',m=>r=m);c.on('exit',()=>{
    if(!r||r.err||r.stuck||!r.done){wrong++;console.log('  \u2717 '+(j[0]?'scene '+j[0]:'audition')+' storm '+j[1]+': '+(r?r.err||r.stuck||'never finished, at '+r.at+' after '+Math.round(r.time)+' s':'crashed')+(r?'   last: '+r.did.slice(-5).join(', '):''))}else ok++;
    if(--left)next();else{console.log((wrong?wrong+' WENT WRONG, ':'')+ok+' storms survived in '+((Date.now()-T0)/1000).toFixed(1)+' s');process.exit(wrong?1:0)}})};
  for(let k=0;k<Math.max(2,require('os').cpus().length);k++)next();return}
const errs=[];console.error=(...a)=>errs.push(a.map(e=>e?.stack||e).join(' '));
require('./page.js');vm.runInThisContext(fs.readFileSync(path.join(__dirname,'bot.js'),'utf8'),{filename:'bot.js'});
const src=fs.readFileSync(path.join(__dirname,'run.js'),'utf8');vm.runInThisContext(/js\(`(globalThis\.PLAY=[\s\S]*?\n\})`\);/.exec(src)[1]);
const[i,sd]=process.env.ONE.split(',').map(Number);let r;
try{r=vm.runInThisContext(`((i,sd)=>{
  let s=sd*7919+i*131+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,did=[];
  PLAY.begin(i);DICE.set(sd*31+i);for(const k of MOVES)if(rnd()<.5)save.can[k]=1;for(const k in GROW)save.up[k]=Math.floor(rnd()*(GROW[k].max+1));save.set.talk=Math.floor(rnd()*3);P.pet=maxPet();Run.net=nets();
  const G=PLAY.goal[i],t0=t;let next=t+2+rnd()*4,m=null,ms=0,held=0,bx=-1e9,bt=t,gone=0,signed=0;
  const things={
    hurt(){if(!lock&&!P.fell&&!P.cut){P.inv=0;hurt('wasp',P.x+(rnd()<.5?-9:9))}},
    drop(){if(!lock&&!P.fell&&!P.cut)P.y=ROWS*T+400},
    last(){if(!lock&&!P.fell&&!P.cut){P.pet=1;P.inv=0;hurt('wasp',P.x+9)}},
    pause(){UI.pause();for(let k=0;k<9;k++){t+=1/60;Dir.step(1/60)}if(mode=='pause'){[()=>UI.book('friends'),()=>UI.settings(()=>UI.pause(1)),()=>UI.book('story'),()=>UI.book('moves')][Math.floor(rnd()*4)]();UI.pause(1);UI.resume()}},
    again(){if(i<7&&!lock&&!L.fin&&!P.fell&&!P.cut){P.pet=0;Run.takes--;Run.cuts--;cut('again')}},
    close(){if(L.fin||i==7||clapper)return;UI.saveNow();const c=JSON.parse(JSON.stringify(save.cur)),keep=JSON.stringify(save);L=null;P=null;UI.reset();UI.title();acts=[];Dir.hush();save=JSON.parse(keep);UI.close();loadScene(i,c||undefined);mode='play';clapper=null;m=null},
    turn(){[innerWidth,innerHeight]=[innerHeight,innerWidth];view();camera(9)},
    tap(){for(let k=0;k<5;k++)poke(rnd()*innerWidth,rnd()*innerHeight);if(cine)hurry()},
    mash(){for(let k=0;k<50;k++)Bot.tick(Math.floor(rnd()*32)&~(rnd()<.6?1:0))},
    plant(){if(P.ground&&!lock){for(let k=0;k<18;k++)Bot.tick(4);for(let k=0;k<30&&!P.ground;k++)Bot.tick(16)}},
    push(){if(P.ground&&!lock){for(let k=0;k<14;k++)Bot.tick(6);Bot.tick(2);for(let k=0;k<14;k++)Bot.tick(6)}},
    card(){if(!lock&&!UI.giftOpen){UI.gift(MOVES[Math.floor(rnd()*6)]);for(let k=0;k<70;k++){t+=1/60;Dir.step(1/60)}UI.giftDone()}},
    dance(){const w=wearing().filter(Boolean);dance(w[Math.floor(rnd()*w.length)]);for(let k=0;k<96&&P.dance;k++)Bot.tick(0)},dance2(){this.dance()},
    wheel(){Wheel.open('x');for(let k=0;k<5;k++)Wheel.lean(rnd()*200-100,rnd()*200-100);Wheel.release();Wheel.close();for(let k=0;k<96&&P.dance;k++)Bot.tick(0)},
    shut(){if(!lock)Dir.hush()}
  };
  const names=Object.keys(things).filter(k=>i<7||!['again','close','last'].includes(k));
  while(mode=='play'&&t-t0<420){
    if(!isFinite(P.x+P.y+P.vx+P.vy))return{stuck:'he is nowhere: '+[P.x,P.y,P.vx,P.vy],did};
    if(P.pet<0||P.pet>maxPet())return{stuck:P.pet+' petals of '+maxPet(),did};
    held=lock||cine||P.fell||P.cut||UI.giftOpen?held+1/60:0;if(held>75)return{stuck:'held for '+Math.round(held)+' s at '+Math.round(P.x/T)+' '+JSON.stringify({lock,cine,fell:P.fell,cut:P.cut,puppet:!!P.puppet,acts:acts.length,dir:Dir.busy}),did};
    if(UI.giftOpen){t+=1;UI.giftDone()}
    if(L.coach=='dance'&&canDance()){Bot.tick(128);continue}
    if(i==7&&Aud.box){signed=1;Aud.sign();for(let k=0;k<1500&&mode!='title';k++)PLAY.idle();return{done:mode=='title',did,time:t-t0,at:0}}
    if(t>next&&!clapper){next=t+3+rnd()*9;const k=names[Math.floor(rnd()*names.length)];did.push(k+' at '+Math.round(P.x/T)+','+Math.round(ROWS-P.y/T));things[k]();m=null;if(mode!='play'&&mode!='win')return{stuck:'mode '+mode+' after '+k,did};continue}
    if(i<7&&L.boss?.on==1&&!lock&&!cine&&!clapper&&!P.fell&&!P.cut){bt=t;m=null;if(L.boss.st=='down'){Bot.tick(20);Bot.tick(0)}else Bot.tick(Bot.fight());continue}
    if(Bot.busy()){Bot.tick(cine&&rnd()<.03?32:0);m=null;continue}
    if(i==4&&P.ground&&P.x>84*T&&P.x<96*T&&P.y>P.h&&t-bt>6){P.x=97.5*T;P.y=(ROWS-14)*T;bt=t;continue}
    if(i==7&&L.coach=='stretch'&&!L.lit&&P.ground&&Math.abs(L.cord.x-P.x)<T*7){const d=L.cord.x-P.x;Bot.tick(Math.abs(d)>14?(d>0?2:1):8);m=null;continue}
    if(L.leap&&!St.leapt&&P.ground&&P.x>L.leap[0]-T*2.4&&P.x<L.leap[0]+T){for(let k=0;k<26;k++)Bot.tick(2|4|(k?0:16));for(let k=0;k<200&&!L.falling;k++)Bot.tick(2);m=null;bt=t;continue}
    if(!m||ms>=(P.ground?.2:.15)&&!(m.lockd>ms)){Bot.fear=t-bt>8?.6:3;m={...Bot.think(G)};ms=0;m.lockd=0;if(m.j!=null&&P.ground)m.lockd=Math.min(.6,m.j+Math.min(m.h,.4));if(m.u!=null&&m.j==null)m.lockd=m.v;if(m.climb)m.lockd=m.len}
    Bot.tick(Bot.bits(m,ms,keys.jump));ms+=1/60;if(P){const q=G(P.x/T,ROWS-P.y/T);if(q>bx+.5){bx=q;bt=t}}
  }
  return{done:mode!='play',did,time:t-t0,at:P?Math.round(P.x/T)+','+Math.round(ROWS-P.y/T):0}})`)(i?i-1:7,sd)}catch(e){r={err:e.stack.split('\n').slice(0,4).join(' '),did:[]}}
if(errs.length&&!r.err)r.err=errs[0].split('\n').slice(0,4).join(' ');
process.send(r,()=>process.exit(0));
