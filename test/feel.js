'use strict';
/* node test/feel.js        plays every scene like a clumsy person (slow reactions, mistimed jumps, pauses to look around)
   node test/feel.js 3      only scene 3
   Shows how many petals each scene costs, and where. A spot that keeps coming up is probably unfair. */
const {fork}=require('child_process'),vm=require('vm'),fs=require('fs'),path=require('path');
if(!process.env.ONE){
  const only=process.argv.slice(2).map(Number).filter(n=>n>0&&n<8),jobs=[];for(const i of only.length?only:[1,2,3,4,5,6,7])for(let s=1;s<=3;s++)jobs.push([i,s]);
  const out={},T0=Date.now();let left=jobs.length;
  const next=()=>{const j=jobs.shift();if(!j)return;const c=fork(__filename,[],{env:{...process.env,ONE:j.join()},silent:true});c.on('message',m=>(out[j[0]]??=[]).push(m));c.on('exit',()=>{if(--left)next();else{
    for(const i of Object.keys(out)){const r=out[i],w={};for(const x of r)for(const[k,at]of x.ev){const n=k+' near '+Math.round(at/3)*3;w[n]=(w[n]||0)+1}const mean=f=>(r.reduce((a,x)=>a+f(x),0)/r.length).toFixed(1);
      console.log('scene '+i+'  petals lost '+mean(x=>x.ev.length)+'  retakes '+mean(x=>x.cuts)+'  seconds '+mean(x=>x.time)+(r.every(x=>x.done)?'':'  (not always finished: '+r.filter(x=>!x.done).map(x=>x.at)+')')+'  '+Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4).filter(e=>e[1]>1).map(e=>e[0]+' x'+e[1]).join(', '))}
    console.log('took '+((Date.now()-T0)/1000).toFixed(1)+' s')}})};
  for(let k=0;k<Math.max(2,require('os').cpus().length);k++)next();return}
require('./page.js');vm.runInThisContext(fs.readFileSync(path.join(__dirname,'bot.js'),'utf8'),{filename:'bot.js'});
const src=fs.readFileSync(path.join(__dirname,'run.js'),'utf8');vm.runInThisContext(/js\(`(globalThis\.PLAY=[\s\S]*?\n\})`\);/.exec(src)[1]);
const[i,sd]=process.env.ONE.split(',').map(Number);
const r=vm.runInThisContext(`((i,sd)=>{
  PLAY.begin(i);DICE.set(sd*7919+i);const G=PLAY.goal[i],ev=[],h=hurt,f=fell,rnd=Math.random;Bot.MOVES=Bot.MOVES.filter((m,k)=>k%2==0||m.len||m.h>2);
  hurt=(by,x)=>{const a=Run.hits;h(by,x);if(!SIM&&Run.hits>a)ev.push([by,P.x/T])};fell=()=>{const a=save.stats.falls;f();if(!SIM&&save.stats.falls>a)ev.push(['fall',P.x/T])};
  let m=null,ms=0,wait=0,bx=-1e9,bt=t,stones=null,n=0;const t0=t;
  while(mode=='play'&&t-t0<240){
    if(L.boss?.on==1&&!lock&&!cine&&!clapper&&!P.fell&&!P.cut){bt=t;m=null;if(L.boss.st=='down'){Bot.tick(20);Bot.tick(0)}else Bot.tick(rnd()<.8?Bot.fight():0);continue}
    if(Bot.busy()){Bot.tick(cine&&rnd()<.05?32:0);m=null;continue}
    if(L.leap&&!St.leapt&&P.ground&&P.x>L.leap[0]-T*2.4){for(let k=0;k<26;k++)Bot.tick(2|4|(k?0:16));for(let k=0;k<200&&!L.falling;k++)Bot.tick(2);m=null;continue}
    if(wait>0){wait-=1/60;Bot.tick(0);continue}
    /* people read the hint about bells: walk under it, look up, lean the way they want to go */
    const b=P.ground&&!P.hook&&L.hooks.find(q=>q.y<P.y-150&&q.y>P.y-250&&Math.abs(q.x-P.x)<170&&!(q.tried>t));
    if(b&&rnd()<.5){b.tried=t+6;for(let k=0;k<90&&Math.abs(b.x-P.x)>16;k++)Bot.tick(b.x>P.x?2:1);for(let k=0;k<40&&!P.hook;k++)Bot.tick(8);for(let k=0;k<40&&P.hook;k++)Bot.tick(10);for(let k=0;k<50&&!P.ground;k++)Bot.tick(6);m=null;continue}
    if(i==4&&!Run.tower&&P.ground&&P.x>84*T&&P.x<96*T&&P.y>P.h){Run.tower=1;const x=P.x;P.x=97.5*T;P.y=(ROWS-14)*T;continue}
    if(!m||ms>=(P.ground?.34:.3)&&!(m.lockd>ms)){if(P.ground&&rnd()<.1){wait=.3+rnd()*1.2;m=null;continue}
      Bot.fear=t-bt>8?.6:3;m={...Bot.think(G)};ms=-rnd()*.1;m.lockd=0;if(m.j!=null){m.j=Math.max(0,m.j+(rnd()-.5)*.16);m.h=Math.max(.08,m.h*(.75+rnd()*.5));if(P.ground)m.lockd=m.j>.4?m.j+.25:Math.min(.6,m.j+Math.min(m.h,.4))}if(m.u!=null&&m.j==null)m.lockd=m.v}
    Bot.tick(Bot.bits(m,Math.max(0,ms),keys.jump));ms+=1/60;if(P){const q=G(P.x/T,ROWS-P.y/T);if(q>bx+.5){bx=q;bt=t}}}
  return{ev,cuts:Run?Run.cuts:0,time:t-t0,done:mode!='play',at:P?Math.round(P.x/T):0}})`)(i-1,sd);
process.send(r,()=>process.exit(0));
