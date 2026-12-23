'use strict';
/* Flower Guy: the Director. He speaks aloud where the browser has a voice, mumbles where it doesn't,
   and always has subtitles. The first half is how he talks. The second half is what he notices. */

const Dir=(()=>{
  const box=$('cap'),txt=$('capT'),synth=window.speechSynthesis;
  let q=[],cur=null,quiet=9,voice=null,voices=[],failed=0,ducked=false,held=0;
  const NOVELTY=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|deranged|hysterical|princess|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
  const WISH=[/daniel.*(enhanced|premium)/i,/arthur/i,/(ryan|thomas|christopher|andrew|brian|guy|davis|steffan|roger).*natural/i,/natural/i,/google uk english male/i,/daniel/i,/(enhanced|premium)/i,/oliver|aaron|alex|tom\b|evan|nathan/i,/google us english/i,/google/i,/\bmale\b/i,/george|david|mark|james/i];
  function cast(){
    voices=(synth?.getVoices?.()||[]).filter(v=>/^en/i.test(v.lang)&&!NOVELTY.test(v.name));
    voice=voices.find(v=>v.name==save.set.voiceName);if(voice)return;for(const w of WISH){voice=voices.find(v=>w.test(v.name));if(voice)return}voice=voices.find(v=>/en.GB/i.test(v.lang))||voices.find(v=>/en.US/i.test(v.lang))||voices[0]||null;
  }
  if(synth){cast();synth.addEventListener?.('voiceschanged',cast)}
  /* his real voice, where there's a recording of it (see tools/voice.js). Once he has one, the browser's voice is never used again */
  let real=null;const speaks=()=>save.set.talk&&save.set.voice=='speak'&&real;
  fetch('voice/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j?.lines&&Object.keys(j.lines).length){real=j.lines;if(!save.set.cast){save.set.cast=1;if(save.set.voice=='mumble')save.set.voice='speak'}
    /* while the loading picture is still up */if(!save.intro)api.ready(0,Object.values(PROLOGUE));else api.ready(save.cur?.i??Math.min(6,(save.open||1)-1),Object.values(BETWEEN))}}).catch(()=>{});
  /* how much of the text he has got through: w is where each word starts, and when */
  const reach=(r,part,at)=>{const w=r.w;let i=0;while(i+2<w.length&&w[i+3]<=at+.04)i+=2;const a=w[i]||0,b=w[i+2]??part.length,t0=w[i+1]||0,t1=w[i+3]??r.d;return at<t0?a:a+(b-a)*cl((at-t0)/Math.max(.08,t1-t0),0,1)};
  const aloud=()=>save.set.talk&&save.set.voice=='speak'&&voice&&failed<2&&!real;
  /* long lines are broken at the ends of sentences so that each subtitle is easy to read */
  function split(s){const out=[];for(const[i,part]of s.split('|').entries()){if(!part.trim()){if(out.length)out[out.length-1].gap+=.7;continue}
    const n0=out.length,whole=part.trim();let l='';for(const m of part.trim().match(/[^.!?]+[.!?]*\s*/g)||[part]){if(l&&(l+m).length>(innerHeight>innerWidth?64:84)){out.push({s:l.trim(),gap:.06});l=m}else l+=m}out.push({s:l.trim(),gap:.42});for(let k=n0,at=0;k<out.length;k++){const c=out[k];c.part=whole;c.off=whole.indexOf(c.s,at);at=c.off+c.s.length;c.first=k==n0;c.last=k==out.length-1}}
    return out}
  const wordAt=(r,off)=>{for(let i=0;i<r.w.length;i+=2)if(r.w[i]>=off)return r.w[i+1];return r.d};
  function utter(c){
    const u=new SpeechSynthesisUtterance(c.s.replace(/\u2019/g,"'").replace(/[\u201C\u201D]/g,'').replace(/Four\?/,'four?'));u.voice=voice;u.lang=voice.lang;u.rate=1.02;u.pitch=.94;u.volume=1;
    u.onstart=()=>{c.on=1};u.onend=()=>{c.over=1};u.onerror=()=>{if(!c.on)failed++;c.over=1;c.bad=!c.on};u.onboundary=e=>{c.at=Math.max(c.at||0,e.charIndex+(e.charLength||5))};c.u=u;c.spoken=1;synth.speak(u);
  }
  function begin(o){cur=o;o.i=0;o.t=-.05;box.classList.toggle('tale',save.set.talk<2&&Run?.i!=AUD);box.classList.toggle('low',o.p<2);txt.textContent='';save.stats.lines=(save.stats.lines||0)+1;if(save.stats.lines==120)award('listener')}
  function finish(){cur=null;quiet=0;if(ducked){ducked=false;Snd.duck(false)}}
  function say(s,o={}){
    if(!s||!save.set.talk&&(!o.must||o.extra))return;         // with the commentary off, only story scenes keep their words, and only as subtitles
    const n={...o,p:o.p??2,at:t,c:split(s)};
    if(cur){if(n.p>cur.p||(n.must&&cur.p<2)){silence();begin(n);return}
      if(n.p<2)return;
      /* the player has moved on, or something is happening: break off in the middle of a sentence, like people do */
      if(cur.x!=null&&!cur.must&&!cur.c[cur.i]?.cutoff&&(n.x==null||Math.abs(n.x-cur.x)>12*T)){api.chop();q=[n];return}
      q.push(n);if(q.length>3){const k=q.findIndex(x=>!x.must);if(k>=0)q.splice(k,1)}return}
    if(q.length&&n.p<2)return;q.length?q.push(n):begin(n);
  }
  function silence(){if(cur?.c[cur.i]?.spoken)try{synth.cancel()}catch{}cur?.clip?.stop();cur=null}
  /* one line from the script of the scene that is playing */
  function line(id,o={}){
    const i=Run.i;let s=(save.set.talk<2&&TALE[i]?.[id])||LINES[i]?.[id]||TALE[i]?.[id];if(!s)return;
    if(save.set.talk<2&&!o.must&&(o.cue||!cine&&!lock)&&i!=AUD){
      const k=i+'.'+id,main=MAIN[i]?.includes(id)||i==0&&save.aud!=2&&TEACH.includes(id);
      if(!save.set.talk||!main||save.heard[k]&&save.lv[i]?.done)return;save.heard[k]=1}
    if(typeof s=='function')s=s(o.n);say(s,{p:2,...o})}
  function step(dt){
    if(held)return;
    if(!cur){quiet+=dt;while(q.length){const n=q.shift();if(n.must||t-n.at<7&&!(n.x!=null&&P&&Math.abs(P.x-n.x)>15*T)&&!(n.on&&!n.on())){begin(n);break}}if(!cur&&quiet>.5&&!box.hidden)box.hidden=true;return}
    const c=cur.c[cur.i];
    /* while somebody else is speaking he waits. And a phone may not have got its sound back yet: better a moment late than without a voice */
    if(!c.go&&chatting())return;
    if(!c.go&&speaks()&&Snd.waiting&&(cur.w=(cur.w||0)+dt)<(Snd.waiting>1?6:1.5))return;
    cur.t+=dt;if(cur.t<0)return;
    if(!c.go){c.go=1;box.hidden=false;if(c.first||!cur.clip)cur.from=t;c.at=0;c.n=0;const r=speaks()&&real[c.part];if(r&&(c.first||cur.clip)){if(c.first)cur.clip=Snd.talk(r.f);c.r=cur.clip?r:null;c.mute=c.r?0:1;c.wait=0}else if(aloud())utter(c);else c.mute=1;if(!ducked&&save.set.talk&&save.set.voice!='off'){ducked=true;Snd.duck(true)}}
    /* the recording leads, and the subtitles follow it */
    if(c.r){const k=cur.clip,at=k.at();if(at<0){c.wait+=dt;if(k.bad||c.wait>3){k.stop();cur.clip=null;c.r=null;c.mute=1;cur.t=0}else return}
      if(c.r){c.n=cl(Math.ceil(reach(c.r,c.part,at))-c.off,c.cutoff?0:c.n,c.s.length);if(k.over)c.n=c.s.length;let show=c.s.slice(0,c.n);if(txt.textContent!=show)txt.textContent=show;const nx=c.last?null:cur.c[cur.i+1];
        if(c.last?k.over||at>c.r.d+.5:k.over||at>=wordAt(c.r,nx.off)-.05){cur.i++;cur.t=c.last?-c.gap:0;if(c.last)cur.clip=null;if(cur.i>=cur.c.length)finish()}return}}
    if(c.spoken&&!c.on&&cur.t>1.6){failed++;try{synth.cancel()}catch{}c.spoken=0;c.mute=1;cur.t=0}
    if(c.bad){c.bad=c.over=c.spoken=0;c.mute=1;cur.t=0}
    const want=c.cutoff?c.n:c.mute?cur.t*30:c.on?Math.max(c.at||0,(c.st??=cur.t,cur.t-c.st)*15.5):0;
    if(c.over&&!c.mute)c.n=c.s.length;
    while(c.n<Math.min(want,c.s.length)){const ch=c.s[c.n++];if(c.mute&&save.set.talk&&save.set.voice!='off'&&c.n%3==0&&/[a-z]/i.test(ch))Snd.mumble(ch.toLowerCase(),1)}
    let show=c.s.slice(0,Math.floor(c.n));if(c.cutoff&&!/[.!?]\s*$/.test(show))show=show.trimEnd()+'\u2014';if(txt.textContent!=show)txt.textContent=show;
    const done=c.cutoff?cur.t>c.cutoff:c.mute?c.n>=c.s.length&&cur.t>c.s.length/30+.62+c.s.length*.017:c.over||cur.t>c.s.length/8+4||c.on&&cur.t-(c.st??cur.t)>c.s.length/9+1.8;
    if(done){const g=c.gap;cur.i++;cur.t=-g;if(cur.i>=cur.c.length||c.cutoff)finish()}
  }
  /* his recordings, fetched before they're needed: more is whatever comes first, such as a page of the sketchbook */
  const said=i=>[...new Set([...(MAIN[i]||[]),...Object.keys(TALE[i]||{}),...(i==AUD?Object.keys(LINES[AUD]):[])])].map(id=>(save.set.talk<2&&TALE[i]?.[id])||LINES[i]?.[id]||TALE[i]?.[id]);
  const filesOf=ss=>{const fs=[];for(let s of ss){if(typeof s=='function')try{s=s()}catch{continue}for(const p of(s||'').split('|')){const r=real?.[p.trim()];if(r)fs.push(r.f)}}return[...new Set(fs)]};
  const api={say,line,step,
    quiet:()=>!cur&&!q.length,free:s=>!cur&&!q.length&&quiet>s,
    /* a tap: on to the next sentence, but never over one that has only just begun */
    skip(){if(!cur||held)return;const c=cur.c[cur.i];if(!c?.go||t>=cur.from&&t-cur.from<.9)return;if(c?.spoken)try{synth.cancel()}catch{}if(cur.clip){cur.clip.stop();cur.clip=null;while(cur.i<cur.c.length-1&&cur.c[cur.i+1].part==c.part)cur.i++}cur.i++;cur.t=-.08;if(cur.i>=cur.c.length)finish()},
    hush(){silence();q=[];finish();box.hidden=true;held=0},
    /* put down in the middle of a sentence, and picked up again later at the start of it */
    hold(){if(held||!cur&&!q.length)return;held=1;if(!cur)return;let i=cur.i;const p=cur.c[i]?.part;if(cur.c[i]?.spoken)try{synth.cancel()}catch{}cur.clip?.stop(.09);cur.clip=null;while(i>0&&!cur.c[i].first&&cur.c[i-1].part==p)i--;
      for(let k=i;k<cur.c.length;k++){const c=cur.c[k];c.go=c.on=c.over=c.bad=c.spoken=c.mute=c.at=c.n=0;c.r=c.st=c.cutoff=null}cur.i=i;cur.t=-.3;cur.w=0;txt.textContent='';box.hidden=true;if(ducked){ducked=false;Snd.duck(false)}},
    carry(){held=0},
    /* stopped in the middle of a word */
    chop(){q=[];if(!cur)return;const c=cur.c[cur.i];if(c?.spoken)try{synth.cancel()}catch{}if(!c||!c.go){finish();return}if(cur.clip){cur.clip.stop(.09);cur.clip=null;c.r=null}c.cutoff=cur.t+.5;c.spoken=0;c.mute=1},
    wake(){/* phones only let a page speak after it has spoken once during a tap. With recordings, nobody needs that voice */if(!synth||real)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;synth.speak(u)}catch{}cast()},
    recast(){if(!voices.length)return null;const i=(voices.indexOf(voice)+1)%voices.length;voice=voices[i];save.set.voiceName=voice.name;failed=0;persist();return voice.name.replace(/\s*\(.*|Microsoft |Google | Online.*/g,'').trim()},
    /* get the recordings for this scene ready before they're needed */
    ready(i,...more){if(speaks())Snd.readAhead(filesOf([...more.flat(),...said(i)]))},
    get at(){return cur?cur.i:99},get real(){return !!real},get can(){return !!voices.length||!!real},get busy(){return !!cur}};
  return api;
})();

