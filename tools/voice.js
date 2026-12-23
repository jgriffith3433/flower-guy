'use strict';
/* Flower Guy: records the Director's voice with ElevenLabs.

     node tools/voice.js            record every line in lines.json that isn't recorded yet, then stop
     node tools/voice.js --watch    the same, but stay open and record new lines as they turn up

   It needs no packages. Your API key is read from the ELEVENLABS_API_KEY environment variable, or from a file called
   ELEVENLABS_API_KEY.txt in this folder or one of the three above it. The key is only ever sent to api.elevenlabs.io.
   It is never printed and never written anywhere. Don't put it in this repository.

   lines.json   {"cap":20000,"model":["..."],"lines":[{"id":"1.start","text":"...","voice":"George"}]}
   voice/       one mp3 for each line, and index.json, which says what is in them and when each word starts
   status.json  how it's going. No secrets in there. */
const fs=require('fs'),path=require('path'),https=require('https'),http=require('http'),crypto=require('crypto');
const DIR=process.env.VOICE_DIR||(fs.existsSync(path.join(__dirname,'lines.json'))?__dirname:process.cwd()),OUT=path.join(DIR,'voice'),at=f=>path.join(DIR,f);
/* a pretend ElevenLabs, for tests. Only on this computer, so that the key can't be sent to anybody else */
const FAKE=/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.VOICE_FAKE||'')?process.env.VOICE_FAKE:null,BASE=FAKE||'https://api.elevenlabs.io';
const KNOWN={George:'JBFqnCBsd6RMkjVDRZzb',Brian:'nPczCjzI2devNBz1zQrb',Daniel:'onwK4e9ZLuTAKqWW03F9',Lily:'pFZP5JQG7iQjIQuC4Bku',Callum:'N2lVS1w4EtoT3dr4eOWO',Bill:'pqHfZKP75CvOlQylNhV4'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),read=(f,or)=>{try{return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}catch{return or}},write=(f,o)=>{const x=f+'.tmp';fs.writeFileSync(x,JSON.stringify(o,null,1));fs.renameSync(x,f)};
function findKey(){
  let s=process.env.ELEVENLABS_API_KEY;for(let d=DIR,k=0;!s&&k<4;k++,d=path.dirname(d))for(const n of['ELEVENLABS_API_KEY.txt','ELEVENLABS_API_KEY'])try{s=fs.readFileSync(path.join(d,n),'utf8');break}catch{}
  if(!s)return null;s=s.replace(/^\uFEFF/,'').replace(/\0/g,'');return(s.match(/sk_[A-Za-z0-9]{16,}/)||s.match(/\b[a-f0-9]{32}\b/)||s.match(/[A-Za-z0-9_-]{20,}(?=\W*$)/)||[null])[0];
}
function call(method,url,key,body){
  return new Promise((ok,no)=>{const u=new URL(BASE+url),data=body?Buffer.from(JSON.stringify(body)):null,r=(FAKE?http:https).request(u,{method,timeout:120000,headers:{'xi-api-key':key,accept:'application/json',...(data?{'content-type':'application/json','content-length':data.length}:{})}},s=>{const c=[];s.on('data',d=>c.push(d));s.on('end',()=>{let j=null;try{j=JSON.parse(Buffer.concat(c).toString('utf8'))}catch{}ok({code:s.statusCode,j,wait:+s.headers['retry-after']||0})})});
    r.on('error',no);r.on('timeout',()=>r.destroy(new Error('no answer')));if(data)r.write(data);r.end()});
}
/* what ElevenLabs says went wrong, in one short line, and never the key */
const why=(r,key)=>{const d=r.j?.detail,s=typeof d=='string'?d:d?.message||d?.status||(Array.isArray(d)?d[0]?.msg:'')||'error '+r.code;return String(s).split(key).join('(key)').slice(0,220)};
const S={state:'starting',done:0,total:0,spent:0,error:null},status=o=>{Object.assign(S,o,{at:new Date().toISOString()});try{write(at('status.json'),S)}catch{}};
const print=s=>console.log(s);

