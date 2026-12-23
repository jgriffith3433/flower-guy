'use strict';
/* Flower Guy: gives the Director his voice, with ElevenLabs. GitHub runs this (.github/workflows/voice.yml).
   The API key is a repository secret called ELEVENLABS_API_KEY. It is never printed and never written anywhere.

   voice/lines.json   what to say, and what he should sound like. Made by tools/lines.js
   voice/index.json   what has been said so far: which file, how long, and when every word starts. The game reads this
   voice/made.json    how the voice was made, so that it stays the same person every time

   The first time, ElevenLabs invents a voice from a description. After that, only lines that are new or changed are spoken. */
const fs=require('fs'),path=require('path'),https=require('https'),http=require('http'),crypto=require('crypto');
const OUT=process.env.VOICE_DIR||path.join(__dirname,'..','voice'),at=f=>path.join(OUT,f),KEY=(process.env.ELEVENLABS_API_KEY||'').trim().replace(/^.*?(sk_[A-Za-z0-9]+).*$/s,'$1');
const FAKE=/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.VOICE_FAKE||'')?process.env.VOICE_FAKE:null,BASE=FAKE||'https://api.elevenlabs.io';      // a pretend one, for tests on this computer
const read=(f,or)=>{try{return JSON.parse(fs.readFileSync(at(f),'utf8'))}catch{return or}},write=(f,o)=>fs.writeFileSync(at(f),JSON.stringify(o,null,0).replace(/\},"/g,'},\n"')+'\n'),sleep=ms=>new Promise(r=>setTimeout(r,ms)),sha=o=>crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0,12);
function once(method,url,body){return new Promise((ok,no)=>{const data=body?Buffer.from(JSON.stringify(body)):null,r=(FAKE?http:https).request(new URL(BASE+url),{method,timeout:180000,headers:{'xi-api-key':KEY,accept:'application/json',...(data?{'content-type':'application/json','content-length':data.length}:{})}},s=>{const c=[];s.on('data',d=>c.push(d));s.on('end',()=>{let j=null;try{j=JSON.parse(Buffer.concat(c).toString('utf8'))}catch{}ok({code:s.statusCode,j,wait:+s.headers['retry-after']||0})})});r.on('error',no);r.on('timeout',()=>r.destroy(new Error('no answer')));if(data)r.write(data);r.end()})}
async function call(...a){let r;for(let n=0;n<6;n++){try{r=await once(...a)}catch(e){r={code:599,j:{detail:e.message},wait:0}}if(r.code!=429&&r.code<500)return r;await sleep(FAKE?20:Math.max(r.wait*1000,1500*2**n))}return r}
/* what went wrong, in one line, and never the key */
const why=r=>{const d=r.j?.detail,s=typeof d=='string'?d:d?.message||d?.status||(Array.isArray(d)?d[0]?.msg:'')||'error '+r.code;return(r.code+' '+String(s)).split(KEY||'\0').join('(key)').slice(0,260)};
const stop=m=>{throw Object.assign(new Error(m),{stop:1})};

/* ---------- somebody new ---------- */
async function invent(v){
  for(const model of['eleven_ttv_v4','eleven_ttv_v3','eleven_multilingual_ttv_v2']){
    const r=await call('POST','/v1/text-to-voice/design?output_format=mp3_44100_128',{voice_description:v.describe,model_id:model,text:v.sample,seed:v.seed||1967,guidance_scale:5});
    if(r.code==401)stop(why(r));const p=r.j?.previews;if(r.code!=200||!p?.length){console.log('  '+model+': '+why(r));continue}
    /* three people turn up. The one who takes his time gets the part, but not the one who takes everybody's */
    const pace=x=>v.sample.length/(x.duration_secs||1),want=v.pace||14,best=[...p].sort((a,b)=>Math.abs(pace(a)-want)-Math.abs(pace(b)-want))[0];
    p.forEach((x,i)=>fs.writeFileSync(at('try-'+(i+1)+'.mp3'),Buffer.from(x.audio_base_64,'base64')));
    const c=await call('POST','/v1/text-to-voice',{voice_name:v.name,voice_description:v.describe.slice(0,900),generated_voice_id:best.generated_voice_id});
    if(c.code==200&&c.j?.voice_id)return{id:c.j.voice_id,how:model,pick:p.indexOf(best)+1};console.log('  keeping it: '+why(c))}
  return null;
}
/* or somebody from the voice library: a character, and one that hardly anybody uses */
async function borrow(v){
  const r=await call('GET','/v1/shared-voices?page_size=100&language=en&use_cases=characters_animation');const all=(r.j?.voices||[]).filter(x=>/quirk|whims|playful|wise|rasp|old|croak|eccentric|gruff|witty/i.test([x.descriptive,x.description,x.name,x.age].join(' ')));
  all.sort((a,b)=>(a.usage_character_count_1y||a.cloned_by_count||0)-(b.usage_character_count_1y||b.cloned_by_count||0));for(const x of all.slice(0,5)){const c=await call('POST',`/v1/voices/add/${x.public_owner_id}/${x.voice_id}`,{new_name:v.name});if(c.code==200&&c.j?.voice_id)return{id:c.j.voice_id,how:'library: '+x.name}}
  return null;
}

/* ---------- speaking ---------- */
const words=al=>{const out=[],c=al?.characters||[],s=al?.character_start_times_seconds||[];for(let i=0;i<c.length;i++)if(/\S/.test(c[i])&&(!i||/\s/.test(c[i-1])))out.push(i,+(+s[i]).toFixed(2));return out};
async function speak(id,l,models,job){
  let last;for(const model of models){const calm=/v2/.test(model),body={text:l.say||l.text,model_id:model,seed:l.seed||job.seed||7,voice_settings:calm?{stability:.42,similarity_boost:.8,style:.35,use_speaker_boost:true}:{stability:.5,similarity_boost:.8}};if(calm){if(l.before)body.previous_text=l.before;if(l.after)body.next_text=l.after}
    const r=last=await call('POST',`/v1/text-to-speech/${encodeURIComponent(id)}/with-timestamps?output_format=mp3_44100_64`,body);if(r.code==200&&r.j?.audio_base64)return{model,audio:Buffer.from(r.j.audio_base64,'base64'),al:r.j.alignment||r.j.normalized_alignment};if(r.code==401||/quota|credit/i.test(why(r)))stop(why(r))}
  throw new Error(why(last));
}
(async()=>{
  const job=read('lines.json',null);if(!job)return console.log('Nothing to say yet.');
  if(!KEY)return console.log('::notice::No ELEVENLABS_API_KEY secret yet, so the Director stays quiet.');
  const m=await call('GET','/v1/models');if(m.code==401&&!/permission/i.test(why(m)))stop('ElevenLabs did not accept the key: '+why(m));const has=(Array.isArray(m.j)?m.j:[]).filter(x=>x.can_do_text_to_speech).map(x=>x.model_id),want=job.models||['eleven_v4','eleven_v3','eleven_multilingual_v2'],models=want.filter(x=>!has.length||has.includes(x));if(!models.length)models.push('eleven_multilingual_v2');
  const made=read('made.json',{}),index=read('index.json',{lines:{}}),who=sha([job.voice.describe,job.voice.seed]);
  if(made.who!=who){console.log('Looking for somebody who sounds like that...');const v=await invent(job.voice)||await borrow(job.voice)||{id:'N2lVS1w4EtoT3dr4eOWO',how:'stock'};Object.assign(made,{who,...v,at:new Date().toISOString()});write('made.json',made);index.lines={};console.log('Found him ('+v.how+').')}
  made.spent||=0;let n=0,bad=0,err=null;const keep={};
  for(const l of job.lines){const k=sha([l.say||l.text,made.id,l.take||0]),old=index.lines[l.text];if(old?.f==k&&fs.existsSync(at(k+'.mp3'))){keep[l.text]=old;continue}if(err)continue;
    const c=(l.say||l.text).length;if(made.spent+c>(job.cap||9000)){err='the limit of '+(job.cap||9000)+' credits';continue}
    try{const r=await speak(made.id,l,models,job),e=r.al?.character_end_times_seconds;fs.writeFileSync(at(k+'.mp3'),r.audio);keep[l.text]={f:k,d:e?.length?+(+e[e.length-1]).toFixed(2):0,w:words(r.al)};made.spent+=c;made.model=r.model;n++;console.log(String(n).padStart(4)+'  '+l.text.slice(0,80))}
    catch(e){if(e.stop){err=e.message}else if(++bad>5)err='too many problems, the last one was '+e.message;console.log('  !!  '+l.id+': '+e.message)}
    await sleep(FAKE?1:200)}
  /* anything that isn't in the script any more goes */
  const used=new Set(Object.values(keep).map(x=>x.f+'.mp3'));for(const f of fs.readdirSync(OUT))if(/^[a-f0-9]{12}\.mp3$/.test(f)&&!used.has(f))fs.unlinkSync(at(f));
  write('index.json',{lines:keep});made.lines=Object.keys(keep).length;made.left=job.lines.length-made.lines;made.error=err;write('made.json',made);
  console.log(`${n} new, ${made.lines} of ${job.lines.length} lines spoken, ${made.spent} credits so far.${err?' Stopped: '+err:''}`);
})().catch(e=>{console.log('::error::'+e.message);try{write('made.json',{...read('made.json',{}),error:e.message,at:new Date().toISOString()})}catch{}});