/* ================= what he notices ================= */
const React={
  jumps:[],necks:[],turns:[],dir:0,neck:0,idle:0,saidIdle:0,play:0,far:0,once:{},
  /* the next unused line from a pool, if he isn't already talking */
  from(pool,data,o={}){
    const a=POOL[pool],i=save.heard[pool]||0,lots=save.set.talk>1;if(!save.set.talk||!lots&&!VITAL.includes(pool)||!a||i>=a.length)return false;if(!Dir.free(o.gap??5)&&!(o.p>1))return false;if(o.chance&&Math.random()>o.chance)return false;
    save.heard[pool]=i+1;persist();const s=a[i];Dir.say(typeof s=='function'?s(data):s,{p:o.p||1});return i+1;
  },
  count(k,n){const c=COUNTS[k],h=save.heard[k]??=0;for(const m in c)if(n>=+m&&h<+m){if(save.set.talk<2||!Dir.free(4))return;save.heard[k]=+m;const s=c[m];Dir.say(typeof s=='function'?s():s,{p:1});return}},
  line(id,wait=0){if(Run.said[id])return;Run.said[id]=1;setTimeout(()=>{if(mode=='play'&&Run)Dir.line(id,{cue:1})},wait*1000)},
  on(name,d){
    const i=Run?.i,S=save.stats;if(i==AUD&&mode=='play'&&name!='friend')return;       // in the audition he has a script
    switch(name){
     case'jump':this.jumps.push(t);if(this.jumps.length>7)this.jumps.shift();if(i==0&&!Run.said.jumped&&S.jumps<4&&Dir.free(1))this.line('jumped',.3);
       if(this.jumps.length>6&&t-this.jumps[0]<5&&Math.abs(P.x-this.jx)<T*3)this.from('jumpy',0,{gap:3});if(this.jumps.length<2||t-this.jumps[this.jumps.length-2]>2)this.jx=P.x;this.count('jumps',S.jumps);if(S.jumps>=1000)award('thumb');break;
     case'bloom':if(i==0&&!Run.said.bloom&&P.x>L.start[0]+7*T&&Dir.free(.4))this.line('bloom',.3);this.count('blooms',S.blooms);break;
     case'overgap':this.line('gapdone');break;
     case'fall':if(S.falls>=10)award('stunts');if(d>=3&&this.from('samehole',0,{gap:1}))break;this.from('fall',0,{gap:1.5,chance:S.falls>8?.5:1});break;
     case'take':setTimeout(()=>{if(mode=='play')React.from('take',Run.takes,{gap:.5,chance:Run.cuts>5?.55:1})},900);break;
     case'hurt':if(P.pet==1&&this.from('onepetal',0,{gap:1.5}))break;this.from({beetle:'beetle',snail:'beetle',wasp:'wasp',thorn:'thorn',spider:'spider',mole:'mole',bag:'bag'}[d]||'',0,{gap:2.5});break;
     case'regrow':this.from('regrow',0,{chance:.6});break;
     case'gold':setTimeout(()=>React.from('gold',0,{gap:.8}),700);if(goldTotal()>=21)award('gold');checkPetals();break;
     case'reel':award('nosy');Dir.say(REELSAY[i],{p:2,must:1,extra:1});Run.said.left=1;if(reelTotal()>=7)award('archive');break;
     case'spot':Dir.say(typeof SPOT[i]=='function'?SPOT[i]():SPOT[i],{p:2,must:1,extra:1});if(spotTotal()>=7){award('fan');Dir.say(SPOTALL,{p:2,must:1,extra:1})}break;
     case'chain':this.from('chain',0,{gap:2});break;
     case'pitch':award('pitch');break;case'bowling':award('bowling');break;
     case'fling':if(d>=3)award('teeth');break;
     case'landed':if(d.dist>9&&d.air>1.5)this.from('breath',0,{gap:4,chance:.5});break;
     case'boost':this.from('boost',0,{gap:2});break;case'sunrun':Snd.fx.glow();this.from('sunrun',0,{gap:1.5});break;case'bowled':this.from('bowled',0,{gap:1});break;case'wall':this.from('wall',0,{gap:2.5});break;
     case'planted':if(d>5)this.from('planted',0,{gap:3});break;case'caught':if(!L.leap||!Run.said.leapt)this.from('caught',0,{gap:.4,chance:.8});break;
     case'ride':if(FRIENDS[d])friend(d);if(d=='worm')this.line('worm2',1.4);break;
     case'swim':this.line('swim');break;case'carol':friend('carol');this.line('carol',.6);break;
     case'bop':if(d=='pike')friend('carol');if(d=='mole')friend('keith');break;
     case'points':if(i==0)this.line('points');break;
     case'friend':if(typeof UI!='undefined')UI.toast('Met '+FRIENDS[d][0]);break;
     case'win':{award('newcomer');if(!Run.cuts)award('onetake');if(d.bloom>=.995)award('bloom');checkPetals();break}
     case'done':award('wrap');checkPetals();break;
     case'poke':S.pokes++;this.from('poke',0,{gap:.5});break;
     case'fingerbloom':this.from('fingerbloom',0,{gap:.6});break;
     case'sky':this.sky=(this.sky||0)+1;if(this.sky>4)this.from('sky',0,{gap:.6});break;
     case'pokegary':this.from('pokegary',0,{gap:.5});break;
    }
  },
  /* small things that he does when the Director tells the player to do them */
  mirror(n){if(n==2)setTimeout(()=>{if(P)P.force={drop:1,shut:0}},2600),setTimeout(()=>{if(P)P.force=null},6500);if(n==4){setTimeout(()=>{if(P)P.force={shut:1}},900);setTimeout(()=>{if(P)P.force=null},1150)}},
  step(dt){
    if(mode!='play'||!P||lock||Run.i==AUD)return;
    const S=save.stats;S.time+=dt;this.play+=dt;if(P.still>0)S.still+=dt;
    /* standing still */
    if(P.still>8&&this.saidIdle<1){const n=this.from('idle',0,{gap:3});if(n){this.saidIdle=1;this.mirror(n)}}
    if(P.still>25&&this.saidIdle<2){this.saidIdle=2;this.from('idle2',0,{gap:2})}if(P.still>=30)award('method');
    if(P.still==0){if(this.saidIdle==2)this.from('idleback',0,{gap:.2,p:2});this.saidIdle=0}
    /* fidgeting */
    const up=P.n>90?1:0;if(up&&!this.neck){this.necks.push(t);if(this.necks.length>5)this.necks.shift();if(this.necks.length>4&&t-this.necks[0]<9&&P.ground)this.from('longneck',0,{gap:3})}this.neck=up;
    if(Run.i==0&&up&&Run.said.stretch&&!Run.said.stretched&&Dir.free(.6))this.line('stretched',.4);
    const d=Math.sign(Math.round(dirNow()));if(d&&d!=this.dir){this.dir=d;this.turns.push(t);if(this.turns.length>8)this.turns.shift();if(this.turns.length>7&&t-this.turns[0]<4.5)this.from('dizzy',0,{gap:3})}
    if(Run.far-P.x/T>18&&d<0)this.from('back',0,{gap:4});
    if(Run.i==0&&P.x>L.w*.5&&S.still<2&&Run.time<75&&!Run.mark)this.from('rush',0,{gap:3});
    if(Snd.level>.55&&Run.i<3)this.from('hum',0,{gap:6});
    /* racing yourself */
    const e=Echo.old?.at;if(e&&Run.time>4){const d=(e.x-P.x)/T;if(Math.abs(d)<7)this.from('echo',0,{gap:2});else if(d>9)this.from('echoahead',0,{gap:6});else if(d<-9)this.from('echobehind',0,{gap:6})}
    /* pointing at things for a while */
    this.looked=t-pointer.look<.3?(this.looked||0)+dt:Math.max(0,(this.looked||0)-dt*.3);if(this.looked>2.2&&this.play>12&&this.from('look',0,{gap:4}))this.looked=-40;
    /* the person holding it */
    this.count('minutes',this.play/60);if(S.time>1800)award('overtime');
    if(save.set.talk>1&&this.play>34&&!this.once.hour&&Dir.free(6)){this.once.hour=1;Dir.say(hourLine(),{p:1})}
    if(this.play>80&&!this.once.li&&/linkedin|lnkd/i.test(document.referrer+navigator.userAgent)&&Dir.free(6)){this.once.li=1;this.from('linkedin',0,{gap:0})}
    if(others&&this.play>14&&Dir.free(4)){others=0;this.from('others',0,{gap:0,p:2})}
    if(power&&!power.charging&&power.level<.16&&this.play>20&&Dir.free(4))this.from('battery',Math.max(1,Math.round(power.level*100)),{gap:0});
    if(flipped()&&Run.time>1.5&&Run.time<9)this.from('mirrorcut',0,{gap:.2,p:2});
    if(this.play>150&&save.set.voice!='speak'||this.play>150&&!Dir.can)this.from('reading',0,{gap:7});
  }
};
/* prizes and petals */
function award(k){if(save.awards[k])return;save.awards[k]=Date.now();persist();Snd.fx.award();if(typeof UI!='undefined')UI.toast(AWARDS[k][0],'Award')}
function checkPetals(){const had=save.petals??=['rose'];for(const k in PETALS)if(!had.includes(k)&&PETALS[k][1]()){had.push(k);persist();if(typeof UI!='undefined')UI.toast(PETALS[k][0]+' petals','New to wear')}}
