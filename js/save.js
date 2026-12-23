'use strict';
/* Saved progress. Everything lives in this browser's own storage and saves by itself. */
const SKEY='flower-guy-2';
const freshSave=()=>({
  v:2,open:1,                    // how many scenes are unlocked
  lv:{},                         // per scene: {done,best,gold:[0,0,0],reel,spot,bloom,takes,time,clean}
  cur:null,                      // where to carry on: {i,mark,...}
  fit:'rose',                    // the petals he is wearing
  flowers:{},friends:{},awards:{},heard:{},
  can:{},up:{},purse:0,          // moves he has been given, what has been grown in the greenhouse, and hearts to spend
  shots:{},                      // outtakes: small pictures of the player's own falls
  stats:{jumps:0,falls:0,hits:0,bops:0,hearts:0,time:0,still:0,float:0,bites:0,pokes:0,pauses:0,away:0,takes:0,blooms:0,left:0,first:Date.now(),last:0,visits:0},
  set:{music:.75,sfx:.8,vox:1,loud:0,talk:1,voice:'speak',voiceName:'',perennial:0,swap:0,shake:1,mirror:0,echo:1},
  intro:0,done:0,trueEnd:0,
  pages:{},                      // which pages of the sketchbook have been turned
  newsV:5,news:9,                        // below 4: there is something new they haven't been told about
  day:'',streak:0,note:null,     // when he last gave them their hearts for coming back, and today's note
  aud:0,sig:null                 // the audition: 1 skipped, 2 got the part. And how the contract was signed
});
let save=freshSave();
try{
  const s=JSON.parse(localStorage.getItem(SKEY)||'null');
  if(s&&s.v==2){const f=freshSave();save={...f,...s,stats:{...f.stats,...s.stats},set:{...f.set,...s.set}};
    /* the commentary used to be switched off with his voice */
    if(s.set?.voice=='none'){save.set.voice='speak';save.set.talk=0}
    if((s.newsV||0)<5){if(s.open>1||s.cur||s.done)save.news=0;save.newsV=5}
    /* somebody who played before there were moves to learn: they have earned them */
    if(!s.can){['boost','plant','sun','fluff','grip','net'].forEach((k,i)=>{if(save.lv[i]?.done)save.can[k]=Date.now()});save.purse=Object.values(save.lv).reduce((n,v)=>n+(v.best||0),0)}}
}catch{}
let saveT=0;
function persist(now){
  clearTimeout(saveT);
  const w=()=>{save.stats.last=Date.now();
    try{localStorage.setItem(SKEY,JSON.stringify(save))}
    catch{save.shots={};try{localStorage.setItem(SKEY,JSON.stringify(save))}catch{}}};
  if(now)w();else saveT=setTimeout(w,250);
}
const lvs=i=>save.lv[i]??={done:0,best:0,gold:[0,0,0],reel:0,spot:0,bloom:0,takes:0,time:0,clean:0,card:0};
const goldTotal=()=>Object.values(save.lv).reduce((n,l)=>n+l.gold.reduce((a,b)=>a+b,0),0);
const spotTotal=()=>Object.values(save.lv).reduce((n,l)=>n+(l.spot?1:0),0);
const cardTotal=()=>Object.values(save.lv).reduce((n,l)=>n+(l.card?1:0),0);
/* a postcard he walked past, and could reach now */
const cardNear=i=>!!save.lv[i]?.done&&!save.lv[i].card&&!!save.can[CARDFOR[i]];
/* everything there is to do: [name, how many so far, how many there are, how much it counts, where it lives, where the next one is] */
function allOf(){
  const n=(o,k)=>Object.keys(o).filter(x=>k[x]!=null).length,sum=(o,f)=>Object.keys(o).reduce((a,k)=>a+f(k),0),next=f=>{const i=[0,1,2,3,4,5,6].find(i=>f(save.lv[i]||{},i));return i==null?'':'Next: scene '+(i+1)};
  return[['Scenes',Object.values(save.lv).filter(v=>v.done).length,7,30,'scenes',next(v=>!v.done)],
    ['Golden hearts',goldTotal(),21,14,'scenes',next(v=>!v.gold||!v.gold.every(Boolean))],
    ['Lost postcards',cardTotal(),7,10,'post',next((v,i)=>cardNear(i))||(cardTotal()<7?'You\u2019ll need another move first':'')],
    ['Deleted scenes',reelTotal(),7,7,'reels',next(v=>!v.reel)],
    ['The Director, hiding',spotTotal(),7,7,'scenes',next(v=>!v.spot)],
    ['Moves',n(save.can,GIFTS),6,6,'moves','A friend teaches him one after each scene'],
    ['The greenhouse',sum(GROW,up),sum(GROW,k=>GROW[k].max),10,'shed',Object.keys(GROW).some(canBuy)?'You can afford something':''],
    ['Friends',n(save.friends,FRIENDS),Object.keys(FRIENDS).length,6,'friends','They turn up when they turn up'],
    ['Kinds of flower',n(save.flowers,FLOWERS),Object.keys(FLOWERS).length,4,'flowers','They open when he walks past'],
    ['Awards',n(save.awards,AWARDS)-(save.awards.every?1:0),Object.keys(AWARDS).length-1,6,'awards','Some of them are silly']];
}
/* how much of all there is, from 0 to 100 */
function complete(){let got=0,all=0;for(const[,a,b,w]of allOf()){got+=Math.min(1,a/b)*w;all+=w}return got>=all-1e-6?100:Math.min(99,Math.floor(got/all*100))}
/* a few hearts for coming back on another day. More of them for coming back often */
const today=(d=0)=>{const x=new Date(Date.now()-d*864e5);return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()};
const dailyDue=()=>save.open>1&&save.day!=today()?Math.min(40,15+5*(save.day==today(1)?save.streak||0:0)):0;
function takeDaily(){const n=dailyDue();if(!n)return 0;save.streak=save.day==today(1)?(save.streak||0)+1:1;save.day=today();save.purse+=n;persist(1);return n}
/* today's note counts from where the numbers stood when he wrote it */
function noteNow(){
  if(save.open<2)return null;const d=today();
  if(save.note?.d!=d||!NOTES[save.note.k]){const ks=Object.keys(NOTES);let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))%9973;save.note={d,k:ks[h%ks.length],from:0,done:0};save.note.from=save.stats[save.note.k]||0;persist()}
  return save.note;
}
const noteGot=()=>{const n=noteNow();return n?cl(Math.floor((save.stats[n.k]||0)-n.from+1e-6),0,NOTES[n.k][0]):0};
function noteTick(){const n=noteNow();if(!n||n.done||noteGot()<NOTES[n.k][0])return 0;n.done=1;save.purse+=NOTEPAY;persist(1);UI.toast('+'+NOTEPAY+' hearts','Today\u2019s note: done');Snd.fx.gold();React.from('note',0,{gap:.5,p:2});return 1}
const reelTotal=()=>Object.values(save.lv).reduce((n,l)=>n+(l.reel?1:0),0);
