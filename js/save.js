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
  set:{music:.75,sfx:.8,voice:'speak',voiceName:'',perennial:0,swap:0,shake:1,mirror:0,echo:1},
  intro:0,done:0,trueEnd:0,
  pages:{},                      // which pages of the sketchbook have been turned
  aud:0,sig:null                 // the audition: 1 skipped, 2 got the part. And how the contract was signed
});
let save=freshSave();
try{
  const s=JSON.parse(localStorage.getItem(SKEY)||'null');
  if(s&&s.v==2){const f=freshSave();save={...f,...s,stats:{...f.stats,...s.stats},set:{...f.set,...s.set}};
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
const reelTotal=()=>Object.values(save.lv).reduce((n,l)=>n+(l.reel?1:0),0);
