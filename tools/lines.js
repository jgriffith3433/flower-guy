'use strict';
/* node tools/lines.js     collects everything that the Director says in the story, for tools/voice.js to speak.
   A line that says one thing on a phone and another at a desk is here twice. Pauses ( | ) split a line into parts, and every part is spoken on its own. */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..');
const VOICE={name:'The Director (Flower Guy)',seed:1967,pace:13,
 describe:'A very old, very dry talking cactus who runs a tiny puppet theatre in a garden. Male, in his seventies, with a soft West Country English accent. His voice is papery and a little croaky, but warm and full of mischief, as if he is always about to laugh and is far too polite to do it. He speaks slowly and close to the microphone, with odd little pauses, like somebody telling a bedtime story that he is making up as he goes along. Perfect audio quality.',
 sample:'You\u2019re a flower with legs. Try not to think about it. Now, it was only one drop of dew. But it was the kind that makes you small. I\u2019d tell you not to drink it. But you\u2019re in the story already, aren\u2019t you? So off you go.'};
const load=touch=>{const el=()=>new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>'':k=='contains'?()=>touch:el(),apply:()=>el(),set:()=>true});
  const save={can:{},friends:{},heard:{},stats:{},lv:{},set:{},aud:2,awards:{},petals:[]},box={console,Math,Date,JSON,window:el(),navigator:{maxTouchPoints:touch?5:0},document:{body:{classList:{contains:()=>touch}},getElementById:el},matchMedia:()=>({matches:touch}),save,setTimeout,localStorage:el(),innerWidth:390,innerHeight:844,P:null,L:null,Run:{i:0},St:{}};vm.createContext(box);
  const grab=f=>vm.runInContext(fs.readFileSync(path.join(R,'js/'+f+'.js'),'utf8'),box,{filename:f});grab('util');try{grab('script')}catch(e){console.error('script: '+e.message)}return{get:s=>vm.runInContext(s,box),save}};
const out=[],seen=new Set(),add=(id,s)=>{if(typeof s!='string')return;const parts=s.split('|').map(x=>x.trim()).filter(Boolean);parts.forEach((p,k)=>{if(seen.has(p))return;seen.add(p);out.push({id:id+(parts.length>1?'.'+(k+1):''),text:p,...(k?{before:parts[k-1]}:{}),...(parts[k+1]?{after:parts[k+1]}:{})})})};
const only=process.argv.slice(2);                                                                    // for example: small climb falling
for(const touch of[true,false]){const s=load(touch),N=s.get('LINES.length');for(const can of[false,true]){for(const k of['boost','plant','sun','fluff','net','grip'])s.save.can[k]=can?1:0;s.save.aud=can?2:0;
  for(let i=0;i<N;i++)for(const id of s.get(`[...(MAIN[${i}]||[]),...(${i}==0?TEACH:[])]`)){if(only.length&&!only.includes(id))continue;let v=null;try{v=s.get(`(v=>typeof v=='function'?v():v)(LINES[${i}]['${id}'])`)}catch{}add((i+1)+'.'+id,v)}}}
const n=out.reduce((a,l)=>a+l.text.length,0),old=(()=>{try{return JSON.parse(fs.readFileSync(path.join(R,'voice/lines.json'),'utf8'))}catch{return{}}})();
fs.mkdirSync(path.join(R,'voice'),{recursive:true});fs.writeFileSync(path.join(R,'voice/lines.json'),JSON.stringify({cap:9000,seed:7,models:['eleven_v4','eleven_v3','eleven_multilingual_v2'],voice:VOICE,lines:out},null,1)+'\n');
console.log(out.length+' lines, '+n+' letters (one credit each)');
