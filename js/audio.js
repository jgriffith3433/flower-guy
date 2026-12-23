'use strict';
/* Flower Guy: the sound engine.
   There are no sound files. Every instrument is calculated while the game loads,
   and the music in tracks.js is played live, adding instruments as the garden blooms. */
const Snd=(()=>{
  const SR=24000,S={},D={},LOOP={},VOW=[];
  let ac=null,out,mus,sfx,vox,amb,duckG,dipG,lowG,rev,cur=null,want=null,ambs={},lastAt={};
  const vol={music:.75,sfx:.8,vox:1};
  const hz=m=>440*2**((m-69)/12);

  /* ---------- building blocks ---------- */
  const buf=(sec,sr,f)=>{const n=Math.max(8,Math.round(sec*sr)),b=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:sr});f(b.getChannelData(0),n,sr);return b};
  const level=(d,p=.9)=>{let m=0;for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));m=p/(m||1);for(let i=0;i<d.length;i++)d[i]*=m};
  const biq=(d,type,f,q,sr)=>{const w=TAU*f/sr,c=Math.cos(w),s=Math.sin(w)/(2*q),a0=1+s,a1=-2*c,a2=1-s;let b0,b1,b2;
    if(type=='lp'){b1=1-c;b0=b2=b1/2}else if(type=='hp'){b0=b2=(1+c)/2;b1=-(1+c)}else{b0=s;b1=0;b2=-s}
    let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const x=d[i],y=(b0*x+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;d[i]=y}};
  const edges=(d,sr,a,z=.02)=>{const n=Math.round(a*sr),m=Math.round(z*sr);for(let i=0;i<n;i++)d[i]*=i/n;for(let i=0;i<m;i++)d[d.length-1-i]*=i/m};
  const hiss=()=>Math.random()*2-1;
  /* a struck or plucked note: each part is [pitch ratio, loudness, seconds to fade] */
  const struck=(sec,m,parts,atk=.002,extra)=>{const f=hz(m);return{f,b:buf(sec,SR,(d,n,sr)=>{
    for(const[r,a,dec]of parts){const w=TAU*f*r/sr;if(w>2.8)continue;const k=2*Math.cos(w),e1=Math.exp(-1/(dec*sr));let s0=0,s1=Math.sin(w),e=a;for(let i=0;i<n;i++){d[i]+=s0*e;const x=k*s1-s0;s0=s1;s1=x;e*=e1}}
    if(extra)extra(d,n,sr,f);edges(d,sr,atk);level(d)})}};
  /* a real string: a burst of noise going round a short loop */
  const string=(sec,m,bright,keep,body=0)=>{const n0=Math.round(SR/hz(m)+.5),f=SR/(n0-.5);return{f,b:buf(sec,SR,(d,n,sr)=>{
    const r=new Float32Array(n0);let p=0;for(let i=0;i<n0;i++){p+=(hiss()-p)*bright;r[i]=p}
    const k=Math.floor(n0*.22),c=r.slice();for(let i=0;i<n0;i++)r[i]=c[i]-.7*c[(i+k)%n0];
    let j=0;for(let i=0;i<n;i++){const a=r[j],b=r[(j+1)%n0];d[i]=a;r[j]=(a+b)*.5*keep;j=(j+1)%n0}
    if(body){level(d,.7);const w=TAU*f/sr;for(let i=0;i<n;i++)d[i]+=Math.sin(w*i)*body*Math.exp(-i/(sr*.5))}
    edges(d,sr,.001,.05);level(d)})}};
  /* a held note that loops for ever: two seconds long, so every part must repeat exactly in that time */
  const held=(m,parts,o={})=>{const f=Math.round(hz(m)*2)/2,vh=o.vib?.[0]||5,dep=o.vib?f*(2**(o.vib[1]/1200)-1)/vh:0;return{f,b:buf(2,SR,(d,n,sr)=>{
    const ph=new Float64Array(n);for(let i=0;i<n;i++)ph[i]=TAU*f*i/sr+dep*Math.sin(TAU*vh*i/sr);
    for(const dv of o.det||[0])for(const[r,a]of parts){if(f*r>sr*.45||a<.004)continue;const q=Math.random()*TAU,w=TAU*dv*r/sr;for(let i=0;i<n;i++)d[i]+=a*Math.sin(r*ph[i]+w*i+q)}
    if(o.trem)for(let i=0;i<n;i++)d[i]*=1-o.trem*(.5+.5*Math.sin(TAU*5.5*i/sr));
    if(o.air){const x=new Float32Array(n*2);for(let i=0;i<n;i++)x[i]=x[i+n]=hiss();biq(x,'bp',Math.min(f*2.2,8000),1.2,sr);level(d,1);for(let i=0;i<n;i++)d[i]+=x[i+n]*o.air}
    level(d,.8)})}};
  const formant=(f,list)=>{const p=[];for(let k=1;k*f<5200&&k<34;k++){let a=0;for(const[F,w,g]of list)a+=g*Math.exp(-(((k*f-F)/w)**2));p.push([k,a/Math.sqrt(k)])}return p};

  /* ---------- the orchestra: b = notes that get a sample of their own ---------- */
  const INST={
    kal:{b:[60,74,88],g:m=>struck(1.7,m,[[1,1,.6],[2.01,.14,.3],[2.76,.2,.12],[5.4,.1,.05]])},
    box:{b:[72,84,96],g:m=>struck(2.6,m,[[1,1,1.3],[2,.2,.8],[3.01,.3,.5],[5.02,.1,.25],[8.1,.06,.1]])},
    mar:{b:[45,57,69,81],g:m=>struck(1.2,m,[[1,1,.36],[3.93,.3,.1],[9.3,.1,.03]],.002)},
    pno:{b:[36,48,60,72,84],damp:.22,g:m=>struck(3.4,m,[1,2,3,4,5,6,7].map(k=>[k*Math.sqrt(1+.0004*k*k),k**-1.75,(2.7/(1+.42*k))*2**((60-m)/40)]),.004,(d,n,sr)=>{const x=new Float32Array(1800);for(let i=0;i<1800;i++)x[i]=hiss()*Math.exp(-i/300);biq(x,'lp',420,.8,sr);for(let i=0;i<1800;i++)d[i]+=x[i]*.5})},
    gtr:{b:[40,50,60,70],damp:.3,g:m=>string(2.2,m,.5,.9955)},
    bas:{b:[29,36,43],damp:.12,g:m=>string(1.8,m,.16,.993,.75)},
    str:{b:[43,55,67,79],loop:1,a:.45,r:1,g:m=>{const f=hz(m);return held(m,Array.from({length:10},(_,i)=>[i+1,(i+1)**-1.05/(1+((i+1)*f/2300)**2)]),{det:f>400?[-2,0,1.5]:f>180?[-1,0,1]:[-.5,0,.5],vib:[5,5]})}},
    cel:{b:[43,55,67],loop:1,a:.13,r:.3,g:m=>{const f=hz(m);return held(m,Array.from({length:14},(_,i)=>{const k=i+1,F=k*f;return[k,(1/k)*(1+1.6*Math.exp(-(((F-260)/90)**2))+1.1*Math.exp(-(((F-800)/200)**2)))/(1+(F/2600)**2)]}),{vib:[5.5,13]})}},
    flu:{b:[67,79,91],loop:1,a:.05,r:.12,g:m=>held(m,[[1,1],[2,.22],[3,.07],[4,.02]],{vib:[5,14],air:.05})},
    cla:{b:[55,67,79],loop:1,a:.04,r:.1,g:m=>held(m,[[1,1],[2,.05],[3,.5],[4,.03],[5,.24],[7,.12],[9,.05]],{vib:[5,5],air:.012})},
    har:{b:[60,72,84],loop:1,a:.06,r:.14,g:m=>held(m,[[1,1],[2,.75],[3,.5],[4,.42],[5,.22],[6,.18],[8,.08]],{det:[0,1.5],vib:[5,6],trem:.16})},
    trp:{b:[57,67,77],loop:1,a:.035,r:.09,g:m=>held(m,formant(hz(m),[[500,300,.5],[1500,520,1],[2600,600,.5]]),{vib:[5.5,12]})},
    vox:{b:[50,60,70],loop:1,a:.5,r:1.1,g:m=>held(m,formant(hz(m),[[370,170,1],[820,240,.45],[2700,400,.06]]),{det:m<55?[-.5,0,.5]:[-1,0,1.5],vib:[5,10],air:.02})}
  };
  /* ---------- drums and small noises ---------- */
  const R3=32000,noisy=(sec,f,after)=>buf(sec,R3,(d,n,sr)=>{for(let i=0;i<n;i++)d[i]=f(i/sr);after?.(d,sr);edges(d,sr,.0006,.004);level(d)});
  const DR={
    kick:()=>buf(.32,SR,(d,n,sr)=>{let p=0;for(let i=0;i<n;i++){const s=i/sr;p+=TAU*(44+85*Math.exp(-s*34))/sr;d[i]=Math.sin(p)*Math.exp(-s*12)}edges(d,sr,.001);level(d)}),
    tom:()=>buf(.45,SR,(d,n,sr)=>{let p=0;for(let i=0;i<n;i++){const s=i/sr;p+=TAU*(78+50*Math.exp(-s*18))/sr;d[i]=Math.sin(p)*Math.exp(-s*8)}edges(d,sr,.002);level(d)}),
    timp:()=>struck(1.8,38,[[1,1,.7],[1.5,.6,.5],[1.99,.4,.4],[2.44,.25,.3]],.002).b,
    brush:()=>noisy(.2,s=>hiss()*Math.min(1,s*70)*Math.exp(-s*19),(d,sr)=>{biq(d,'bp',3200,.6,sr)}),
    snare:()=>noisy(.18,s=>hiss()*Math.exp(-s*24)+.8*Math.sin(TAU*190*s)*Math.exp(-s*34),(d,sr)=>biq(d,'hp',160,.7,sr)),
    rim:()=>noisy(.07,s=>(Math.sin(TAU*1750*s)+.7*Math.sin(TAU*860*s)+.3*hiss())*Math.exp(-s*95)),
    wood:()=>noisy(.12,s=>(Math.sin(TAU*840*s)+.4*Math.sin(TAU*2100*s))*Math.exp(-s*55)),
    shk:()=>noisy(.08,s=>hiss()*Math.min(1,s*130)*Math.exp(-s*52),(d,sr)=>biq(d,'hp',5200,.7,sr)),
    hat:()=>noisy(.06,s=>hiss()*Math.exp(-s*85),(d,sr)=>biq(d,'hp',7600,.7,sr)),
    tam:()=>noisy(.22,s=>([5300,6700,7900,9100].reduce((a,f)=>a+Math.sin(TAU*f*s),0)*.3+hiss()*.5)*Math.exp(-s*17),(d,sr)=>biq(d,'hp',4200,.7,sr)),
    snap:()=>noisy(.16,s=>hiss()*(Math.exp(-s*60)+(s>.012?Math.exp(-(s-.012)*46):0)),(d,sr)=>biq(d,'bp',2100,1.5,sr)),
    clap:()=>noisy(.24,s=>hiss()*([0,.011,.023].reduce((a,o)=>a+(s>o?Math.exp(-(s-o)*(o>.02?26:140)):0),0)),(d,sr)=>biq(d,'bp',1500,.9,sr)),
    croak:()=>noisy(.3,s=>{const g=.5+.5*Math.sign(Math.sin(TAU*31*s));let a=0;for(let k=1;k<16;k++)a+=Math.sin(TAU*(118-s*60)*k*s)*(Math.exp(-(((k*118-640)/260)**2))+.4*Math.exp(-(((k*118-1300)/240)**2)));return a*(.25+.75*g)*Math.min(1,s*50)*Math.exp(-s*5.5)}),
    drip:()=>buf(.12,SR,(d,n,sr)=>{let p=0;for(let i=0;i<n;i++){const s=i/sr;p+=TAU*(620+5200*s)/sr;d[i]=Math.sin(p)*Math.exp(-s*42)}edges(d,sr,.001);level(d)}),
    crash:()=>noisy(1.6,s=>hiss()*Math.exp(-s*3.2),(d,sr)=>biq(d,'hp',3800,.6,sr)),
    slate:()=>noisy(.34,s=>hiss()*Math.exp(-s*90)*1.6+(Math.sin(TAU*1180*s)+.7*Math.sin(TAU*2460*s))*Math.exp(-s*46)+.25*hiss()*Math.exp(-s*14),(d,sr)=>biq(d,'hp',420,.7,sr)),
    shut:()=>noisy(.16,s=>hiss()*(Math.exp(-s*150)+(s>.075?.8*Math.exp(-(s-.075)*170):0)),(d,sr)=>biq(d,'hp',1500,.8,sr)),
    paper:()=>noisy(.3,s=>hiss()*Math.sin(Math.PI*s/.3)*(.5+.5*Math.sin(s*160)),(d,sr)=>biq(d,'bp',4200,.6,sr)),
    scratch:()=>noisy(.09,s=>hiss()*Math.sin(Math.PI*s/.09),(d,sr)=>biq(d,'bp',5200,1.6,sr)),
    rub:()=>noisy(.16,s=>hiss()*Math.sin(Math.PI*s/.16),(d,sr)=>{biq(d,'bp',900,1.2,sr)}),
    splash:()=>noisy(.6,s=>hiss()*Math.min(1,s*50)*Math.exp(-s*7),(d,sr)=>{biq(d,'bp',1500,.5,sr)}),
    boom:()=>noisy(1.5,s=>hiss()*Math.min(1,s*30)*Math.exp(-s*2.6),(d,sr)=>{biq(d,'lp',150,.8,sr)}),
    tok:()=>noisy(.1,s=>(Math.sin(TAU*2350*s)+.5*Math.sin(TAU*3900*s)+.2*Math.sin(TAU*610*s))*Math.exp(-s*60)),
    squeak:()=>buf(.16,SR,(d,n,sr)=>{let p=0;for(let i=0;i<n;i++){const s=i/sr;p+=TAU*(900+700*Math.sin(s*26)+1500*s)/sr;d[i]=(Math.sin(p)+.3*Math.sin(2*p))*Math.sin(Math.PI*s/.16)}level(d)})
  };
  /* ---------- weather and rooms: long loops ---------- */
  const looped=(sec,sr,make,shape)=>buf(sec,sr,(d,n)=>{const x=new Float32Array(n*2);for(let i=0;i<n;i++)x[i]=x[i+n]=make(i/sr);shape(x,sr);for(let i=0;i<n;i++)d[i]=x[i+n];level(d,.7)});
  const AMB={
    rain:()=>looped(4,SR,()=>hiss(),(d,sr)=>{biq(d,'hp',900,.6,sr);biq(d,'lp',7000,.6,sr)}),
    wind:()=>looped(8,16000,()=>hiss(),(d,sr)=>{biq(d,'bp',420,.8,sr);const n=d.length/2;for(let i=0;i<d.length;i++){const s=(i%n)/n*TAU;d[i]*=.45+.3*Math.sin(s*2)+.25*Math.sin(s*3+1)}}),
    birds:()=>looped(8,SR,s=>{let a=0;for(const[t0,f,k]of[[.4,3300,3],[1.7,4100,5],[3.1,2900,2],[4.6,3700,4],[6.2,4400,6]]){for(let i=0;i<k;i++){const u=s-t0-i*.13;if(u>0&&u<.09)a+=Math.sin(TAU*(f*u+2600*u*u*(i%2?1:-1)))*Math.sin(Math.PI*u/.09)}}return a*.5+hiss()*.012},()=>{}),
    night:()=>looped(6,SR,s=>{const c=(s*2.5)%1,g=c<.45?Math.max(0,Math.sin(c/.45*Math.PI*6)):0,c2=((s+.8)*1.5)%1,g2=c2<.3?Math.max(0,Math.sin(c2/.3*Math.PI*4)):0;return Math.sin(TAU*4300*s)*g*.5+Math.sin(TAU*3650*s)*g2*.3+hiss()*.02},()=>{}),
    cave:()=>looped(6,16000,()=>hiss(),(d,sr)=>{biq(d,'lp',170,.7,sr);level(d,.6);for(const[t0,f]of[[.7,900],[2.9,1240],[4.4,780]])for(const o of[0,6]){let p=0;const a=Math.round((t0+o)*sr);for(let i=0;i<sr*.4&&a+i<d.length;i++){const s=i/sr;p+=TAU*(f+1800*s)/sr;d[a+i]+=.35*Math.sin(p)*Math.exp(-s*22)}}}),
    studio:()=>looped(4,16000,s=>.5*Math.sin(TAU*60*s)+.22*Math.sin(TAU*120*s)+.1*Math.sin(TAU*180*s)+hiss()*.05,()=>{}),
    hush:()=>looped(5,16000,()=>hiss(),(d,sr)=>{biq(d,'bp',700,.5,sr);const n=d.length/2;for(let i=0;i<d.length;i++)d[i]*=.6+.4*Math.sin((i%n)/n*TAU)})
  };
  const vowel=(a,b,c)=>buf(.12,SR,(d,n,sr)=>{const f=132;for(let k=1;k*f<3400;k++){const F=k*f,g=Math.exp(-(((F-a)/110)**2))+.6*Math.exp(-(((F-b)/160)**2))+.22*Math.exp(-(((F-c)/220)**2));for(let i=0;i<n;i++)d[i]+=g*Math.sin(TAU*F*i/sr)}for(let i=0;i<n;i++)d[i]*=Math.sin(Math.PI*Math.min(1,i/n*1.02))**.7;level(d)});

  /* work for the loading screen: a list of small jobs */
  function jobs(){
    const j=[];
    for(const k in INST)for(const m of INST[k].b)j.push(()=>{(S[k]??=[]).push(INST[k].g(m))});
    for(const k in DR)j.push(()=>{D[k]=DR[k]()});
    for(const k in AMB)j.push(()=>{LOOP[k]=AMB[k]()});
    j.push(()=>{for(const v of[[730,1090,2440],[530,1840,2480],[300,2250,2900],[570,840,2410],[320,900,2240]])VOW.push(vowel(...v))});
    return j;
  }

  /* an iPhone keeps web pages quiet while it's switched to silent, unless somebody asks for them */
  function loud(again){try{const s=navigator.audioSession;if(s){if(again)s.type='auto';s.type=save.set.loud?'playback':'ambient'}}catch{}}
  /* ---------- switching on (a browser only allows this after a tap or a key press) ---------- */
  /* iPhones have a fault. After a visit to another app, the sound system that a page had says it's running and plays nothing, and waking it
     outside a touch can jam it for good (bugs.webkit.org 276016, 276687, 283419). So a phone never has to wake anything. When somebody leaves,
     the whole thing is switched off and thrown away. At the first real touch afterwards (tap) it's built again from nothing, a moment of
     silence opens the speaker, and it's stopped and started once more before the first note. If its clock still stands still,
     the next touch tries again. gone: there's nothing left that works. dull: a timer or a call made a noise over it, so nudge it. */
  const AC=window.AudioContext||window.webkitAudioContext,PHONE=/iP(hone|ad|od)|Android/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;
  let gone=0,born=-1e9,tries=0,late=0,seenAt=0,seenT=0,okAt=0,nothing=null,rate=48000,made=0,dull=0;
  try{navigator.audioSession?.addEventListener?.('statechange',()=>{if(navigator.audioSession.state=='interrupted')dull=1})}catch{}
  function drop(){
    const old=ac;gone=1;seenAt=0;if(!old)return;want=cur?{n:cur.name,k:cur.k}:want;cur=null;ac=null;for(const k in lastAt)delete lastAt[k];for(const a in ambs)ambs[a]={v:ambs[a].v};
    try{old.close()?.catch?.(()=>{})}catch{}
  }
  function breathe(){
    /* a file with nothing in it, at the speed that the speaker already runs at, or the phone would change that for everybody */
    try{if(!nothing){const n=Math.round(rate*.2)*2,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');w(8,'WAVEfmt ');w(36,'data');for(const[o,x]of[[4,36+n],[16,16],[24,rate],[28,rate*2],[40,n]])v.setUint32(o,x,true);for(const[o,x]of[[20,1],[22,1],[32,2],[34,16]])v.setUint16(o,x,true);
        let s='';for(let i=0;i<b.length;i+=4096)s+=String.fromCharCode(...b.subarray(i,i+4096));nothing=new Audio('data:audio/wav;base64,'+btoa(s));nothing.playsInline=true}
      nothing.currentTime=0;nothing.play()?.catch?.(()=>{})}catch{}
  }
  function nudge(c){const again=()=>{if(c==ac&&c.state!='running')c.resume()?.catch?.(()=>{})};try{c.suspend().then(again,again)}catch{}setTimeout(again,260);setTimeout(again,900)}
  /* watch a new one until its clock moves, and then (kick) stop it and start it again */
  function settle(c,n,kick){setTimeout(()=>{if(c!=ac||document.hidden)return;
    if(c.state!='running'||!(c.currentTime>0)){if(n<25)settle(c,n+1,kick);return}
    if(kick)nudge(c)},n?80:100)}
  /* is time still passing in there? */
  function health(){
    const p=performance.now();if(!ac||document.hidden||ac.startRendering){seenAt=0;return}
    if(ac.state!='closed'&&(!seenAt||ac.currentTime!=seenT)){gone=0;if(!seenAt)okAt=p;else if(p-okAt>2500)tries=0;seenAt=p;seenT=ac.currentTime;return}
    if(ac.state=='closed'||p-seenAt>(seenT?1000:2600)){okAt=p;if(PHONE)drop();else gone=1}
  }
  function start(ctx,tap){
    if(gone&&(!tap||performance.now()-born<Math.min(8,tries*tries*.5)*1000))return;
    if(gone)drop();
    if(ac){if(ac.state!='running'){if(tap||!PHONE)ac.resume?.()?.catch?.(()=>{gone=1})}else if(tap&&dull&&performance.now()-born>1500){dull=0;nudge(ac)}return}
    const again=late=gone;loud(again);if(again)breathe();try{ac=ctx||new AC({latencyHint:'interactive'})}catch{return}
    gone=dull=seenAt=0;born=performance.now();made++;rate=ac.sampleRate;
    const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;comp.knee.value=10;comp.connect(ac.destination);
    out=G(.95,comp);duckG=G(1,out);dipG=G(1,duckG);lowG=G(1,out);mus=G(vol.music,dipG);sfx=G(vol.sfx,lowG);vox=G(vol.vox,out);amb=G(vol.sfx,dipG);
    const c=ac.createConvolver(),n=Math.round(ac.sampleRate*2.1),ir=ac.createBuffer(2,n,ac.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let p=0;for(let i=0;i<n;i++){const s=i/ac.sampleRate,k=.55*Math.exp(-s*1.1)+.03;p+=(hiss()-p)*k;d[i]=p*Math.exp(-s*3.1)*(s<.012?s/.012:1)}}
    c.buffer=ir;const back=G(.9,out);c.connect(back);rev=G(1,c);
    if(want){const w=want;want=null;track(w.n,w.k,0)}
    for(const a in ambs)if(ambs[a].v){const v=ambs[a].v;ambs[a]={v:0};ambient(a,v)}
    late=0;if(ac.startRendering)return;ac.resume()?.catch?.(()=>{});if(PHONE)try{const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,rate);s.connect(ac.destination);s.start()}catch{}if(again)settle(ac,0,tries++%2==0);
  }
  const on=()=>ac&&ac.state=='running'||ac&&ac.startRendering;
  const now=()=>ac.currentTime;

  function play(name,m,when,dur,v,dest){
    const I=INST[name],a=S[name];if(!a||!ac)return;
    const f=hz(m);let s=a[0];for(const x of a)if(Math.abs(Math.log2(f/x.f))<Math.abs(Math.log2(f/s.f)))s=x;
    const src=ac.createBufferSource(),g=ac.createGain();src.buffer=s.b;src.playbackRate.value=f/s.f;src.connect(g);g.connect(dest);
    if(I.loop){const at=Math.min(I.a,dur*.6);src.loop=true;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(v,when+at);g.gain.setTargetAtTime(0,when+Math.max(at,dur-I.a*.2),I.r/3);src.start(when,Math.random()*1.4);src.stop(when+dur+I.r*1.7)}
    else{g.gain.setValueAtTime(v,when);src.start(when);if(I.damp&&dur){g.gain.setTargetAtTime(0,when+dur,I.damp/2);src.stop(when+dur+I.damp*4)}}
  }
  function hit(name,when,v,dest,rate=1){if(!D[name]||!ac)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=D[name];s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(dest);s.start(when)}

  /* ---------- music ---------- */
  const TH=[0,.14,.34,.56,.8];                       // how grown the garden must be before each layer joins in
  const swing=(b,s=.5)=>{const i=Math.floor(b+1e-6),f=b-i;return i+(f<.5?f*2*s:s+(f-.5)*2*(1-s))};
  function track(name,k=.2,fade=1.2){
    if(!ac){want=name?{n:name,k}:null;return}
    if(cur&&cur.name==name){grow(k);return}
    if(cur){const c=cur;c.bus.gain.setTargetAtTime(0,now(),Math.max(.02,fade/3));setTimeout(()=>c.bus.disconnect(),fade*1600+600)}
    cur=null;const tr=TRACKS[name];if(!tr)return;
    const bus=ac.createGain();bus.gain.value=(tr.v||1)*.46;bus.connect(mus);
    cur={name,tr,bus,k:-1,t0:now()+(late?.35:.15),parts:tr.parts.map(p=>{
      const g=ac.createGain();g.gain.value=0;let o=g;
      if(p.p&&ac.createStereoPanner){const pan=ac.createStereoPanner();pan.pan.value=p.p;g.connect(pan);o=pan}
      o.connect(bus);if(p.r){const s=ac.createGain();s.gain.value=p.r;o.connect(s);s.connect(rev)}
      return{p,g,i:0,loop:0,v:0}})};
    grow(k,1);
  }
  function grow(k,fast){
    if(!cur){if(want)want.k=k;return}
    if(Math.abs(k-cur.k)<.02&&!fast)return;cur.k=k;
    for(const q of cur.parts){const on=k>=TH[q.p.l||0]&&!(q.p.until!=null&&k>=q.p.until),v=on?q.p.v:0;if(v!=q.v){q.v=v;q.g.gain.setTargetAtTime(v,now(),fast?.02:v?1.1:.5)}}
  }
  function tick(){
    health();if(!cur||!on())return;
    const n=now(),spb=60/cur.tr.bpm;
    for(const q of cur.parts){const P=q.p;
      for(let guard=0;guard<400;guard++){
        const e=P.ev[q.i],when=cur.t0+swing(q.loop*P.len+e.b,cur.tr.swing)*spb;
        if(when>n+.3)break;
        if(when>n-.04&&q.v){const v=e.v*(.92+Math.random()*.14),w=Math.max(n,when+(P.d?0:Math.random()*.007));if(P.d)hit(P.d,w,v,q.g,P.rate||1);else for(const m of e.n)play(P.i,m,w,e.d*spb,v/Math.sqrt(e.n.length),q.g)}
        if(++q.i>=P.ev.length){q.i=0;q.loop++}
      }}
  }
  /* which chord is sounding, so that hearts can sing along with it */
  function chord(){
    if(!cur||!ac)return[0,4,7];
    const c=cur.tr.ch,total=c.reduce((a,x)=>a+x.d,0);let b=((now()-cur.t0)*cur.tr.bpm/60)%total;
    for(const x of c){if(b<x.d)return x.pc;b-=x.d}return c[0].pc;
  }
  function chordNote(i,low=72){const pc=chord().map(x=>((x%12)+12)%12),a=[];for(let m=low;a.length<=i;m++)if(pc.includes(m%12))a.push(m);return a[i]}

  /* ---------- effects ---------- */
  function syn(o){
    if(!on())return;const n=now()+(o.at||0),g=ac.createGain(),s=ac.createOscillator();s.type=o.t||'triangle';
    s.frequency.setValueAtTime(o.f,n);s.frequency.exponentialRampToValueAtTime(o.f2||o.f,n+o.d);
    g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(o.v,n+Math.min(.012,o.d*.2));g.gain.exponentialRampToValueAtTime(.0004,n+o.d);
    s.connect(g);g.connect(sfx);if(o.r){const e=ac.createGain();e.gain.value=o.r;g.connect(e);e.connect(rev)}s.start(n);s.stop(n+o.d+.03);
  }
  const wet=(v=.35)=>{const g=ac.createGain();g.gain.value=1;g.connect(sfx);const e=ac.createGain();e.gain.value=v;g.connect(e);e.connect(rev);setTimeout(()=>g.disconnect(),5000);return g};
  const every=(k,s)=>{if(!on())return false;const n=now();if(n-(lastAt[k]||-9)<s)return false;lastAt[k]=n;return true};
  const drum=(n,v,rate=1,at=0)=>{if(on())hit(n,now()+at,v,sfx,rate)};
  const F={
    jump(){syn({t:'sine',f:270,f2:520,d:.12,v:.07});drum('shk',.03,.6)},
    land(){if(every('land',.09))drum('kick',.12,1.4)},
    boost(){drum('brush',.08,1.3);syn({t:'sine',f:300,f2:760,d:.2,v:.07})},
    /* four beats, a bass line, and a little tune that belongs to the color */
    dance(h){
      if(!on())return;const o=wet(.4),b=.325,i=Math.max(0,HUES.indexOf(h)),T=[[0,2,4,5],[4,5,4,6],[0,4,2,6],[0,0,3,0],[6,4,2,1],[2,4,6,8],[0,2,4,7]][i],I=['mar','cla','trp','pno','vox','mar','flu'][i];
      for(let k=0;k<4;k++){drum('kick',.5,1,k*b);drum('clap',.26,1,k*b+b/2);drum('shk',.12,1,k*b+b*.25);drum('shk',.12,1,k*b+b*.75);play('bas',chordNote(0,36)+(k==3?7:0),now()+k*b,b*.8,.55,o);play(I,chordNote(T[k],67),now()+k*b,b*.6,.34,o);play(I,chordNote(T[k]+1,67),now()+k*b+b*.5,b*.4,.2,o)}drum('tam',.2,1,b*3.4)},
    /* two and a half bars that somebody left in a drawer in 1967 */
    groove(){
      if(!on())return;const o=wet(.3),b=60/118,n=now()+.02;for(let k=0;k<7;k++){drum('kick',.55,1,k*b);if(k%2)drum('snare',.34,1.15,k*b);drum('tam',.2,1,k*b+b/2);for(let j=0;j<4;j++)drum('hat',j%2?.12:.2,1,k*b+j*b/4);if(k%4==2)drum('kick',.4,1,k*b+b*.75)}
      const B=[0,0,12,10,7,0,3,5,0,0,12,10,7,5,3,0];B.forEach((m,i)=>i*b*.5<3.4&&play('bas',40+m,n+i*b/2,b*.42,.62,o));[[0,[64,67,70]],[1.5,[64,67,70]],[2,[69,72,76]],[3.5,[69,72,76]],[4,[64,67,70]],[5.5,[62,66,69]],[6,[64,68,71]]].forEach(([t0,c])=>c.forEach(m=>{play('har',m,n+t0*b,b*.4,.15,o);play('gtr',m+12,n+t0*b,b*.3,.2,o)}));[76,79,81,83,86,88].forEach((m,i)=>play('trp',m,n+(4+i*.33)*b,b*.3,.16,o));play('vox',64,n+.1,2.6,.12,o)},
    whack(){drum('wood',.4,.8);drum('paper',.3,1.3);if(on())play('mar',chordNote(Math.random()*4|0,55),now(),0,.14,wet(.1))},
    drum(n=0){drum('tom',.6,.8+n*.09);drum('kick',.4,1.3);if(on())play('mar',chordNote(n,55),now(),0,.4,wet(.4))},
    record(n=0){drum('scratch',.4,1.4);if(!on())return;const o=wet(.35);[0,2,4,2,5,4].forEach((m,i)=>play('cla',chordNote(m+n,60),now()+.1+i*.13,.1,.2,o));for(let i=0;i<6;i++)drum(i%2?'hat':'shk',.14,1,.1+i*.13)},
    flap(n=0){drum('brush',.05,1.6);if(on()&&n%4==0)play('flu',chordNote([0,2,4,5,6,5,3,1][n/2%8],62),now(),.18,.07,wet(.7))},
    fairy(){if(!on())return;const o=wet(.7);drum('brush',.2,1.2);for(let i=0;i<5;i++)play('flu',chordNote(i,62),now()+i*.07,.12,.07,o);play('vox',chordNote(2,60),now()+.1,1.3,.13,o)},
    cloud(){syn({t:'sine',f:210,f2:620,d:.34,v:.13});drum('brush',.2,.7);if(on())play('flu',chordNote(4,67),now()+.03,.2,.09,wet(.6))},
    /* somebody losing something, one after another */
    lost(n){if(!on())return;const o=wet(.8);play('flu',chordNote(8-n,57),now(),.24,.13,o);drum('brush',.2,1.2)},
    bonk(k=1){drum('tom',.3*k,1.7);drum('wood',.2*k,.9)},
    hop(n){syn({t:'sine',f:300+n*24,f2:620+n*40,d:.16,v:.1});if(on())play('vox',chordNote(Math.min(6,n+1),60),now(),.25,.09,wet(.7))},
    /* the encore: the audience keeps time, and somebody plays the tune */
    tune(m){if(!on())return;const o=wet(.5);play('pno',m,now(),.5,.5,o);play('str',m-12,now(),.5,.08,o)},
    beat(b){const r=[48,45,41,43][(Math.max(0,b)>>2)%4];if(b%2==0){drum('kick',.55);if(on()&&b>=0)play('bas',r-12,now(),.4,.5,wet(.1))}else{drum('clap',.4);if(on()&&b>=0)for(const k of[0,4,7])play('str',r+12+(k==4&&r==45?3:k),now(),.3,.05,wet(.4))}},
    star(n){if(!on())return;const o=wet(.6),k=[0,2,4,5,7,6,8,9][n%8];play('pno',chordNote(k,60),now(),.5,.24,o);play('vox',chordNote(k,52),now(),.7,.08,o)},
    key(n){if(!on())return;const o=wet(.5);play('pno',chordNote(n%14,55),now(),.3,.4,o)},
    baa(n){for(let i=0;i<6;i++)syn({t:'sawtooth',f:i%2?330:300,f2:i%2?310:290,d:.07,v:.045,at:i*.055});if(on())play('cla',chordNote(n%9,60),now(),.2,.2,wet(.5))},
    halo(n){if(!on())return;const o=wet(.8);[0,2,4].forEach((i,j)=>play('flu',chordNote(i+n*2,60),now()+j*.07,.2,.1,o));play('vox',chordNote(n+2,60),now(),.9,.2,o)},
    yawn(){syn({t:'sine',f:300,f2:470,d:.4,v:.07});syn({t:'sine',f:470,f2:190,d:.7,v:.07,at:.4})},
    boing(){syn({t:'triangle',f:120,f2:520,d:.3,v:.16});drum('timp',.5,1.2)},
    small(k){syn({t:'sine',f:300+900*k,f2:180+520*k,d:.13,v:.13});syn({t:'triangle',f:900*k+400,f2:1500*k+500,d:.09,v:.05,at:.03})},
    big(n){syn({t:'sawtooth',f:90+n*26,f2:180+n*60,d:.24,v:.05});syn({t:'sine',f:140+n*50,f2:300+n*130,d:.22,v:.15});if(on())play('trp',chordNote(n,55),now(),.12,.12,wet(.5))},
    plink(n){if(!on())return;const o=wet(.8);play('mar',chordNote(Math.min(9,n+1),60),now(),0,.18,o);drum('drip',.3,.9+n*.05)},
    pop(){syn({t:'sine',f:520,f2:1500,d:.07,v:.16});syn({t:'sine',f:900,f2:300,d:.1,v:.07,at:.05});drum('drip',.3,1.6)},
    no(){syn({t:'triangle',f:240,f2:170,d:.13,v:.1});syn({t:'triangle',f:200,f2:140,d:.16,v:.1,at:.12})},
    dive(){syn({t:'sine',f:640,f2:180,d:.17,v:.08});drum('brush',.2,.6)},
    crack(){drum('wood',.4,.6);drum('snare',.22,.7);drum('rim',.2,.6,.04)},
    glow(){if(!on())return;const o=wet(.6);play('vox',chordNote(2,60),now(),.6,.12,o);play('str',chordNote(0,60),now(),.9,.06,o)},
    /* a soft pop that climbs a little. There are hundreds of these, so it stays quiet, and quieter still in a crowd */
    heart(i){if(!on())return;const f=hz(chordNote(Math.min(i,5),60)),many=now()-(lastAt.crowd||-9)<.2;lastAt.crowd=now();syn({t:'sine',f:f*.82,f2:f,d:.085,v:many?.035:.075})},
    gold(){if(!on())return;const o=wet(.5);[0,2,4].forEach((i,j)=>play('pno',chordNote(i,60),now()+j*.08,.5,.18,o));play('vox',chordNote(0,60),now(),1,.11,o)},
    reel(){for(let i=0;i<14;i++)drum('rim',.12,1.5+i*.02,i*.055);if(on()){const o=wet(.5);[0,2,3].forEach((i,j)=>play('pno',chordNote(i,60),now()+.75+j*.12,1.6,.34,o))}},
    award(){if(!on())return;const o=wet(.4);[60,64,67].forEach((m,i)=>play('cla',m,now()+i*.12,i==2?.45:.09,.1,o));play('str',55,now(),.7,.05,o)},
    hurt(){syn({t:'sawtooth',f:310,f2:80,d:.3,v:.1});drum('snare',.24,.8)},
    lose(){syn({f:420,f2:110,d:.6,v:.13});syn({f:300,f2:80,d:.7,v:.09,at:.1})},
    slate(){drum('slate',.7)},
    stomp(i=0){drum('tom',.34,1.5);syn({f:230*(1+i*.12),f2:640*(1+i*.12),d:.14,v:.09})},
    spring(){syn({t:'sine',f:170,f2:760,d:.28,v:.16});syn({t:'triangle',f:340,f2:1100,d:.22,v:.05,at:.03})},
    croak(){drum('croak',.5,.9+Math.random()*.25);syn({t:'sine',f:190,f2:680,d:.24,v:.1})},
    bite(){drum('wood',.22,1.3);if(on())play('gtr',chordNote(2,60),now(),.12,.2,wet(.4))},
    fling(){syn({t:'sine',f:300,f2:1250,d:.24,v:.09});drum('brush',.2,.7)},
    bloom(){drum('paper',.018+Math.random()*.01,1.5+Math.random()*.6)},
    comb(){if(!on())return;const o=wet(.3);[0,2,4].forEach((i,j)=>play('mar',chordNote(i,55),now()+j*.045,0,.24,o));drum('wood',.24)},
    splash(v=1){drum('splash',.34*v);drum('drip',.16*v,.7,.12)},
    drip(){drum('drip',.12,.8+Math.random()*.6)},
    tick(){drum('rim',.13,1.3)},
    ui(){if(on())play('mar',67,now(),0,.15,wet(.15))},
    save(){drum('paper',.12,1.1)},
    flip(){if(every('flip',.05)){drum('clap',.2,1.4);drum('wood',.22,.8,.03)}},
    scratch(){if(every('scr',.045))drum('scratch',.09,.8+Math.random()*.7)},
    rub(){if(every('rub',.1))drum('rub',.18,.7+Math.random()*.5)},
    tok(){drum('tok',.3)},squeak(){if(every('sq',.12))drum('squeak',.1,.9+Math.random()*.4)},
    applause(n=26){for(let i=0;i<n;i++)drum('clap',.035+Math.random()*.06,.8+Math.random()*.6,Math.random()*(.5+n*.03))},
    door(){drum('wood',.5,.42);drum('boom',.3,1.7,.03);drum('tok',.12,.5,.16)},tread(){drum('wood',.16,.5);drum('kick',.14,1.2)},
    shut(){drum('shut',.4)},paper(){drum('paper',.3)},
    boom(){drum('boom',.7)},slam(){drum('timp',.8);drum('boom',.6,1.5);drum('snare',.25,.6)},
    ride(){syn({t:'sine',f:330,f2:495,d:.2,v:.08})},
    power(){if(!on())return;const o=wet(.5);[0,2].forEach((i,j)=>play('flu',chordNote(i,65),now()+j*.09,.14,.1,o))},
    win(){if(!on())return;const o=wet(.6);[48,60,64,67,72].forEach((m,i)=>play('pno',m,now()+i*.09,1,.2,o));play('str',60,now(),1.8,.09,o);play('str',67,now(),1.8,.09,o);drum('tam',.12,1,.6)},
    /* one note for every step up, and none for standing still */
    rise(k){if(!on())return;const n=Math.min(9,k*9|0);if(n==lastAt.step&&now()-(lastAt.stepT||0)<1.5)return;lastAt.step=n;lastAt.stepT=now();play('mar',chordNote(n,55),now(),0,.15,wet(.4))}
  };
  /* nothing may ever pile up: the same sound has to wait this many seconds before it can be heard again */
  const GAP={heart:.1,bloom:2.6,splash:.35,award:6,power:2.5,save:4,gold:1,glow:.9,fairy:1.5,win:2,crack:.14,small:.1,big:.1,spring:.1,paper:.14,star:.09,pop:.1,stomp:.08,comb:.2,croak:.25,scratch:.3,rub:.42,reel:1,boom:.5,slam:.5,no:.25,hurt:.3,lose:.4,tick:.08,drip:.1,boost:.1,dive:.2,plink:.08,hop:.08,flap:.26,rise:.12,land:.12,jump:.12,comb:.3};
  /* and the music steps back for a big moment: how far down, and for how many seconds */
  const BIG={win:[.02,4.6],groove:[.02,3.7],award:[.25,1.5],gold:[.35,1],power:[.5,.6],reel:[.2,2.3],applause:[.3,1.8],boom:[.35,1],slam:[.3,1.3],slate:[.4,.5],lose:[.35,1.1],hurt:[.55,.35],fairy:[.45,1],record:[.3,1.1],drum:[.6,.4],glow:[.55,.9],halo:[.55,.6]};
  let dipTo=0;
  const dip=(v,s)=>{if(!ac)return;const n=now(),end=n+s;if(end<dipTo&&v>=.3)return;dipTo=Math.max(dipTo,end);dipG.gain.cancelScheduledValues(n);dipG.gain.setTargetAtTime(v,n,.05);dipG.gain.setTargetAtTime(1,dipTo,.55)};
  for(const k in F){const f=F[k],g=GAP[k]??.06,b=BIG[k];F[k]=(...z)=>{if(every('fx '+k,g)){if(b)dip(...b);f(...z)}}}
  /* ---------- background sound of a place ---------- */
  function ambient(name,v){
    const a=ambs[name]??={v:0};if(a.v==v)return;a.v=v;if(!ac)return;
    if(!a.src&&v){a.src=ac.createBufferSource();a.src.buffer=LOOP[name];a.src.loop=true;a.g=ac.createGain();a.g.gain.value=0;a.src.connect(a.g);a.g.connect(amb);a.src.start()}
    if(a.g){a.g.gain.setTargetAtTime(v,now(),.5);if(!v){const s=a.src,g=a.g;a.src=a.g=null;setTimeout(()=>{try{s.stop();g.disconnect()}catch{}},2500)}}
  }
  const place=o=>{for(const k in ambs)if(!o[k])ambient(k,0);for(const k in o)ambient(k,o[k])};
  /* made-up speech, one small sound for each few letters */
  function mumble(ch,pitch=1){if(!on()||!VOW.length)return;const i='aeiou'.indexOf(ch),s=ac.createBufferSource(),g=ac.createGain();s.buffer=VOW[i<0?ch.charCodeAt(0)%5:i];s.playbackRate.value=pitch*(.92+Math.random()*.2);g.gain.value=.2;s.connect(g);g.connect(vox);s.start()}
  /* somebody who really talks: a recording from the voice folder. Fetched once and kept small, and only unpacked when he says it */
  const clips={};
  const bring=f=>clips[f]??=fetch('voice/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete clips[f];return null});
  const fetchClip=f=>bring(f).then(b=>b&&new Promise((ok,no)=>ac.decodeAudioData(b.slice(0),ok,no))).catch(()=>null);
  function talk(f){
    if(!on())return null;const my=ac,o={t0:null,over:0,bad:0,at:()=>my!=ac?(o.over=1,999):o.t0==null?-1:ac.currentTime-o.t0,stop(fade=.05){if(o.dead)return;o.dead=o.over=1;if(o.g&&my==ac){o.g.gain.setTargetAtTime(0,now(),fade/3);const s=o.s;setTimeout(()=>{try{s.stop();o.g.disconnect()}catch{}},fade*1000+80)}}};
    fetchClip(f).then(b=>{if(o.dead)return;if(my!=ac){o.over=1;return}if(!b){o.bad=1;return}const s=o.s=ac.createBufferSource(),g=o.g=ac.createGain();s.buffer=b;g.gain.value=1.25;s.connect(g);g.connect(vox);const e=ac.createGain();e.gain.value=.07;g.connect(e);e.connect(rev);s.onended=()=>{o.over=1};o.t0=ac.currentTime+.02;s.start(o.t0)});return o;
  }
  let wave=0;const readAhead=fs=>{const w=++wave,q=[...fs];for(const f in clips)if(!fs.includes(f))delete clips[f];/* the last scene's */const next=()=>w==wave&&q.length?bring(q.shift()).then(next):0;for(let k=0;k<3;k++)next()};
  function volume(k,v){vol[k]=v;if(!ac)return;const g={music:mus,sfx,vox}[k];g?.gain.setTargetAtTime(v,now(),.04);if(k=='sfx')amb.gain.setTargetAtTime(v,now(),.04)}
  return{jobs,start,track,grow,tick,place,ambient,mumble,talk,readAhead,volume,fx:F,play,hit,
    /* while he talks, the music goes down to a whisper and everything else steps back */
    duck(d){if(!ac)return;duckG.gain.setTargetAtTime(d?.13:1,now(),d?.09:.7);lowG.gain.setTargetAtTime(d?.42:1,now(),d?.09:.4)},
    /* leaving (1) and coming back (0). A computer simply carries on where it was */
    sleep(z){if(ac?.startRendering)return;if(z)tries=0;if(PHONE){if(z)drop();return}if(ac)try{(z?ac.suspend():ac.resume())?.catch?.(()=>{gone=1})}catch{gone=1}},
    /* 2: nothing until somebody touches the screen, 1: only just switched on */
    get waiting(){return gone&&!ac?2:ac&&!on()&&performance.now()-born<1500?1:0},phone:PHONE,
    /* something may have made a noise over it */
    dull(){dull=1},
    /* for somebody who can't see the phone that stays silent */
    get report(){const s=navigator.audioSession;return[ac?ac.state+' '+ac.currentTime.toFixed(1)+' s':'off','start '+made,rate+' Hz',s?s.type+' '+s.state:'no session'].join(', ')},
    get ctx(){return ac},get name(){return cur?.name},get level(){return cur?.k||0},get ready(){return !!ac}};
})();
