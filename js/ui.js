'use strict';
/* Flower Guy: menus, counters, the scrapbook, results and the credits. */

const PAGE=/github\.io/.test(location.host)?location.origin+location.pathname.replace(/index\.html$/,''):'https://jgriffith3433.github.io/flower-guy/';
const UI=(()=>{
  const pop=$('pop');
  /* a tiny helper: el('button.b.go',{onclick},'Play') */
  const el=(spec,o={},...kids)=>{const[tag,...cl]=spec.split('.'),e=document.createElement(tag||'div');if(cl.length)e.className=cl.join(' ');if(tag=='button')e.type='button';
    for(const k in o){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on'))e[k]=v;else if(k=='html')e.innerHTML=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c);return e};
  const btn=(s,f,cls='b',o={})=>el('button.'+cls,{...o,onclick:e=>{Snd.fx.ui();f(e)}},s);
  const HEARTSVG=(c,w=20)=>'<svg width="'+w+'" height="'+w+'" viewBox="-19 -18 38 36"><path fill="'+c+'" stroke="#fff" stroke-width="3.4" d="M0 15C-22 0 -18 -15 -8 -15C-3 -15 0 -11 0 -8C0 -11 3 -15 8 -15C18 -15 22 0 0 15Z"/></svg>';
  const REELSVG=(on,w=20)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" opacity="'+(on?1:.4)+'"><circle cx="12" cy="12" r="11" fill="'+(on?'#e8ebf0':'#1e1f21')+'" stroke="#fff" stroke-width="1.6"/><g fill="'+(on?'#2b2f36':'#fff')+'"><circle cx="12" cy="6.4" r="2.5"/><circle cx="17.3" cy="10.3" r="2.5"/><circle cx="15.3" cy="16.5" r="2.5"/><circle cx="8.7" cy="16.5" r="2.5"/><circle cx="6.7" cy="10.3" r="2.5"/></g></svg>';
  const CACTUS=(on,w=20)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" opacity="'+(on?1:.4)+'"><path d="M8 19V9a4 4 0 0 1 8 0v10z" fill="'+(on?'#6fb563':'#1e1f21')+'" stroke="#fff" stroke-width="1.4"/><path d="M5 9v3a2 2 0 0 0 3 2M19 8v3a2 2 0 0 1-3 2" fill="none" stroke="'+(on?'#6fb563':'#fff')+'" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="11.4" cy="5" rx="5.4" ry="2.2" fill="#111" stroke="#fff" stroke-width="1"/></svg>';
  /* a small drawing for a card. f(q) draws around 0,0 in a space 100 wide */
  const pic=(size,f)=>{const c=document.createElement('canvas'),d=2;c.width=c.height=size*d;const q=c.getContext('2d');q.scale(size*d/100,size*d/100);q.translate(50,50);try{f(q)}catch(e){console.warn(e)}return c};

  function open(cls,...kids){document.body.dataset.pop=cls||'card';pop.className=cls||'';pop.replaceChildren(...kids);pop.hidden=false;pop.scrollTop=0;if(!touchy())requestAnimationFrame(()=>pop.querySelector('.go,.b:not([disabled]),.x')?.focus({preventScroll:true}))}
  function close(){delete document.body.dataset.pop;pop.hidden=true;pop.replaceChildren();document.activeElement?.blur?.()}
  const card=(title,back,...kids)=>el('div.card',{role:'dialog','aria-label':title},el('header',{},el('h2',{},title),el('button.x',{'aria-label':'Close',onclick:()=>{Snd.fx.ui();back()},html:'<svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>'})),...kids);

  /* ---------- counters ---------- */
  let seenHud='';
  function hud(){
    const on=(mode=='play'||mode=='pause'||mode=='win')&&P;$('hud').hidden=!on;document.body.classList.toggle('play',mode=='play');document.body.classList.toggle('cine',!!cine||!!L?.fin);document.body.classList.toggle('trip',mode=='win'&&Portal.on&&Portal.w>.95);document.body.classList.toggle('under',!!(L?.flip>.5));document.body.classList.toggle('paper',!!L?.paper);document.body.classList.toggle('mirror',flipped());if(!on)return;if(later.length&&!cine)toast(...later.shift());
    document.body.classList.toggle('aud',Run.i==AUD);
    if(Run.i==AUD){/* one bud for each thing to learn */const k='aud'+Run.hearts+L.done;if(k==seenHud)return;seenHud=k;const c=$('pet');c.width=5+7*42;const q=c.getContext('2d');for(let i=0;i<7;i++){q.save();q.translate(24+i*42,40);if(i<L.done){q.scale(.62,.62);q.drawImage(bloomSpr(KINDS[0][i%5]),-42,-42,84,84)}else{q.fillStyle='#fff4';el2(q,0,0,9,9);q.fillStyle='#1e1f2180';el2(q,0,0,6,6)}q.restore()}$('cnt').innerHTML=HEARTSVG(RED,25)+Run.hearts;$('take').textContent=SCENES[AUD].no;return}
    const wear=wearing(),k=[Run.i,wear.join('.'),Run.hearts,chainX(),Run.gold,Run.reel,Run.takes,save.fit].join();if(k==seenHud)return;seenHud=k;danceButton(wear);
    const c=$('pet').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,400,76);const N=wear.length,gap=Math.min(45,250/N),wd=Math.round(8+(N-1)*gap+46);if($('pet').width!=wd)$('pet').width=wd;for(let i=0;i<N;i++){c.save();c.translate(27+i*gap,72);c.scale(.2,.27);c.globalAlpha=wear[i]?1:.26;c.drawImage(petalSpr(save.fit,'#fff',wear[i]||hueAt(i)),-130,-258,260,270);c.restore()}
    $('cnt').innerHTML=HEARTSVG(RED,25)+Run.hearts+(chainX()>1?'<em>x'+chainX()+'</em>':'');$('gold').innerHTML=Run.gold.map(g=>HEARTSVG(g?GOLD:'#1e1f2199',19)).join('')+(Run.reel?REELSVG(1,20):'');
    sayTake('SC '+(Run.i+1)+'  TK '+Run.takes);
  }
  /* which scene and which take: said once, and then out of the way */
  function sayTake(s){const e=$('take');if(e.textContent==s)return;e.textContent=s;e.style.animation='none';void e.offsetWidth;e.style.animation=''}
  /* the Dance button is his own head, with the petals that he has left */
  function danceButton(w){const c=$('adc').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,168,168);c.translate(84,84);c.scale(.19,.19);c.translate(-355,-505);face(c,{ring:w,spin:0,lw:15,eye:1.4,fit:save.fit,out:'#fff',happy:1});document.body.classList.toggle('lone',w.filter(Boolean).length<2)}
  /* ---------- a new move: what it is, and a small film of how it's done ---------- */
  let giftBox=null,giftAt=0;
  const api={get giftOpen(){return giftBox?1:0},get shown(){return !pop.hidden}};
  /* run a set of demonstrations for as long as they are on the screen */
  function films(list){const go=()=>{const live=list.filter(([c])=>c.isConnected);if(!live.length)return;for(const[c,k]of live){const r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)drawDemo(c,k,performance.now()/1000)}requestAnimationFrame(go)};go()}
  const filmOf=(k,size)=>{const c=document.createElement('canvas');c.width=size*2;c.height=size*2*300/280;c.style.width=size+'px';return c};
  /* somebody's petal: the move that comes with it, and the dance that it is */
  function gift(k){
    const G=GIFTS[k],h=GIVES[k],D=DANCES[h],z=Math.min(178,innerHeight*(innerHeight>innerWidth?.24:.36),(innerWidth-96)/2),a=filmOf(k,z),b=filmOf('d:'+h,z),near=CARDFOR.findIndex((m,i)=>m==k&&cardNear(i));
    giftAt=t;giftBox=el('div.gift',{role:'dialog','aria-label':'New petal: '+G.petal,style:'--hue:'+TINT[h][1]},el('div.gin',{},el('small.type',{},'NEW PETAL'),el('h2',{},G.petal),el('p.from',{},G.from),
      el('div.duo',{},el('div',{},a,el('b',{},G.name),el('p',{},words(G.how)+'.'+(G.more?' '+G.more:''))),el('div',{},b,el('b',{},D[0]),el('p',{},D[1]+'. Dancing uses the petal up.'))),
      near<0?null:el('p.more',{},'There\u2019s something in scene '+(near+1)+' that you could reach with this.'),el('p.type.tap',{},touchy()?'Tap to go on':'Space to go on')));
    document.body.append(giftBox);films([[a,k],[b,'d:'+h]]);Snd.fx.award();
  }
  /* somebody's post, held up to the glass */
  const ENVELOPE=(on,w=21)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" opacity="'+(on?1:.4)+'"><rect x="2" y="5" width="20" height="14" rx="2" fill="'+(on?'#fffdf4':'#1e1f21')+'" stroke="#fff" stroke-width="1.6"/><path d="M12 7v10" stroke="'+(on?'#c9b48a':'#fff')+'" stroke-width="1.4"/><rect x="15" y="7.500" width="4.500" height="5" fill="'+(on?'#ff7f9e':'#fff')+'"/><path d="M4.500 9h5M4.500 12h5M4.500 15h3.500" stroke="'+(on?'#6b7fa8':'#fff')+'" stroke-width="1.2"/></svg>';
  const postOf=i=>el('div.post',{},el('div.msg',{},el('p',{},'Dear Cactus,'),el('p',{},CARDS[i]),el('p.sig',{},'Iris')),el('div.adr',{},(()=>{const c=document.createElement('canvas');c.width=c.height=150;const q=c.getContext('2d');q.scale(1.500,1.500);q.fillStyle='#fff';q.fillRect(14,6,72,86);q.fillStyle='#fbfaf4';for(let k=0;k<9;k++){el2(q,14,10+k*10,2.6,2.6);el2(q,86,10+k*10,2.6,2.6)}q.fillStyle=lin(q,10,90,...SKY[i].slice(0,2));q.fillRect(20,12,60,74);q.save();q.translate(50,50);q.scale(.72,.72);q.drawImage(bloomSpr(KINDS[i][0]),-42,-42,84,84);q.restore();q.strokeStyle='#4a505890';q.lineWidth=2;q.beginPath();q.arc(18,70,20,0,TAU);q.stroke();for(let k=0;k<3;k++){q.beginPath();q.moveTo(36,60+k*8);q.quadraticCurveTo(52,54+k*8,66,62+k*8);q.stroke()}return c})(),el('p',{html:'The Cactus<br>The Windowsill<br>(south facing)'})));
  function postcard(i){giftAt=t;giftBox=el('div.gift.mail',{role:'dialog','aria-label':'A postcard'},el('div.tilt',{},postOf(i),el('p.type.tap',{},touchy()?'Tap to go on':'Space to go on')));document.body.append(giftBox);Snd.fx.paper()}
  function giftDone(){if(giftBox&&t-giftAt>.9){giftBox.remove();giftBox=null;Snd.fx.ui()}}
  function gone(){if(giftBox){giftBox.remove();giftBox=null}}

  let savedT=0;function saved(){const e=$('saved');e.hidden=true;void e.offsetWidth;e.hidden=false;clearTimeout(savedT);savedT=setTimeout(()=>e.hidden=true,1900)}
  const later=[];                              // nothing pops up over a scene that somebody is watching
  function toast(s,small){if(cine&&mode=='play'||mode=='win'&&Portal.on){later.push([s,small]);return}const e=el('div',{},small?el('small',{},small):null,el('b',{},s));$('toast').append(e);setTimeout(()=>e.remove(),3400);while($('toast').children.length>3)$('toast').firstChild.remove()}

  /* full screen, where the browser has one to give */
  const wide=()=>document.fullscreenElement||document.webkitFullscreenElement;
  function bigScreen(){
    const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!wide())return null;
    const b=btn(wide()?'Small screen':'Full screen',()=>{const p=wide()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):f.call(d,{navigationUI:'hide'});p?.catch?.(()=>{});setTimeout(()=>{b.textContent=wide()?'Small screen':'Full screen'},350)});return b;
  }

  /* the way to the greenhouse, with a small number if there is something he could buy */
  function shedBtn(next){const n=Object.keys(GROW).filter(canBuy).length,b=btn('Greenhouse',()=>UI.shed(next));if(n)b.append(el('sup',{},String(n)));return b}
  /* what comes after a scene */
  const after=i=>()=>i>5?leave():Book.between(i,()=>go(i+1));
  function onward(i){if(i<6&&Object.keys(GROW).some(canBuy))slate(()=>UI.shed(after(i)),1);else after(i)()}
  /* starting a scene from the menu: first the page that comes before it, for anybody who hasn't seen it */
  const start=i=>save.done?go(i):Book.between(i-1,()=>go(i))

  /* ---------- title ---------- */
  let greeted=0;
  /* hearts for coming back */
  function daily(){
    const n=dailyDue();if(!n)return null;const b=el('button.daily',{'aria-label':'Take '+n+' hearts',onclick:()=>{const got=takeDaily();if(!got)return;const r=b.getBoundingClientRect();b.replaceChildren(el('span',{},'+'+got+' hearts'));b.disabled=true;Snd.fx.gold();navigator.vibrate?.(20);
      if(!calm)for(let i=0;i<16;i++){const h=el('i.fly',{html:HEARTSVG(i%4?RED:GOLD,24),style:'left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;--x:'+Math.round((Math.random()-.5)*300)+'px;--y:'+Math.round(-60-Math.random()*220)+'px;animation-delay:'+(i*.02)+'s'});document.body.append(h);setTimeout(()=>h.remove(),1500)}
      React.from('daily',0,{gap:0,p:2});setTimeout(()=>{if(mode=='title'&&b.isConnected)title()},1900)},html:HEARTSVG(RED,24)+'<span>He saved you '+n+' hearts</span>'});return b;
  }
  function title(){
    mode='title';cine=lock=0;acts=[];Aud.clear();Dir.hush();ready(titleI=titlePlace());Snd.track('title',.35);Snd.place(SCENES[titleI].amb);const c=save.cur,pc=complete();if(pc>=100){award('every');React.from('every',0,{gap:0,p:2})}
    open('title',el('div.menu',{},el('h1',{html:logoSVG(!greeted)}),save.open>1?el('button.sub.type',{'aria-label':pc+' percent. What is left?',onclick:()=>{Snd.fx.ui();rest()}},'The Director\u2019s Cut \u00b7 '+pc+'%'):el('div.sub.type',{},'The Director\u2019s Cut'),(gifts=>el('div.row.gifts',{},gifts.length?gifts:noteOf()))([daily(),save.news>0&&save.news<4?btn('What\u2019s new',news,'daily new'):null].filter(Boolean)),
      btn(c?'Carry on: scene '+(c.i+1):save.done?'Play again':save.open>1?'Scene '+Math.min(7,save.open):'Play',()=>c?go(c.i,c):save.done?scenes():start(Math.min(7,save.open)-1),'b.go'),
      el('div.row',{},btn('Scenes',scenes),btn('Petals',()=>book('wear')),save.open>1||save.purse>24?shedBtn(null):null,btn('Scrapbook',()=>book()),btn('Settings',()=>settings(title)))));
    if(!greeted){greeted=1;setTimeout(()=>mode=='title'&&Snd.fx.bloom(),640);if(save.news<4){if(save.news)save.news++;else setTimeout(()=>mode=='title'&&pop.className=='title'&&news(),1900)}
      if(save.news&&save.stats.last&&save.stats.visits>1)setTimeout(()=>mode=='title'&&Dir.say(save.set.talk<2?BETWEEN.back:backLine(Date.now()-lastSeen),{p:2}),900)}
  }
  /* everything there is, how much of it he has done, and the way to the rest */
  function rest(){
    const pc=complete(),to={scenes,shed:()=>UI.shed(null),reels:()=>book('scenes')};
    open('',card('What\u2019s left',title,el('div.scroll',{},el('div.whole',{},el('b',{},pc+'%'),el('p',{},REST[pc>=100?REST.length-1:Math.min(REST.length-2,Math.floor(pc/20))])),el('div.grid.wide',{},allOf().map(([n,a,b,,go,next])=>el('button.it.left'+(a>=b?'.full':''),{onclick:()=>{Snd.fx.ui();(to[go]||(()=>book(go)))()}},el('div',{},el('h3',{},n),el('p',{},a>=b?'All of them':next||'\u00a0')),el('b',{},a+' of '+b),el('div.bar',{},el('i',{style:'width:'+Math.min(100,a/b*100)+'%'}))))))));
  }
  /* a sticky note, from him */
  function noteOf(){const n=noteNow();if(!n)return null;const[need,what]=NOTES[n.k];return el('p.note'+(n.done?'.ok':''),{},el('small',{},'Today\u2019s note'),el('b',{},what),need>1&&!n.done?el('i',{},noteGot()+' of '+need):n.done?el('i',{},'Done'):el('i',{},'+'+NOTEPAY+' hearts'))}
  /* what has been built since somebody last played */
  function news(){
    save.news=Math.max(1,save.news);persist();const him=(q,o)=>guy(q,{...still,face:1,sq:0,step:0,n:0,ring:fullRing(),spin:0,ground:1,ouch:0,happy:1,fly:0,fit:save.fit,out:'#fff',...o}),there=(i,mark,st)=>()=>go(i,{i,mark,st,takes:1}),sky=(q,c)=>{q.fillStyle=c;rrect(q,-50,-50,100,100,14);q.fill();q.save();q.clip()};
    const row=(draw,h,p,f)=>el('button.it.nw',{onclick:()=>{Snd.fx.ui();f()}},pic(62,draw),el('div',{},el('h3',{},h),el('p',{},p)),el('i',{'aria-hidden':'true',html:'<svg width="13" height="20" viewBox="0 0 13 20"><path d="M2.500 2.500L10.500 10L2.500 17.500" fill="none" stroke="#1e1f21" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}));
    open('',card('While you were away',title,el('div.scroll',{},el('p.lead',{},'It got strange out there.'),el('div.set',{},
      row(q=>{sky(q,lin(q,-50,50,'#5bb8e8','#fff0c4'));q.translate(0,12);q.scale(.2,.2);q.translate(-345,-500);face(q,{ring:[...BLOOM],spin:0,lw:16,eye:1.2,lx:0,ly:0});q.restore()},'Once upon a time','There\u2019s a new beginning, and he tells it out loud now. Turn the sound up.',()=>{UI.close();L=null;P=null;prologue()}),
      row(q=>{HUES.forEach((h,i)=>{q.save();q.rotate(i/7*TAU);q.scale(.2,.2);q.drawImage(petalSpr(save.fit,'#fff',h),-130,-268,260,270);q.restore()});q.fillStyle='#1e1f21';q.beginPath();q.arc(0,0,13,0,TAU);q.fill();heart(q,0,1,.62,RED)},'Petals are dances','He starts with two. Every color is a different dance, and it uses up the petal.',()=>book('wear')),
      row(q=>{sky(q,'#c9a4ff');fairy(q,.8,.9);q.translate(0,34);q.scale(.62,.62);him(q,{ground:0,vy:-90});q.restore()},'The butterfly effect','Borrow some wings. Everything you do up there changes something.',there(0,2,{four:1})),
      row(q=>{sky(q,lin(q,-50,50,'#fffbd0','#8fd070'));q.drawImage(dropSpr(),-10,-46,60,76);q.translate(-20,42);q.scale(.42,.42);him(q,{});q.restore()},'The small hours','One drop of dew, and he\u2019s the size of a ladybird.',there(1,3,{letter:1})),
      row(q=>{sky(q,lin(q,-50,50,'#4a2f9a','#ff9ad0'));q.drawImage(moonSpr(),-46,-48,96,96);q.restore()},'Maybe\u2019s dream','Somebody falls asleep. He goes in after her.',there(3,2,{maybe:1})),
      row(q=>{sky(q,'#fbfaf4');q.strokeStyle='#8fbce6';q.lineWidth=1.6;q.beginPath();for(let y=-42;y<50;y+=13){q.moveTo(-50,y);q.lineTo(50,y)}q.stroke();q.drawImage(oddSpr('sun'),-52,-52,60,54);q.drawImage(inkSpr('whale'),-4,-46,58,52);q.translate(2,24);q.scale(.36,.36);q.rotate(-.24);sheetArt(q,3);q.restore()},'The last page','Fold it, fly it, and color everything in.',there(5,5,{leapt:1,warm:1,safe:1,cold:1,duck:1})),
      row(q=>{sky(q,lin(q,-50,50,'#060a20','#3a4c90'));q.save();q.globalAlpha=.5;line(q,'#fff',1.4,-22,-50,-22,-10);line(q,'#fff',1.4,22,-50,22,0);q.restore();q.drawImage(starSpr(0),-56,-34,64,64);q.drawImage(starSpr(1),-8,-18,64,64);q.restore()},'Stars over the lake','They\u2019re all asleep. Bounce on them, and see who they turn into.',there(6,4,{stopped:1})),
      row(q=>{sky(q,'#16161f');q.save();q.translate(0,6);for(let k=0;k<12;k++){q.rotate(TAU/12);q.fillStyle=MOD[k%6]+'90';poly(q,0,0,90,-13,90,13);q.fill()}q.restore();q.save();q.translate(-2,40);q.scale(.54,.54);him(q,{pose:STRIKE[2],ground:1});q.restore();q.drawImage(roseSpr(),14,-46,34,56);q.restore()},'The encore','They won\u2019t go home until he dances. Catch the roses, and you play the tune.',there(4,4,{out:1,temp:1,boss:1,over:1}))))));
    React.from('news',0,{gap:0,p:2});
  }
  /* make sure the scenery for a place exists, and put the others away */
  function ready(i){for(let k=0;k<PLACE.length;k++)if(k!=i)dropScene(k);if(!cache.get('bg'+i+'painted'))for(const j of sceneJobs(i))j()}

  /* ---------- scene select ---------- */
  function finds(v,i){return el('div.finds',{html:v.gold.map(g=>HEARTSVG(g?GOLD:'#1e1f21',18)).join('')+REELSVG(v.reel,19)+CACTUS(v.spot,21)+ENVELOPE(v.card)})}
  function scenes(){
    const g=el('div.scenes');SCENES.slice(0,7).forEach((s,i)=>{const v=lvs(i),ok=i<save.open,shot=(save.shots[i]||[]).find(x=>x.k=='end'||x.k=='bloom');
      g.append(el('button.scene',{disabled:!ok,onclick:()=>{Snd.fx.ui();save.cur&&save.cur.i==i?ask('Start scene '+(i+1)+' again?','You have a saved place part of the way through.',['Carry on',()=>go(i,save.cur)],['Start again',()=>go(i)]):start(i)}},
        el('div.pic',{},shot?el('img',{src:shot.u,alt:''}):scenePic(i,ok),el('span.type',{},'SCENE '+(i+1))),
        el('div.in',{},el('h3',{},ok?s.name:'Not filmed yet'),ok?finds(v,i):null,v.done?el('div.finds',{},v.takes?plural(v.takes+1,'take'):'One take',' \u00b7 ',Math.round(v.bloom*100)+'% in bloom',' \u00b7 ',clock(v.time),v.mirror?' \u00b7 mirrored':''):null,cardNear(i)?el('div.tip',{},'You could reach the postcard now'):null)))});
    const cutOf=save.done?el('div.line.cutof',{},el('span',{},'Mirror cut',el('small',{},'The whole game, the other way round. You earned it.')),el('div.seg',{},[[0,'Off'],[1,'On']].map(([v,n])=>el('button',{'aria-pressed':String(!!save.set.mirror==!!v),onclick:()=>{save.set.mirror=v;persist();Snd.fx.flip();scenes()}},n)))):null;
    const again=el('div.line.cutof',{},el('span',{},'The audition',el('small',{},save.aud==2?'You got the part. You can read for it again.':'Learn to walk, jump, float, stretch and bite.')),btn(save.aud==2?'Again':'Go',()=>go(AUD)));
    open('',card('Scenes',title,el('div.scroll',{},el('div.set',{},cutOf,again),g)));
  }
  const SKY=[['#48a6da','#fdf3cf','#63a550'],['#4f6c78','#cdd6c2','#33604a'],['#a75585','#ffc069','#8f4a44'],['#2b1f28','#463139','#1d141b'],['#24262d','#3d414b','#6b4c30'],['#ffffff','#eef0ee','#fbfaf4'],['#060a20','#4a5c98','#16224a']];
  function scenePic(i,ok){const c=document.createElement('canvas');c.width=480;c.height=270;const q=c.getContext('2d'),k=SKY[i];q.fillStyle=lin(q,0,270,k[0],k[1]);q.fillRect(0,0,480,270);q.fillStyle=k[2];q.beginPath();q.moveTo(0,270);for(let x=0;x<=480;x+=10)q.lineTo(x,205+Math.sin(x*.016+i)*14);q.lineTo(480,270);q.fill();
    if(ok){const f=KINDS[i];for(let n=0;n<7;n++){const F=f[n%f.length];drawFlower(q,{x:40+n*66,y:226+Math.sin(n*2)*8,k:F,s:1.25,b:1,push:0,tilt:0},LOOK[i],0)}}return c}

  /* ---------- scrapbook ---------- */
  let pickAt=0;
  function book(tab='moves'){
    const names={moves:'Moves',story:'Sketchbook',flowers:'Flowers',friends:'Friends',post:'Postcards',scenes:'Deleted scenes',awards:'Awards',wear:'Petals'},body=el('div.scroll');
    const item=(on,draw,h,p,extra)=>el('div.it'+(on?'':'.no'),{},pic(62,draw),el('div',{},el('h3',{},on?h:'?'),el('p',{},p),extra||null));
    if(tab=='moves'){const list=[],one=(k,G,on)=>{const c=filmOf(k,118);if(on)list.push([c,k]);return el('div.it.mv'+(on?'':'.no'),{},on?c:pic(62,q=>badgeOf(q,k,0,0,1.5)),el('div',{},el('h3',{},on?G.name:'?'),el('p',{},on?words(G.how)+'.':'A friend will show you, at the end of scene '+(MOVES.indexOf(k)+1)+'.'),on&&G.more?el('p',{},G.more):null))};
      body.append(el('p.lead',{},Object.keys(save.can).length+' of 6 moves learned from friends.'),el('div.grid.wide',{},Object.keys(GIFTS).filter(k=>save.can[k]).map(k=>one(k,GIFTS[k],1)),Object.keys(BASICS).map(k=>one(k,BASICS[k],1)),Object.keys(GIFTS).filter(k=>!save.can[k]).map(k=>one(k,GIFTS[k],0))));setTimeout(()=>films(list),30)}
    if(tab=='story'){const g=el('div.scenes');PAGES.forEach((pg,i)=>{const on=Book.has(i),c=document.createElement('canvas');c.width=480;c.height=270;const q=c.getContext('2d');q.fillStyle=on?'#fbfaf4':'#1b1f23';q.fillRect(0,0,480,270);if(on){q.save();q.translate(240,140);q.scale(.44,.44);q.translate(-500,-300);const b=Object.assign(Object.create(Book),{still:1,i});try{pg.draw(q,b)}catch(e){console.warn(e)}q.restore()}
      g.append(el('button.scene',{disabled:!on,onclick:()=>{Snd.fx.ui();const home=()=>slate(()=>{title();book('story')},1);slate(()=>Book.play(i,home),1)}},el('div.pic',{},c),el('div.in',{},el('h3',{},on?pg.name:'?'),el('div.finds',{},on?'Watch it again':i<6?'After scene '+(i+1):i==6?'After the credits':'For somebody who finds the Director in all seven scenes, or all seven postcards'))))});
      body.append(el('p.lead',{},'Pages from the Director\u2019s sketchbook. He says they aren\u2019t part of the game.'),g)}
    if(tab=='flowers'){const all=Object.keys(FLOWERS),n=all.filter(k=>save.flowers[k]).length;body.append(el('p.lead',{},n+' of '+all.length+' kinds opened. Everything written here is true, except the paper one.'),el('div.grid',{},all.map(k=>{const on=!!save.flowers[k];return item(on,q=>{q.scale(1.5,1.5);if(k=='queen')q.scale(.86,.86);q.drawImage(bloomSpr(k),-42,-42,84,84)},FLOWERS[k][0],on?FLOWERS[k][1]:k=='queen'?'Almost nobody has seen this one open.':'Not opened yet.')})))}
    if(tab=='friends'){const all=Object.keys(FRIENDS),n=all.filter(k=>save.friends[k]).length;body.append(el('p.lead',{},n+' of '+all.length+' met.'),el('div.grid',{},all.map(k=>{const on=!!save.friends[k],d=FRIENDS[k][1];return item(on,q=>FACE[k](q),FRIENDS[k][0],on?(typeof d=='function'?d(save.friends[k]):d):'You haven\u2019t met.')})))}
    if(tab=='post'){body.append(el('p.lead',{},cardTotal()+' of 7 found. There is one hidden in every scene, and some need a move that you haven\u2019t learned yet.'));CARDS.forEach((s,i)=>{const v=save.lv[i];body.append(v?.card?postOf(i):el('div.page.no',{},el('h3',{},'SCENE '+(i+1)),el('p',{},v?.done?CARDHINT[i]+(save.can[CARDFOR[i]]?'. You could reach it now.':'. You can\u2019t reach it yet.'):'Not filmed yet.')))})}
    if(tab=='scenes'){body.append(el('p.lead',{},reelTotal()+' of 7 found. There is one hidden in every scene.'));REELS.forEach((r,i)=>{const on=save.lv[i]?.reel;body.append(el('div.page'+(on?'':'.no'),{},el('h3',{},'DELETED SCENE '+(i+1)+(on?': '+r[0].toUpperCase():'')),el('p',{},on?r[1]:'Hidden somewhere in scene '+(i+1)+'.')))})}
    if(tab=='awards'){const all=Object.keys(AWARDS),n=all.filter(k=>save.awards[k]).length;body.append(el('p.lead',{},n+' of '+all.length+' won.'),el('div.grid',{},all.map(k=>{const on=!!save.awards[k];return el('div.it'+(on?'':'.no'),{},pic(62,trophy),el('div',{},el('h3',{},AWARDS[k][0]),el('p',{},AWARDS[k][1]+'.')))})))}
    if(tab=='wear'){checkPetals();const had=save.petals||['rose'],ring=fullRing(),n=ring.length;pickAt=Math.min(pickAt,n-1);const c=document.createElement('canvas');c.width=c.height=560;c.className='head';const q=c.getContext('2d');q.translate(280,286);q.scale(.86,.86);
      q.save();q.rotate(placeOf(pickAt,n));q.fillStyle='#ffffff2e';q.beginPath();q.ellipse(0,-190,118,150,0,0,TAU);q.fill();q.restore();q.translate(-355,-505);face(q,{ring,spin:0,lw:14,eye:1.3,fit:save.fit,out:'#fff',happy:0});
      c.onclick=e=>{const r=c.getBoundingClientRect(),a=Math.atan2(e.clientX-r.x-r.width/2,-(e.clientY-r.y-r.height/2));let b=9;for(let i=0;i<n;i++){const d=Math.abs(Math.atan2(Math.sin(a-placeOf(i,n)),Math.cos(a-placeOf(i,n))));if(d<b){b=d;pickAt=i}}Snd.fx.tick();book('wear')};
      const h=ring[pickAt],film=filmOf('d:'+h,150),list=[[film,'d:'+h]];
      body.append(el('p.lead',{},n+' petals. Tap one to choose it, then give it a color. Every color is a dance, and dancing uses the petal up.'),
        el('div.dress',{},c,el('div',{},el('div.sws',{},HUES.map(k=>el('button.sw',{'aria-label':hasHue(k)?k:'Not found yet','aria-pressed':String(k==h),disabled:!hasHue(k),style:'--a:'+TINT[k][0]+';--b:'+TINT[k][1]+';--c:'+TINT[k][2],onclick:()=>{fullRing();save.ring[pickAt]=k;persist();Snd.fx.bloom();Snd.fx.heart(HUES.indexOf(k));book('wear')}},hasHue(k)?'':'?'))),el('div.dnc',{},film,el('div',{},el('h3',{},DANCES[h][0]),el('p',{},DANCES[h][1]+'.'))))),
        el('h3.sub2',{},'Shape'),el('p.lead',{},'Golden hearts found: '+goldTotal()+' of 21. Find more for new shapes.'),el('div.grid',{},Object.keys(PETALS).map(k=>{const on=had.includes(k);
      const e=el('button.it.wear'+(on?'':'.no'),{'aria-pressed':String(save.fit==k),disabled:!on,onclick:()=>{save.fit=k;if(P)P.fit=k;persist();Snd.fx.bloom();Snd.fx.power();book('wear')}},pic(104,q=>{q.translate(0,34);q.scale(.72,.72);guy(q,{x:0,y:0,vx:0,vy:0,face:1,sq:0,step:0,n:0,ring,spin:0,ground:1,ouch:0,happy:0,fly:0,fit:k,out:'#fff'})}),el('h3',{},on?PETALS[k][0]:'?'),el('p',{},on?(save.fit==k?'Wearing':'Put on'):PETALS[k][2]));return e})));setTimeout(()=>films(list),30)}
    const top=pop.querySelector('.scroll')?.scrollTop,was=pop.dataset.tab;open('',card('Scrapbook',back,el('div.tabs',{role:'tablist'},Object.keys(names).map(k=>el('button',{role:'tab','aria-selected':String(k==tab),onclick:()=>{Snd.fx.paper();book(k)}},names[k]))),body));
    if(was==tab&&top)body.scrollTop=top;pop.dataset.tab=tab;pop.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  }
  let from='title';const back=()=>from=='pause'?pause(1):title();
  const trophy=q=>{q.fillStyle='#ffcf3f';rrect(q,-22,-36,44,40,14);q.fill();q.lineWidth=6;q.strokeStyle='#ffcf3f';q.beginPath();q.arc(-24,-20,11,1.4,4.8);q.stroke();q.beginPath();q.arc(24,-20,11,-1.7,1.7);q.stroke();q.fillRect(-5,2,10,18);q.fillStyle='#8a5a36';rrect(q,-20,18,40,14,4);q.fill();q.save();q.translate(0,-18);q.scale(.52,.52);q.drawImage(bloomSpr('daisy'),-42,-42,84,84);q.restore()};
  const still={vx:0,vy:0,ph:0,x:0,y:0};
  const FACE={four:q=>bee(q,{x:0,y:4,on:1,s:2.2}),gary:q=>snail(q,{x:0,y:26,gary:1,d:1,s:1.35}),dot:q=>{q.scale(1.7,1.7);ladybug(q,{x:0,y:13})},flutter:q=>{q.scale(1.25,1.25);wings(q,.95,.9,'#ff9a2e','#ffd877');q.fillStyle='#2a1a22';el2(q,0,0,2.6,12)},franklin:q=>frog(q,{x:0,y:26,tie:1,s:1.25}),josephine:q=>frog(q,{x:0,y:26,pearls:1,s:1.2,c:['#dfe58a','#9fb044','#5f7422']}),carol:q=>carol(q,6,2,-.25,.2,.9),duchess:q=>{q.scale(.72,.72);duchess(q,{x:-64,y:0,w:120})},harold:q=>{q.scale(.29,.29);q.drawImage(haroldSpr(1),-170,-170,340,340)},maybe:q=>{if(save.lv[3]?.done){q.scale(1.35,1.35);q.drawImage(bloomSpr('dandelion'),-42,-42,84,84)}else{q.scale(1.6,1.6);maybe(q,{x:0,y:24,noglow:1})}},worm:q=>{q.scale(.62,.62);worm(q,{x:-74,y:-18,w:110})},keith:q=>{q.translate(0,8);q.scale(1.2,1.2);mole(q,{up:1,w:0})},temp:q=>{if(save.done)q.scale(.8,.8);temp(q,{x:0,y:save.done?44:24,tree:save.done})},potatoes:q=>{for(let i=0;i<3;i++)bee(q,{x:-24+i*24,y:i%2?-14:12,on:1,pot:i+1,s:.95})},weed:q=>{q.scale(.29,.29);q.drawImage(weedHead(),-180,-165,360,330);for(const s of[-1,1]){q.fillStyle='#1d2126';el2(q,s*40,-24,10,12)}q.fillStyle=RED;el2(q,0,34,25,23)},duck:q=>{q.scale(.72,.72);duck(q,{x:-56,y:-12,w:100,tint:1})},iris:q=>irisPic(q),director:q=>{q.translate(0,42);q.scale(1.12,1.12);director(q,{happy:1,bloom:save.trueEnd?1:0})}};
  const el2=(q,x,y,a,b)=>{q.beginPath();q.ellipse(x,y,a,b,0,0,TAU);q.fill()};

  /* ---------- settings ---------- */
  function settings(goBack){
    const S=save.set,seg=(k,opts,f)=>el('div.seg',{},opts.map(([v,n])=>el('button',{'aria-pressed':String(S[k]==v),onclick:()=>{S[k]=v;persist();f?.(v);Snd.fx.ui();settings(goBack)}},n)));
    const slide=(k,name)=>el('label',{},el('span',{},name),el('input',{type:'range',min:0,max:1,step:.05,value:S[k],'aria-label':name,oninput:e=>{S[k]=+e.target.value;Snd.volume(k,S[k]);persist()},onchange:()=>k=='sfx'?Snd.fx.heart(3):k=='vox'&&!Dir.busy&&Dir.say(PROLOGUE.a,{p:2})}));
    const top=pop.querySelector('.set')?.parentNode.scrollTop;
    open('',card('Settings',goBack,el('div.scroll',{},el('div.set',{},
      slide('music','Music'),slide('sfx','Sounds'),Dir.real&&S.talk&&S.voice=='speak'?slide('vox','His voice'):null,
      Snd.phone&&VERSION?el('div.line',{},el('span',{},'No sound?',el('small',{},'Phones sometimes go quiet after you\u2019ve been in another app')),btn('Fix it',()=>silent(()=>settings(goBack)))):null,
      navigator.audioSession?el('div.line',{},el('span',{},'Play on silent',el('small',{},'Lets you hear him when your phone is switched to silent')),seg('loud',[[0,'Off'],[1,'On']],()=>Snd.loud())):null,
      el('div.line',{},el('span',{},'Commentary',el('small',{},['Nobody talks. Story scenes keep their subtitles','He tells the story, and leaves you to play','He has opinions about everything you do'+(Dir.real?', and he mumbles those':'')][S.talk]||'')),seg('talk',[[0,'Off'],[1,'Story only'],[2,'Everything']],v=>{Dir.hush();if(v)Dir.say(v>1?'Oh, good. Now, where was I?':PROLOGUE.a,{p:2})})),
      S.talk?el('div.line',{},el('span',{},'His voice',el('small',{},Dir.can?'How he tells it':'This browser has no voice, so he mumbles')),seg('voice',[...(Dir.can?[['speak','Out loud']]:[]),['mumble','Mumbled'],['off','Subtitles']],v=>{Dir.hush();Dir.say(v=='speak'?Dir.real?PROLOGUE.a:'Can you hear me? Good. That goes for both of us.':v=='mumble'?'I\u2019ll keep my voice down.':'I\u2019ll just write it down for you.',{p:2})})):null,
      S.talk&&Dir.can&&!Dir.real&&S.voice=='speak'?el('div.line',{},el('span',{},'Recast the Director',el('small',{},'Try another of your device\u2019s voices')),btn('Next actor',()=>{const n=Dir.recast();Dir.hush();Dir.say(pick(['Hello. I\u2019m the new Director. I\u2019ve always been the Director.','I\u2019ve been replaced. By me.','This is my real voice. The other one was an impression.','Same cactus. New throat.']),{p:2,must:1});if(n)toast(n)})):null,
      el('div.line',{},el('span',{},'Perennial mode',el('small',{},'His petals never fall off. Good for relaxing, or for small children.')),seg('perennial',[[0,'Off'],[1,'On']])),
      el('div.line',{},el('span',{},'Thumb controls',el('small',{},'Which side the stick is on')),seg('swap',[[0,'Stick left'],[1,'Stick right']],v=>document.body.classList.toggle('swap',!!v))),
      el('div.line',{},el('span',{},'Your last self',el('small',{},'Plays your best take next to you when you repeat a scene')),seg('echo',[[1,'On'],[0,'Off']])),
      el('div.line',{},el('span',{},'Screen shake'),seg('shake',[[1,'On'],[0,'Off']])),
      bigScreen()?el('div.line',{},el('span',{},'Full screen'),bigScreen()):null,
      el('div.line',{},el('span',{},'Start all over',el('small',{},'Forgets everything saved on this device')),btn('Erase',()=>ask('Erase everything?','Scenes, golden hearts, friends and outtakes will all be gone.',['Keep it',()=>settings(goBack)],['Erase it all',()=>{try{localStorage.removeItem(SKEY);for(let i=0;i<7;i++)localStorage.removeItem(Echo.key(i))}catch{}save=freshSave();location.reload()}]))),
      VERSION?el('button.ver',{onclick:e=>{const b=e.currentTarget,a=Snd.report;b.textContent='Listening\u2026';setTimeout(()=>{b.replaceChildren('Version '+VERSION,el('br'),'Sound: '+a,el('br'),'One second later: '+Snd.report)},1000)}},'Version '+VERSION):null
    ))));if(top)pop.querySelector('.set').parentNode.scrollTop=top;
  }
  function ask(title,text,a,b){open('',el('div.card',{style:'width:min(100%,460px)',role:'alertdialog','aria-label':title},el('div',{style:'padding:24px 24px 26px;text-align:center'},el('h2',{style:'font-size:30px;margin-bottom:8px'},title),el('p',{style:'color:var(--dim);margin-bottom:18px'},text),el('div.row',{},btn(a[0],a[1],'b.go'),btn(b[0],b[1])))))}

  /* ---------- pause ---------- */
  let pausedAt=0;
  function pause(again){
    if(giftBox||Aud.box?.isConnected){saveNow();return}                            // a card is waiting to be read: that is already a pause
    if(mode=='play'){mode='pause';pausedAt=Date.now();save.stats.pauses++;if(cine||save.set.talk<2)Dir.hold();else Dir.chop();letGo();saveNow()}else if(mode!='pause'&&!again)return;from='pause';
    open('',el('div.menu',{},el('h1',{},'Paused'),Run?.i==AUD?null:noteOf(),btn('Keep going',resume,'b.go'),el('div.row',{},btn('Scrapbook',()=>book()),btn('Settings',()=>settings(()=>pause(1)))),el('div.row',{},Run?.i==AUD?null:btn('Last mark',()=>{close();Dir.hush();mode='play';P.pet=0;Run.takes--;Run.cuts--;cut('again')}),btn('Leave the set',()=>{saveNow();from='title';leave()})),spare(awayT)));
  }
  function resume(){close();from='title';mode='play';letGo();Dir.carry();const s=(Date.now()-pausedAt)/1e3;if(awayT){const a=awayT;awayT=0;React.from('away',a,{gap:0,p:2});return}if(s>4&&s<900)React.from('paused',s,{gap:0,p:2,chance:.75})}
  /* The page itself, started again: to get a newer version, or because a phone stays silent. He comes straight back to where he was */
  let newer=0;
  function again(){saveNow();try{sessionStorage.setItem('again',from=='pause'&&Run&&Run.i<7?Run.i+1:0)}catch{}location.reload()}
  const silent=back=>ask('No sound?','Is the phone switched to silent? If it isn\u2019t, it may have stopped listening to this page while you were in another app. Starting the game again fixes that, and you\u2019ll come back to your last mark.',['Start again',again],['Not now',back]);
  /* one small button, only when there's a reason for it */
  const spare=away=>newer?btn('Get the new version',again,'tiny'):away&&Snd.phone&&VERSION?btn('No sound?',()=>silent(()=>pause(1)),'tiny'):null;
  /* somebody is back. Is there a newer version by now? */
  async function returned(){
    const put=()=>{const m=pop.querySelector('.menu');if(m&&!pop.hidden&&(mode=='pause'||mode=='title')&&!m.querySelector('.tiny')){const b=spare(mode=='pause'&&awayT);if(b)m.append(b)}};put();
    if(VERSION)try{const s=await(await fetch('index.html',{cache:'no-store'})).text(),v=+(s.match(/\?v=(\d+)/)||[])[1];if(v>VERSION){newer=v;pop.querySelector('.menu .tiny')?.remove();put()}}catch{}
  }
  /* a mark is only saved at marks, so note what has been found since */
  const saveNow=()=>{if(save.cur&&Run&&save.cur.i==Run.i){save.cur.time=Math.round(Run.time);save.cur.gold=Run.gold;save.cur.reel=Run.reel;save.cur.spot=Run.spot}persist(1)};
  function leave(){slate(()=>{L=null;P=null;title()},1)}

  /* ---------- a photograph to send to somebody ---------- */
  function photo(){
    const c=document.createElement('canvas'),w=c.width=1080,h=c.height=1350,q=c.getContext('2d'),i=lastShot?.i??6,last=i==6&&save.done,v=lvs(i);
    q.fillStyle=lin(q,0,h,...SKY[i].slice(0,2));q.fillRect(0,0,w,h);q.fillStyle='#00000024';q.fillRect(0,0,w,h);
    q.save();q.translate(w/2,560);q.rotate(-.026);q.shadowColor='#0008';q.shadowBlur=44;q.shadowOffsetY=18;q.fillStyle='#fbfaf4';rrect(q,-486,-506,972,1010,14);q.fill();q.shadowColor='#0000';
    if(lastShot)q.drawImage(lastShot,-450,-470,900,640);
    q.textAlign='center';q.fillStyle='#1e1f21';let z=66;const name=last?'I finished Flower Guy':SCENES[i].name;do{q.font=z+'px '+BIG;z-=2}while(q.measureText(name).width>880);q.fillText(name,0,258);
    q.font='700 32px '+TYPE;q.fillStyle='#8a3a4a';q.fillText('SCENE '+(i+1)+', TAKE '+(lastShot?.take||1),0,306);
    q.font='800 34px '+BODY;q.fillStyle='#1e1f21';const words=('\u201C'+(last?'That was you. The whole time.':quote)+'\u201D').split(' '),lines=[''];for(const s of words){const n=lines[lines.length-1]+(lines[lines.length-1]?' ':'')+s;if(q.measureText(n).width>800)lines.push(s);else lines[lines.length-1]=n}
    lines.slice(0,3).forEach((s,k)=>q.fillText(s,0,366+k*44));q.font='700 26px '+TYPE;q.fillStyle='#6b7078';q.fillText('THE DIRECTOR',0,366+Math.min(3,lines.length)*44+2);q.restore();
    q.save();q.translate(150,1318);q.scale(2.05,2.05);guy(q,{x:0,y:0,vx:0,vy:0,face:1,sq:0,step:0,n:0,ring:fullRing(),spin:0,ground:1,ouch:0,happy:1,fly:0,fit:save.fit,out:'#fff',h:88,lx:.4});q.restore();
    q.textAlign='left';if(logoPic?.naturalWidth)q.drawImage(logoPic,272,1112,440,440*190/732);else lettering(q,'Flower Guy',290,1206,74,'#fff');q.textAlign='left';q.font='800 33px '+BODY;q.lineWidth=8;q.lineJoin='round';q.strokeStyle='#1e1f21';for(const[s,y,col]of[[v.best+' hearts, '+Math.round(v.bloom*100)+'% in bloom',1262,'#dde288'],['Play: '+PAGE.replace(/https?:\/\/|\/$/g,''),1308,'#fff']]){q.strokeText(s,290,y);q.fillStyle=col;q.fillText(s,290,y)}
    return c;
  }
  let quote='And, cut. Lovely.';
  async function sharePhoto(){
      /* made on the spot rather than with toBlob, because a phone only allows sharing straight after a tap */
      const bin=atob(photo().toDataURL('image/jpeg',.92).split(',')[1]),raw=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)raw[i]=bin.charCodeAt(i);const f=new Blob([raw],{type:'image/jpeg'});
      const file=new File([f],'flower-guy.jpg',{type:'image/jpeg'}),text=(save.done&&lastShot?.i==6?shareText():'A flower with legs, and a Director with notes.')+' '+PAGE;
      if(navigator.canShare?.({files:[file]})&&touchy())try{await navigator.share({files:[file],text});return}catch(x){if(x.name=='AbortError')return}
      const u=URL.createObjectURL(f),v=el('div.photo',{role:'dialog','aria-label':'Your photo',onclick:x=>{if(x.target==v){v.remove();URL.revokeObjectURL(u)}}},el('img',{src:u,alt:'Your photo'}),el('div.row',{},el('a.b.go',{href:u,download:'flower-guy.jpg'},'Save it'),btn('Close',()=>{v.remove();URL.revokeObjectURL(u)})));document.body.append(v);
  }

  /* ---------- end of a scene ---------- */
  function finish(){const go=Portal.on;setTimeout(()=>{snapNow('end')},go?480:120);if(!go)setTimeout(()=>{if(mode=='win')Dir.line('finish',{must:1,extra:1})},500);setTimeout(()=>{if(mode=='win')results()},go?TRIP*1000:2500)}
  function verdict(b){if(b>=.995)return'Every flower in the scene. Every single one.';if(!Run.cuts&&!Run.hits)return'One take, not a scratch. I didn\u2019t even sit down.';if(!Run.cuts)return'One take. We\u2019re ahead of schedule. We\u2019ve never been ahead of schedule.';if(Run.takes<4)return'Take '+Run.takes+'. That\u2019s the one we\u2019ll use.';return Run.takes+' takes. You know what they call that? Wanting to.'}
  /* numbers that count up to where they are going */
  function tally(node,from,to,ms,wait=0){if(calm||from==to)return;const t0=performance.now()+wait;let was=-1;node.textContent=from;(function go(){if(!node.isConnected)return;const k=cl((performance.now()-t0)/ms,0,1),n=Math.round(lerp(from,to,1-(1-k)**2));if(n!=was){node.textContent=n;if(was>=0&&k<1)Snd.fx.heart(Math.floor(k*12));was=n}if(k<1)requestAnimationFrame(go);else node.textContent=to})()}
  function results(){
    if(mode=='results')return;Dir.hush();later.splice(0).forEach((a,i)=>setTimeout(()=>toast(...a),1500+i*650));
    save.stats.wraps=(save.stats.wraps||0)+1;if(!Run.hits&&!Run.cuts)save.stats.whole=(save.stats.whole||0)+1;
    quote=verdict(L.decor.length?Run.blooms/L.decor.length:1);const i=Run.i,b=L.decor.length?Math.min(1,Run.blooms/L.decor.length):1,v=lvs(i),sh=(save.shots[i]||[]).find(x=>x.k=='end'),stat=(n,s)=>el('div',{},el('b',{},n),el('small',{},s));mode='results';from='title';Dir.ready(Math.min(6,i+1),PAGES[i]?.say||[],Object.values(BETWEEN));
    open('',el('div.card',{style:'width:min(100%,780px)'},el('div.done',{},el('div.pola',{},sh?el('img',{src:sh.u,alt:'The moment the scene ended'}):null,'Scene '+(i+1)+', take '+Run.takes),
      el('div',{},el('h2',{},save.set.talk<2?SCENES[i].name:'Cut. Print it.'),el('p.say',{},save.set.talk<2&&TALE[i]?.finish||verdict(b)),el('div.stats',{},stat(Run.hearts,Run.newBest?'hearts, a best':'hearts'),stat(Math.round(b*100)+'%','in bloom'),stat(clock(Run.time),'on film'),stat(Run.takes,Run.takes==1?'take':'takes')),el('div.finds',{},finds(v,i),el('span.purse',{html:HEARTSVG(RED,18)+'<i>'+save.purse+'</i> to spend'})),
        (()=>{const n=CARDFOR.map((m,i)=>i).filter(cardNear);return n.length?el('p.tip',{html:ENVELOPE(1,20)+'A postcard is within reach in scene '+(n[0]+1)}):null})(),
        el('div.row',{},i<6?btn('Next',()=>onward(i),'b.go'):btn('Title',leave,'b.go'),shedBtn(after(i)),btn('Photo',sharePhoto),btn('Again',()=>go(i)),btn('Menu',leave))))));
    {const h=pop.querySelector('.stats b'),p=pop.querySelector('.purse i');if(h)tally(h,0,Run.hearts,900,350);if(p)tally(p,Math.max(0,save.purse-Run.hearts),save.purse,1100,900)}
    noteTick();if(b>=.995)React.from('allbloom',0,{gap:0,p:2});else if(!Run.hits)React.from('clean',0,{gap:3});
  }

  /* ---------- credits, made out of how the player actually played ---------- */
  function shareText(){const S=save.stats;return'I finished Flower Guy. '+S.blooms.toLocaleString('en')+' flowers opened, '+plural(S.falls+S.takes,'fall')+', one cactus.'}
  async function share(e){const text=shareText(),b=e.target;try{if(navigator.share&&touchy()){await navigator.share({title:'Flower Guy',text,url:PAGE});return}}catch(x){if(x.name=='AbortError')return}
    try{await navigator.clipboard.writeText(text+' '+PAGE);b.textContent='Copied, ready to paste'}catch{b.replaceWith(el('p',{style:'user-select:text;-webkit-user-select:text'},text+' '+PAGE))}}
  function credits(){
    mode='credits';L=null;P=null;cine=lock=0;acts=[];ready(titleI=6);Snd.track('credits',1,.6);Snd.place(SCENES[6].amb);const S=save.stats,F=save.friends,out=shotList(),cast=[['Flower Guy','You'],['Your '+(touchy()?'thumbs':'fingers'),'Themselves'],['Four','A bee'],['Franklin','Early'],['Josephine','Also early'],['Carol','A vegetarian'],['Duchess','Herself'],['Harold','Turned'],['Maybe','A flower'],['Keith','Hoping'],['The 8:15','On time'],['Temp','A tree'],['One, Two and Three','Bees'],['The Weed','Extremely scary'],['The duck','Not a platform'],['Gary','Gary'],['The orchestra','Versilian Studios'],['The Director',save.trueEnd?'A flower':'Not in the game']];
    const roll=el('div.roll',{},el('div',{},el('h1',{html:logoSVG(1)}),el('p.type',{},'The Director\u2019s Cut'),save.sig?signed():null),el('div',{},el('h2',{},'Cast'),el('dl',{},cast.flatMap(([a,b])=>[el('dt',{},a),el('dd',{},b)]))),
      out.length?el('div',{},el('h2',{},'Outtakes'),el('div.out',{},out.slice(0,14).map(s=>el('div.pola',{},el('img',{src:s.u,alt:''}),plaque(s))))):el('div',{},el('h2',{},'Outtakes'),el('p',{},'There weren\u2019t any. The Director checked twice.')),
      el('div',{},el('h2',{},'Your part in it'),el('dl',{},[['Flowers opened',S.blooms.toLocaleString('en')],['Hearts',S.hearts.toLocaleString('en')],['Jumps',S.jumps.toLocaleString('en')],['Bells bitten',S.bites],['Falls',S.falls+S.takes],['Times you got up',S.falls+S.takes],['Stood still, just looking',spoken(S.still)],['Time on set',spoken(S.time)],['Found the Director',spotTotal()+' of 7']].flatMap(([a,b])=>[el('dt',{},a),el('dd',{},String(b))]))),
      el('p',{},'No flowers were harmed. Several were startled.'),el('div',{},el('h2',{},'Thank you for looking.'),el('div.row',{style:'margin-top:20px'},btn('One more page',()=>Book.last(),'b.go')),el('div.row',{style:'margin-top:12px'},btn('Tell somebody',share),lastShot?btn('Photo',sharePhoto):null,btn('Back to the garden',()=>{slate(title,1)}))));
    open('credits',roll);let hold=0;pop.onwheel=pop.ontouchstart=pop.onpointerdown=()=>{hold=performance.now()+2600};const t0=performance.now();let last=t0;
    (function crawl(n){if(mode!='credits'){pop.onwheel=pop.ontouchstart=pop.onpointerdown=null;return}const d=Math.min(60,n-last||0);last=n;if(n>hold&&!calm)creep+=d*.052;else creep=pop.scrollTop;if(n>hold)pop.scrollTop=creep;requestAnimationFrame(crawl)})(t0);
    setTimeout(()=>{if(mode=='credits'){const A=(save.set.talk<2?TALE:LINES)[6];Dir.say(A.after,{p:2});Dir.say(A.after2,{p:2,must:1,extra:1})}},calm?9000:42000);
  }
  /* their own name on it, the way they signed it */
  function signed(){const c=el('canvas.sig',{width:640,height:170,'aria-label':'Your signature'}),q=c.getContext('2d');signature(q,save.sig,0,0,640,170,7,'#dde288');return el('div.signed',{},el('p',{},'Starring'),c)}
  let creep=0;
  return Object.assign(api,{postcard,postOf,open,heartSvg:HEARTSVG,gift,giftDone,gone,films,filmOf,title,scenes,book,settings,pause,resume,finish,results,credits,hud,saved,toast,close,open,ready,leave,ask,saveNow,returned,el,btn,reset(){seenHud='';from='title';creep=0;gone()}});
})();