async function setup(key){
  const v=await call('GET','/v1/voices',key);
  if(v.code==401&&!/permission/i.test(why(v,key)))throw Object.assign(new Error('ElevenLabs did not accept that key: '+why(v,key)),{fatal:1});
  const voices=(v.j?.voices||[]).map(x=>({name:x.name,id:x.voice_id,kind:x.category,about:[x.labels?.accent,x.labels?.gender,x.labels?.age,x.labels?.descriptive||x.labels?.description,x.labels?.use_case].filter(Boolean).join(', ')}));
  const m=await call('GET','/v1/models',key),models=(Array.isArray(m.j)?m.j:[]).filter(x=>x.can_do_text_to_speech).map(x=>x.model_id);
  const u=await call('GET','/v1/user/subscription',key),left=u.j?.character_limit!=null?u.j.character_limit-u.j.character_count:null;
  status({voices,models,plan:u.j?.tier||null,left});return{voices,models,left};
}
const pickVoice=(A,n)=>A.voices.find(v=>v.id==n||v.name==n)?.id||A.voices.find(v=>v.name.toLowerCase().startsWith(String(n).toLowerCase()))?.id||KNOWN[n]||n;
const LIKE=['eleven_v4','eleven_v3','eleven_multilingual_v2'];
async function record(A,key,l,job){
  const prefer=[].concat(l.model||job.model||LIKE),list=prefer.filter(m=>!A.models.length||A.models.includes(m)),tries=(list.length?list:['eleven_multilingual_v2']);let last;
  for(const model of tries){
    const v3=/v[3-9]/.test(model.replace('v2','')),body={text:l.say||l.text,model_id:model,seed:l.seed??7,voice_settings:l.settings||job.settings||(v3?{stability:.5,similarity_boost:.75}:{stability:.42,similarity_boost:.78,style:.32,use_speaker_boost:true,speed:.96})};
    if(!v3){if(l.before)body.previous_text=l.before;if(l.after)body.next_text=l.after}
    for(let n=0;n<6;n++){const r=await call('POST',`/v1/text-to-speech/${encodeURIComponent(pickVoice(A,l.voice||job.voice||'George'))}/with-timestamps?output_format=mp3_44100_64`,key,body);last=r;
      if(r.code==200&&r.j?.audio_base64)return{model,audio:Buffer.from(r.j.audio_base64,'base64'),al:r.j.alignment||r.j.normalized_alignment};
      if(r.code==429||r.code>=500){await sleep(Math.max(r.wait*1000,1500*2**n));continue}break}
    if(last.code==401||last.code==402||/quota|credit/i.test(why(last,key)))throw Object.assign(new Error(why(last,key)),{fatal:1})}
  throw new Error(why(last,key));
}
/* when each word starts, as [letter, seconds] pairs */
const words=al=>{const out=[],c=al?.characters||[],s=al?.character_start_times_seconds||[];for(let i=0;i<c.length;i++)if(/\S/.test(c[i])&&(!i||/\s/.test(c[i-1])))out.push([i,+(+s[i]).toFixed(2)]);return out};
const hash=(l,job)=>crypto.createHash('sha1').update(JSON.stringify([l.say||l.text,l.voice||job.voice||'George',l.take||0,l.model||job.model||0,l.settings||job.settings||0])).digest('hex').slice(0,12);
async function round(A,key,job){
  fs.mkdirSync(OUT,{recursive:true});const index=read(path.join(OUT,'index.json'),{spent:0,files:{}}),todo=job.lines.filter(l=>{const f=index.files[hash(l,job)];return!f||!fs.existsSync(path.join(OUT,f.file))}),cap=job.cap||20000;
  status({state:todo.length?'recording':'waiting',done:job.lines.length-todo.length,total:job.lines.length,spent:index.spent,error:null,job:job.name||null});if(!todo.length)return 0;
  print(`\n  ${todo.length} new line${todo.length>1?'s':''} to record, about ${todo.reduce((n,l)=>n+(l.say||l.text).length,0)} credits.\n`);let n=0,bad=0;
  for(const l of todo){const c=(l.say||l.text).length;
    if(index.spent+c>cap){print(`  Stopping here: that would go over the limit of ${cap} credits.`);status({state:'capped',error:'over the limit of '+cap});return n}
    try{const r=await record(A,key,l,job),h=hash(l,job),file=h+'.mp3',al=r.al,end=al?.character_end_times_seconds;fs.writeFileSync(path.join(OUT,file),r.audio);index.files[h]={file,id:l.id,text:l.text,voice:l.voice||job.voice||'George',model:r.model,time:end?.length?+(+end[end.length-1]).toFixed(2):null,words:words(al)};index.spent+=c;write(path.join(OUT,'index.json'),index);n++;
      print(`  ${String(S.done+1).padStart(3)} of ${S.total}   ${l.text.replace(/\s+/g,' ').slice(0,66)}`);status({done:S.done+1,spent:index.spent})}
    catch(e){if(e.fatal)throw e;bad++;print(`   !!          ${l.id}: ${e.message}`);status({error:l.id+': '+e.message});if(bad>4)throw e}
    await sleep(250)}
  status({state:'waiting'});print(`\n  Done. ${index.spent} credits used so far.`);return n;
}
async function main(){
  const watch=process.argv.includes('--watch');print('\n  FLOWER GUY VOICE RECORDER\n');
  const key=findKey();if(!key){print('  I can\'t find your ElevenLabs key.\n  Put it in a file called ELEVENLABS_API_KEY.txt, next to this folder or one of the folders above it.');status({state:'no key',error:'no key found'});return}
  print('  Found your key. It stays on this computer.');
  let A;try{A=await setup(key)}catch(e){print('\n  '+e.message);status({state:'stopped',error:e.message});return}
  if(A.left!=null)print(`  You have ${A.left} credits left on your plan.`);
  let seen='',told=0;
  for(;;){
    let s='';try{s=fs.readFileSync(at('lines.json'),'utf8')}catch{}
    if(s&&s!=seen){let job=null;try{job=JSON.parse(s.replace(/^\uFEFF/,''))}catch{}if(job?.lines){seen=s;told=0;try{await round(A,key,job)}catch(e){print('\n  Stopped: '+e.message);status({state:'stopped',error:e.message});return}}}
    if(!watch)return;if(!told){told=1;print('\n  Leave this window open. New lines are recorded as soon as they\'re written.\n  Close it whenever you like: nothing is lost.')}
    status({});await sleep(3000);
  }
}
main().catch(e=>{print('\n  '+e.message);status({state:'stopped',error:e.message})});
