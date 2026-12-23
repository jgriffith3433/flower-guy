'use strict';
/* Flower Guy: the music. One tune (THEME) runs through the whole game:
   whistled in the meadow, a waltz in the rain, slow at sunset, in a minor key underground,
   jazz in the studio, a lone piano on the unfinished page, and backwards at the mirror.

   Notes are written  pitch:beats  and the length carries on until it changes.  _ is a rest.
   Layers (l) join in one after another as the garden grows. */
const TRACKS=(()=>{
  const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},SH={'':0,'#':1,b:-1};
  const note=s=>{const m=/^([A-G])([#b]?)(-?\d)$/.exec(s);if(!m)throw Error('note '+s);return 12*(+m[3]+1)+PC[m[1]]+SH[m[2]]};
  const KIND={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],6:[0,4,7,9],m6:[0,3,7,9],add9:[0,2,4,7],m9:[0,2,3,7,10],maj9:[0,2,4,7,11],sus4:[0,5,7],'7sus4':[0,5,7,10],m7b5:[0,3,6,10],dim:[0,3,6]};
  /* a chord progression: names, each with an optional length in beats */
  const prog=(s,beats=4)=>s.trim().split(/\s+/).filter(x=>x!='|').map(x=>{
    const[a,d]=x.split(':'),m=/^([A-G])([#b]?)([^\/]*)(?:\/([A-G])([#b]?))?$/.exec(a),k=KIND[m[3]];if(!k)throw Error('chord '+x);
    const r=PC[m[1]]+SH[m[2]];return{r,k,pc:k.map(i=>r+i),low:m[4]?PC[m[4]]+SH[m[5]]:r,d:d?+d:beats}});
  const len=pr=>pr.reduce((a,c)=>a+c.d,0);
  /* a written tune */
  const mel=(s,tr=0,v=1)=>{let b=0,d=1;const ev=[];for(const w of s.trim().split(/\s+/)){if(w=='|')continue;const[n,x]=w.split(':');if(x)d=+x;if(n!='_')ev.push({b,d:d*.94,n:n.split('+').map(q=>note(q)+tr),v});b+=d}return{len:b,ev}};
  /* broken chords: numbers count up through the notes of each chord, null is a rest */
  const arp=(pr,pat,st,low,v=1)=>{let b=0;const ev=[];for(const c of pr){let r=c.r;while(r<low)r+=12;while(r>=low+12)r-=12;
    for(let i=0,j=0;i<c.d-1e-6;i+=st,j++){const x=pat[j%pat.length];if(x==null)continue;const n=c.k.length;ev.push({b:b+i,d:st*1.6,n:[r+c.k[x%n]+12*Math.floor(x/n)],v:v*(j%4?.82:1)})}b+=c.d}return{len:b,ev}};
  /* held chords that move as little as possible from one to the next */
  const pads=(pr,mid,n=3,cut=1,at=0)=>{let b=0,prev=null;const ev=[];for(const c of pr){
    const pcs=c.pc.map(x=>((x%12)+12)%12),cand=[];for(let m=mid-9;m<=mid+9;m++)if(pcs.includes(((m%12)+12)%12))cand.push(m);
    let best=null,bs=1e9;const go=(i,a)=>{if(a.length==n){let s=new Set(a.map(m=>m%12)).size<Math.min(n,pcs.length)?30:0;s+=prev?a.reduce((q,m,j)=>q+Math.abs(m-prev[j]),0):a.reduce((q,m)=>q+Math.abs(m-mid),0);if(s<bs){bs=s;best=a}return}for(let j=i;j<cand.length;j++)go(j+1,[...a,cand[j]])};go(0,[]);
    prev=best;ev.push({b:b+at,d:(c.d-at)*cut,n:best,v:1});b+=c.d}return{len:b,ev}};
  /* short chords on given beats */
  const comp=(pr,beats,mid,d=.3,n=3)=>{const p=pads(pr,mid,n);const ev=[];let b=0;pr.forEach((c,i)=>{for(const x of beats)if(x<c.d)ev.push({b:b+x,d,n:p.ev[i].n,v:1});b+=c.d});return{len:b,ev}};
  /* bass: [when, which note of the chord (0 root, 1 fifth, 2 octave, 3 third), length] */
  const bass=(pr,pat,low=28)=>{let b=0;const ev=[];for(const c of pr){let r=c.low;while(r<low)r+=12;while(r>=low+12)r-=12;const t=[0,7,12,c.k.includes(3)?3:4];if(c.k.includes(6)&&!c.k.includes(7))t[1]=6;
    for(const[x,k,d,v=1]of pat)if(x<c.d)ev.push({b:b+x,d:Math.min(d,c.d-x),n:[r+t[k]],v});b+=c.d}return{len:b,ev}};
  /* walking bass: root, third, fifth, then a step towards the next root */
  const walk=(pr,low=33)=>{let b=0;const ev=[],root=c=>{let r=c.low;while(r<low)r+=12;while(r>=low+12)r-=12;return r};pr.forEach((c,i)=>{const r=root(c),x=root(pr[(i+1)%pr.length]),t=c.k.includes(3)?3:4,f=c.k.includes(6)&&!c.k.includes(7)?6:7;
    const up=i%2,line=[r,up?r+t:r+f,up?r+f:r+t,x+(x>r?-1:1)];for(let j=0;j<c.d;j++)ev.push({b:b+j,d:.9,n:[line[j%4]],v:j%2?.9:1});b+=c.d});return{len:b,ev}};
  /* drums: x loud, o soft, . silent */
  const beat=(s,st=.25)=>{const a=s.replace(/[\s|]/g,''),ev=[];[...a].forEach((c,i)=>{if(c!='.')ev.push({b:i*st,d:st,n:[60],v:c=='x'?1:.5})});return{len:a.length*st,ev}};
  const up=(m,n)=>({len:m.len,ev:m.ev.map(e=>({...e,n:e.n.map(x=>x+n)}))});
  const join=(...a)=>{let b=0;const ev=[];for(const m of a){for(const e of m.ev)ev.push({...e,b:e.b+b});b+=m.len}return{len:b,ev}};
  const rest=n=>({len:n,ev:[]});
  const late=(m,b)=>({len:m.len,ev:m.ev.map(e=>({...e,b:(e.b+b)%m.len})).sort((x,y)=>x.b-y.b)});
  /* overall balance between the instruments, measured one at a time */
  const BAL={bas:.62,flu:1.5,cla:1.6,har:2.1,trp:1.45,str:1.4,vox:1.25,cel:1.5,gtr:1.4,kal:1.25,mar:1.15,box:1.1,pno:1,shk:1.9,tam:2.4,hat:1.7,brush:1.6,snap:1.4,croak:1.9,drip:2,rim:1.8,wood:1.7,kick:.95,tom:1.1,timp:1,snare:1.4,clap:1.4,crash:1.3};
  const T_=(bpm,ch,parts,o={})=>({bpm,ch:prog(ch,o.beats||4),swing:o.swing||.5,v:o.v||1,parts:parts.map(p=>{if(!p.ev.length)throw Error('empty part');return{...p,v:p.v*(BAL[p.i||p.d]||1)}})});

  /* ---------- the tune ---------- */
  const THEME='G4:1 A4:.5 C5 E5:2 | D5:1 C5:.5 A4 G4:2 | F4:1 A4:.5 C5 D5:2 | B4:1 D5:.5 B4 G4:2 | G4:1 A4:.5 C5 E5:2 | D5:1 E5:.5 D5 C5:2 | A4:1 C5 B4 G4 | C5:3 _:1';
  const BRIDGE='A4:1 C5:.5 A4 C5:2 | G4:1 C5:.5 D5 E5:2 | D5:1 F5:.5 E5 D5:1 A4 | B4:1 D5 G4:2 | A4:1 C5:.5 A4 F5:2 | E5:1 D5:.5 C5 G4:2 | A4:1 D5 F#5 D5 | G5:1 F5:.5 E5 D5:2';
  const CA='C Am F G C Am F:2 G:2 C',CB='F C Dm G F C D7 G';
  const out={},ch_='F Dm Bb C F Dm Bb:2 C:2 F';

  out.title=T_(76,CA,[
    {i:'box',l:0,v:.2,r:.6,...mel(THEME,12)},
    {i:'str',l:0,v:.07,r:.4,...pads(prog(CA),60)},
    {i:'kal',l:1,v:.13,p:.3,r:.4,...arp(prog(CA),[0,2,3,4,5,4,3,2],.5,60)},
    {i:'bas',l:1,v:.3,...bass(prog(CA),[[0,0,2],[2,1,2]])},
    {i:'flu',l:3,v:.07,r:.5,p:-.2,...mel(THEME,12)},
    {i:'vox',l:4,v:.08,r:.6,...pads(prog(CA),64)}]);

  {const ch=CA+' '+CB,pr=prog(ch);
  out.morning=T_(112,ch,[
    {i:'gtr',l:0,v:.27,p:-.25,r:.18,...arp(pr,[0,2,3,4,5,4,3,2],.5,45)},
    {i:'flu',l:0,v:.115,p:.1,r:.35,...join(mel(THEME,12),mel(BRIDGE,12))},
    {i:'bas',l:1,v:.42,...bass(pr,[[0,0,1.4],[1.5,1,.5,.7],[2,0,1],[3,1,1,.8]])},
    {d:'shk',l:1,v:.1,p:.35,...beat('x.o.x.o.x.o.x.oo')},
    {d:'kick',l:2,v:.34,...beat('x.......x.....o.')},
    {d:'brush',l:2,v:.16,p:-.1,...beat('....x.......x..o')},
    {i:'kal',l:2,v:.15,p:.4,r:.35,...arp(pr,[null,5,null,4,null,6,null,5],.5,60)},
    {i:'har',l:3,v:.06,p:-.35,r:.2,...comp(pr,[1,3],64,.35)},
    {i:'mar',l:3,v:.16,p:.25,r:.2,...arp(pr,[3,null,4,5,null,4,3,null],.5,60)},
    {i:'box',l:4,v:.1,p:-.3,r:.5,...join(mel(THEME,24),mel(BRIDGE,24))},
    {d:'tam',l:4,v:.07,p:.3,...beat('....x.......x...')},
    {i:'str',l:4,v:.07,r:.4,...pads(pr,64)}],{swing:.57})}

  {const a='F Dm Bb C F Dm Gm:2 C7:1 F',b='Bb F Gm C Bb Am Gm:2 C7:1 F',ch=a+' '+b,pr=prog(ch,3);
  const tune='C5:1 D5:.5 F5 A5:1 | G5:1 F5:.5 D5 C5:1 | Bb4:1 D5:.5 F5 G5:1 | E5:1 G5:.5 E5 C5:1 | C5:1 D5:.5 F5 A5:1 | G5:1 A5:.5 G5 F5:1 | D5:1 F5 E5 | F5:3';
  const two='D5:2 F5:1 | C5:2 A4:1 | Bb4:1 D5 G5 | E5:2 C5:1 | D5:2 F5:1 | E5:1 C5 A4 | Bb4:1 A4 G4 | F4:3';
  out.rain=T_(138,ch,[
    {i:'mar',l:0,v:.24,p:-.3,r:.35,...arp(pr,[0,2,4,5,4,2],.5,53)},
    {i:'cla',l:0,v:.1,p:.15,r:.35,...join(mel(tune),mel(two))},
    {d:'drip',l:0,v:.1,p:.5,r:.5,...beat('..o..x.....o......x...o.',.5)},
    {i:'bas',l:1,v:.42,...bass(pr,[[0,0,.9]])},
    {i:'gtr',l:1,v:.17,p:.2,r:.15,...comp(pr,[1,2],60,.12)},
    {d:'croak',l:2,v:.16,p:-.45,rate:.8,...beat('......x...........x.....',.5)},
    {d:'croak',l:2,v:.12,p:.5,rate:1.3,...beat('...........o.......x..x.',.5)},
    {d:'brush',l:2,v:.11,...beat('..x.x...x.xo',.5)},
    {i:'kal',l:3,v:.15,p:.35,r:.4,...arp(pr,[null,4,6,null,5,null],.5,65)},
    {i:'str',l:3,v:.075,r:.4,...pads(pr,64)},
    {i:'flu',l:4,v:.075,p:-.2,r:.45,...join(mel(tune,12),mel(two,12))},
    {i:'cel',l:4,v:.09,p:-.15,r:.3,...bass(pr,[[0,0,2.8]],40)}],{beats:3,swing:.53})}

  {const a='Dmaj7 Bm7 Gmaj7 A6 Dmaj7 F#m7 G:2 A:2 D',b='Bm7 G D A Bm7 G Em7 A7sus4:2 A7:2',ch=a+' '+b,pr=prog(ch);
  const two='F#5:2 E5:1 D5 | D5:2 B4 | A4:1 D5 F#5 A5 | G5:1 F#5 E5:2 | F#5:2 E5:1 D5 | B4:2 G4 | E5:1 G5 F#5 E5 | A4:4';
  const tune='A4:1 B4:.5 D5 F#5:2 | E5:1 D5:.5 B4 A4:2 | G4:1 B4:.5 D5 E5:2 | C#5:1 E5:.5 C#5 A4:2 | A4:1 B4:.5 D5 F#5:2 | E5:1 F#5:.5 E5 C#5:2 | B4:1 D5 C#5 A4 | D5:3 _:1';
  out.golden=T_(82,ch,[
    {i:'gtr',l:0,v:.3,p:-.2,r:.25,...arp(pr,[0,3,2,4,5,4,2,3],.5,38)},
    {i:'str',l:0,v:.065,r:.45,...pads(pr,62)},
    {i:'har',l:1,v:.085,p:.15,r:.4,...join(mel(tune),mel(two))},
    {i:'bas',l:1,v:.4,...bass(pr,[[0,0,1.9],[2,0,1],[3,1,1,.8]])},
    {d:'kick',l:2,v:.3,...beat('x.....o.x.......')},
    {d:'rim',l:2,v:.12,p:.2,...beat('....x.......x...')},
    {d:'shk',l:2,v:.08,p:-.4,...beat('x.o.x.oox.o.x.o.')},
    {i:'cel',l:3,v:.1,p:-.25,r:.35,...bass(pr,[[0,3,2],[2,1,2]],46)},
    {i:'kal',l:3,v:.13,p:.4,r:.45,...arp(pr,[null,5,null,6,null,7,null,5],.5,62)},
    {i:'vox',l:4,v:.1,r:.55,...pads(pr,64)},
    {i:'box',l:4,v:.1,p:.3,r:.6,...join(mel(tune,12),mel(two,12))}],{swing:.54})}

  /* the same tune, when you're the size of a ladybird: everything is plucked */
  out.small=T_(126,ch_,[
    {i:'kal',l:0,v:.24,p:-.2,r:.35,...mel(THEME,12)},
    {i:'mar',l:0,v:.2,p:.25,r:.2,...arp(prog(ch_),[0,3,2,4,3,5,4,2],.5,52)},
    {d:'drip',l:0,v:.1,p:.5,r:.6,...beat('x.....o...x..o..')},
    {i:'bas',l:0,v:.36,...bass(prog(ch_),[[0,0,.4],[1.5,1,.3,.7],[2,0,.4],[3.5,2,.3,.6]])},
    {d:'wood',l:1,v:.13,p:-.4,...beat('..x...x...x..xo.')},
    {i:'gtr',l:1,v:.15,p:-.35,r:.2,...comp(prog(ch_),[.5,1.5,2.5,3.5],67,.1)},
    {i:'box',l:2,v:.12,p:.35,r:.5,...late(mel(THEME,24),.25)},
    {i:'cla',l:2,v:.07,p:.1,r:.3,...mel(THEME)},
    {d:'shk',l:2,v:.08,p:.3,...beat('o.x.o.x.o.x.o.xo')},
    {i:'str',l:3,v:.05,r:.4,...pads(prog(ch_),72)}],{swing:.58});

  /* somebody else's dream: a slow waltz that keeps forgetting to come down */
  {const ch='Ebmaj9 F6/Eb Ebmaj9 F6/Eb Cm9 Abmaj9 Fm9 Bb7sus4 Ebmaj9 F6/Eb Gm7 Cm9 Abmaj9 Gm7 Fm9 Bb7sus4',pr=prog(ch,3);
  const tune='Bb4:2 G4:1 | A4:3 | Bb4:2 D5:1 | C5:3 | G4:1 Bb4 Eb5 | D5:2 C5:1 | Ab4:2 C5:1 | Bb4:3 | Bb4:2 G4:1 | A4:2 C5:1 | F5:2 D5:1 | Eb5:3 | C5:1 Eb5 G5 | F5:2 D5:1 | C5:2 Ab4:1 | Bb4:3';
  out.dream=T_(98,ch,[
    {i:'vox',l:0,v:.13,r:.7,...pads(pr,62)},
    {i:'box',l:0,v:.2,p:.15,r:.75,...mel(tune,12)},
    {i:'kal',l:0,v:.13,p:-.4,r:.7,...arp(pr,[0,2,4,6,5,3],.5,60)},
    {i:'bas',l:0,v:.34,...bass(pr,[[0,0,2.7]])},
    {i:'str',l:1,v:.08,p:.2,r:.6,...pads(pr,67)},
    {i:'mar',l:1,v:.13,p:.45,r:.6,...arp(pr,[null,null,5,null,7,null],.5,58)},
    {i:'flu',l:2,v:.07,p:-.2,r:.7,...late(mel(tune,12),1.5)},
    {d:'tam',l:2,v:.05,p:.3,...beat('....x...x...')},
    {i:'cel',l:3,v:.12,p:-.1,r:.5,...mel(tune,-12)},
    {d:'brush',l:3,v:.1,...beat('x.....o...o.')}],{beats:3})}

  {const ch='Dm9 Am7 Bbmaj7 C6 Dm9 Bbmaj7 Gm7:2 A7:2 Dm',pr=prog(ch);
  const tune='A3:1 C4:.5 D4 F4:2 | E4:1 D4:.5 C4 A3:2 | Bb3:1 D4:.5 F4 G4:2 | E4:1 G4:.5 E4 C4:2 | A3:1 C4:.5 D4 F4:2 | G4:1 A4:.5 G4 F4:2 | D4:1 F4 E4 C#4 | D4:3 _:1';
  out.roots=T_(70,ch,[
    {i:'mar',l:0,v:.3,p:-.15,r:.4,...arp(pr,[0,3,2,5,3,6,2,4],.5,38)},
    {d:'tom',l:0,v:.26,rate:.72,...beat('x.o.............')},
    {i:'box',l:0,v:.1,p:.45,r:.9,...mel('_:3 A5:1 | _:2.5 E5:.5 G5:1 | _:3 F5:1 | _:1.5 E5:.5 _:2 | _:3 A5:1 | _:2 D5:1 F5 | _:3 E5:1 | _:2 A4:.5 D5 F5:1')},
    {i:'vox',l:1,v:.1,r:.6,...pads(pr,57)},
    {i:'cel',l:1,v:.13,p:.1,r:.45,...join(rest(32),mel(tune))},
    {i:'bas',l:2,v:.42,...bass(pr,[[0,0,3],[3,1,1,.6]],26)},
    {d:'shk',l:2,v:.07,p:.4,...beat('..x...x...x...xo')},
    {i:'kal',l:3,v:.15,p:-.35,r:.6,...late(mel(tune,12),.5)},
    {i:'kal',l:3,v:.18,p:.3,r:.5,...mel(tune,12)},
    {i:'str',l:4,v:.1,r:.5,...pads(pr,65)},
    {d:'wood',l:4,v:.12,p:-.3,r:.3,...beat('......x..x......')}],{swing:.55})}

  /* the studio. First eight bars walk, second eight open up */
  {const a='Am6 Am6 Dm7 Am6 F7 E7 Am6 E7',b='Dm7 G7 Cmaj7 Fmaj7 Bm7b5 E7 Am6 E7',ch=a+' '+b,pr=prog(ch);
  const tune='E4:1 G4:.5 A4 C5:2 | B4:1 A4:.5 G4 E4:2 | F4:1 A4:.5 C5 D5:2 | C5:1 A4:.5 G4 E4:2 | F4:1 A4:.5 C5 Eb5:2 | D5:1 B4:.5 G#4 E4:2 | A4:1 C5:.5 B4 A4:2 | E4:.5 _:3.5';
  const two='A4:.5 D5 F5:1 E5:.5 D5 A4:1 | B4:.5 D5 F5:1 E5:.5 D5 B4:1 | G4:.5 C5 E5:1 D5:.5 C5 G4:1 | A4:1 C5:.5 E5 A4:2 | D5:1 B4:.5 A4 F4:2 | E4:.5 G#4 B4 D5 E5:2 | C5:1 A4:.5 G#4 A4:2 | _:4';
  out.studio=T_(132,ch,[
    {i:'bas',l:0,v:.5,...walk(pr,33)},
    {d:'snap',l:0,v:.3,p:.2,r:.35,...beat('..x...x.',.5)},
    {d:'hat',l:0,v:.1,p:-.3,...beat('x.xxx.xx',.5)},
    {i:'trp',l:1,v:.115,p:.1,r:.35,...join(mel(tune,12),mel(two,12))},
    {i:'pno',l:1,v:.2,p:-.35,r:.25,...comp(pr,[.5,2.5],62,.25,4)},
    {d:'brush',l:2,v:.13,...beat('..x...xo',.5)},
    {d:'kick',l:2,v:.2,...beat('x...o...',.5)},
    {i:'mar',l:3,v:.18,p:.4,r:.25,...arp(pr,[null,4,null,5,null,6,5,null],.5,57)},
    {i:'cla',l:3,v:.08,p:-.2,r:.3,...pads(pr,69,3,.4,.5)},
    {i:'str',l:4,v:.07,r:.4,...pads(pr,64)}],{swing:.66})}

  {const ch='Dm Dm Bb A7 Dm Gm A7 Dm',pr=prog(ch);
  out.boss=T_(152,ch,[
    {i:'bas',l:0,v:.55,...bass(pr,[[0,0,.8],[1,1,.8],[2,0,.8],[3,1,.8]],26)},
    {i:'str',l:0,v:.12,r:.3,...comp(pr,[1,3],64,.22)},
    {d:'timp',l:0,v:.3,r:.3,...beat('x.......x...x.x.')},
    {i:'cel',l:0,v:.2,r:.25,...mel('D3:.5 _ D3 _ F3:1 E3:.5 D3 | A3:1 G3:.5 F3 D3:2 | Bb2:.5 _ Bb2 _ D3:1 F3 | E3:1 C#3 A2:2 | D3:.5 _ D3 _ F3:1 E3:.5 D3 | Bb3:1 A3:.5 G3 D3:2 | C#3:1 E3 G3 Bb3 | A3:1 D3 _:2')},
    {i:'trp',l:1,v:.13,p:.2,r:.35,...mel('D5:.5 _ D5 _ F5:1 E5:.5 D5 | A5:1 G5:.5 F5 D5:2 | Bb4:.5 _ Bb4 _ D5:1 F5 | E5:1 C#5 A4:2 | D5:.5 _ D5 _ F5:1 E5:.5 D5 | Bb5:1 A5:.5 G5 D5:2 | C#5:1 E5 G5 Bb5 | A5:1 D5 _:2')},
    {i:'mar',l:1,v:.22,p:-.35,r:.2,...arp(pr,[0,2,1,3,2,4,3,5],.5,62)},
    {d:'snare',l:1,v:.2,...beat('....x.......x.oo')},
    {d:'hat',l:0,v:.09,p:.3,...beat('x.x.x.x.x.x.x.xo')},
    {d:'crash',l:2,v:.1,r:.2,...beat('x...............|................')},
    {i:'cla',l:2,v:.1,p:.3,r:.2,...arp(pr,[7,6,5,4,5,4,3,2],.5,62)}],{v:.85})}

  {const ch='F F/A Dm Dm7 Bb Bbmaj7 C C7 F F/A Dm Bb Gm7 C7sus4:2 C7:2 F F',pr=prog(ch);
  const slow='C5:2 D5:1 F5 | A5:4 | G5:2 F5:1 D5 | C5:4 | Bb4:2 D5:1 F5 | G5:4 | E5:2 G5:1 E5 | C5:4 | C5:2 D5:1 F5 | A5:4 | G5:2 A5:1 G5 | F5:4 | D5:2 F5 | E5:2 C5 | F5:4 | _:4';
  out.paper=T_(72,ch,[
    {i:'pno',l:0,v:.4,p:.08,r:.6,...mel(slow)},
    {i:'pno',l:0,v:.24,p:-.12,r:.55,...arp(pr,[0,null,2,null,4,null,3,null],.5,41)},
    {i:'str',l:1,v:.075,r:.5,...pads(pr,60)},
    {i:'box',l:2,v:.1,p:.35,r:.8,...late(mel(slow,12),1)},
    {i:'cel',l:2,v:.11,p:-.15,r:.4,...bass(pr,[[0,0,3.9]],41)},
    {i:'kal',l:3,v:.13,p:.3,r:.5,...arp(pr,[null,4,null,5,null,6,null,5],.5,65)},
    {i:'vox',l:3,v:.09,r:.6,...pads(pr,65)},
    {i:'flu',l:4,v:.08,r:.5,...mel(slow,12)}],{v:.88})}

  {const ch='Am:8 F:8 Dm:8 E7:8',pr=prog(ch);
  out.chase=T_(168,ch,[
    {i:'pno',l:0,v:.34,r:.2,...arp(pr,[0,2,3,2,4,3,2,3],.5,45)},
    {i:'pno',l:0,v:.3,r:.2,...bass(pr,[[0,0,1],[1.5,0,1],[3,0,1],[4,0,1],[5.5,0,1],[7,1,1]],33)},
    {d:'tom',l:0,v:.32,...beat('x.....x.....x...')},
    {d:'hat',l:0,v:.1,p:.3,...beat('x.x.x.x.')},
    {i:'str',l:0,v:.11,r:.3,...pads(pr,64)},
    {i:'cel',l:0,v:.17,r:.3,...mel('A3:3 C4 | B3:2 | A3:3 C4:3 F4:2 | E4:3 D4 | F4:2 | E4:4 G#4')},
    {d:'snare',l:0,v:.14,...beat('....x.......x..o')}],{v:.72})}

  /* the mirror: the tune played from its last note to its first */
  {const ch='C G Am Am/C G/B Am C/G G Em Am F F G Am C/G G7',pr=prog(ch,3);
  const wards='C5:3 | G4:1 B4 C5 | A4:3 | C5:1 D5 E5 | D5:3 | E5:1 C5 A4 | G4:3 | G4:1 B4 D5 | B4:3 | D5:1 C5 A4 | F4:3 | A4:1 C5 A4 | D5:3 | E5:1 C5 A4 | G4:3 | _:3';
  out.mirror=T_(92,ch,[
    {i:'box',l:0,v:.2,p:-.2,r:.7,...mel(wards,12)},
    {i:'box',l:0,v:.07,p:.45,r:.9,...late(mel(wards,12),1.5)},
    {i:'str',l:0,v:.08,r:.55,...pads(pr,60)},
    {i:'kal',l:1,v:.15,p:.2,r:.5,...arp(pr,[0,2,3,4,3,2],.5,57)},
    {i:'bas',l:1,v:.38,...bass(pr,[[0,0,2.8]])},
    {i:'vox',l:2,v:.1,r:.65,...pads(pr,64)},
    {d:'brush',l:2,v:.09,...beat('..x.x.',.5)},
    {i:'cel',l:3,v:.12,p:-.1,r:.4,...mel(wards,-12)},
    {i:'pno',l:3,v:.2,p:.15,r:.4,...arp(pr,[null,null,5,null,4,null],.5,60)},
    {i:'flu',l:4,v:.08,r:.55,...mel(wards,12)}],{beats:3})}

  /* the last bloom: the tune the right way round, with everyone */
  {const ch=CA+' '+CB+' '+CA,pr=prog(ch),all=join(mel(THEME),mel(BRIDGE),mel(THEME));
  out.bloom=T_(88,ch,[
    {i:'str',l:0,v:.12,r:.5,...pads(pr,62,4)},
    {i:'pno',l:0,v:.3,p:-.1,r:.4,...arp(pr,[0,2,3,4,5,4,3,2],.5,45)},
    {i:'cel',l:0,v:.14,p:-.2,r:.4,...all},
    {i:'box',l:0,v:.17,p:.2,r:.6,...up(all,12)},
    {i:'bas',l:0,v:.42,...bass(pr,[[0,0,2],[2,0,1],[3,1,1]])},
    {i:'vox',l:1,v:.13,r:.6,...pads(pr,64)},
    {i:'flu',l:1,v:.1,p:.1,r:.5,...up(all,12)},
    {d:'kick',l:2,v:.3,...beat('x.......x.......')},
    {d:'brush',l:2,v:.16,...beat('....x.......x..o')},
    {d:'tam',l:2,v:.08,p:.3,...beat('..o.x.o...o.x.o.')},
    {i:'kal',l:2,v:.16,p:.4,r:.4,...arp(pr,[null,5,null,4,null,6,null,5],.5,60)}],{v:.85})}

  {const ch=CA+' '+CB,pr=prog(ch),all=join(mel(THEME),mel(BRIDGE));
  out.credits=T_(118,ch,[
    {i:'gtr',l:0,v:.28,p:-.3,r:.15,...arp(pr,[0,2,3,4,5,4,3,2],.5,45)},
    {i:'bas',l:0,v:.46,...bass(pr,[[0,0,1.4],[1.5,1,.5,.8],[2,0,1],[3,3,1,.8]])},
    {i:'flu',l:0,v:.11,p:.15,r:.3,...up(all,12)},
    {i:'har',l:0,v:.075,p:-.2,r:.25,...all},
    {i:'trp',l:0,v:.06,p:.3,r:.3,...pads(pr,67,3,.3,.5)},
    {d:'kick',l:0,v:.34,...beat('x...o...x...o...')},
    {d:'clap',l:0,v:.2,r:.15,...beat('....x.......x...')},
    {d:'shk',l:0,v:.1,p:.35,...beat('x.o.x.o.x.o.x.oo')},
    {d:'tam',l:0,v:.07,p:-.3,...beat('..o...o...o...oo')},
    {i:'mar',l:0,v:.19,p:.35,r:.2,...arp(pr,[3,null,4,5,null,4,3,null],.5,60)},
    {i:'str',l:0,v:.08,r:.35,...pads(pr,64)}],{swing:.57})}
  /* a rehearsal room: somebody at an upright piano, and then the whole band */
  {const ch=CA+' '+CB,pr=prog(ch),all=join(mel(THEME),mel(BRIDGE));
  out.audition=T_(104,ch,[
    {i:'pno',l:0,v:.3,p:-.1,r:.2,...all},
    {i:'pno',l:0,v:.17,p:-.2,r:.2,...comp(pr,[0,2],55,.5,3)},
    {i:'bas',l:1,v:.4,...bass(pr,[[0,0,1.6],[2,1,1.6]])},
    {d:'brush',l:1,v:.12,p:.3,...beat('..x...xo',.5)},
    {i:'cla',l:2,v:.09,p:.2,r:.35,...pads(pr,67,3,.5,.5)},
    {i:'flu',l:3,v:.09,p:.15,r:.4,...up(all,12)},
    {d:'kick',l:3,v:.22,...beat('x...o...',.5)},
    {i:'str',l:3,v:.07,r:.4,...pads(pr,64)},
    {i:'trp',l:4,v:.07,p:-.3,r:.3,...pads(pr,67,3,.3,.5)}],{swing:.62})}
  /* the sketchbook: a quiet piano. And the tune by itself, the way she used to hum it */
  out.book=T_(66,CA,[
    {i:'pno',l:0,v:.26,p:.1,r:.5,...arp(prog(CA),[0,2,3,4,3,2,3,2],.5,48)},
    {i:'str',l:1,v:.07,r:.5,...pads(prog(CA),60)},
    {i:'box',l:2,v:.1,p:.3,r:.7,...mel(THEME,12)},
    {i:'cel',l:3,v:.12,p:-.2,r:.4,...bass(prog(CA),[[0,0,3.8]],41)}]);
  out.hum=T_(70,CA,[
    {i:'vox',l:0,v:.34,r:.55,...mel(THEME)},
    {i:'kal',l:2,v:.12,p:.3,r:.5,...arp(prog(CA),[0,2,3,4,5,4,3,2],.5,60)},
    {i:'str',l:2,v:.07,r:.5,...pads(prog(CA),60)},
    {i:'bas',l:2,v:.3,...bass(prog(CA),[[0,0,2],[2,1,2]])}]);
  return out;
})();
