'use strict';
/* The automated player.
   When it has to work something out, it copies the world, tries about a hundred moves a few seconds ahead, and picks one.
   Everything it presses goes on a tape, and a tape can be played back in a few milliseconds. */
const Bot={
  tape:null,
  /* one tick of the real game with these buttons: 1 left, 2 right, 4 jump, 8 stretch, 16 jump pressed just now, 32 hurry the scene along */
  tick(b){
    if(this.tape)this.tape.push(b);
    if(b&16)press('jump',0),press('jump',1);
    keys.left=b&1?1:0;keys.right=b&2?1:0;keys.jump=b&4?1:0;keys.up=b&8?1:0;keys.down=b&64?1:0;if(b&32)hurry();if(b&128)dance(wearing().find(Boolean));
    step(1/60);Dir.step(1/60);
  },
  MOVES:(()=>{const a=[];
    for(const d of[1,-1,0]){a.push({d,len:.7});a.push({d,len:.35});
      for(const j of d?[0,.14,.3]:[0])for(const h of[.1,.32,.9,2.6])a.push({d,j,h});
      for(const j of[0,.2])for(const u of[[.18,.9],[.42,1.2]])for(const h of[.5,2.6])a.push({d,j,h,u:j+u[0],v:j+u[0]+u[1]});
      a.push({d,u:0,v:.7,min:.7});a.push({d,u:.15,v:.9,min:.9,j:.9,h:2})}
    for(const c of[.35,.6,.9])for(const h of[.32,.9])a.push({d:1,j:0,h,c,e:0});for(const c of[.4,.7])a.push({d:1,j:0,h:.9,c,e:-1},{d:-1,j:0,h:.9,c,e:1});for(const c of[.5,.9])a.push({d:0,j:0,h:.9,c,e:1},{d:0,j:0,h:.9,c,e:-1});
    /* the moves that friends give him: a push in mid-air, and planting himself */
    for(const d of[1,-1,0])for(const[j2,h2]of[[.34,.5],[.42,2.6],[.56,1.1]])a.push({d,j:0,h:.26,j2,h2,has:'boost'});a.push({d:1,j2:.05,h2:2.4,has:'boost'},{d:0,j:0,h:.3,p:.36,has:'plant',min:.8},{d:0,p:0,len:.8,has:'plant'});for(const d of[1,-1])a.push({d,climb:.5,len:3.4,min:3.3,has:'grip'});return a})(),
  bits(m,s,was){const d=m.c!=null&&s>=m.c?m.e:m.d,j=m.j!=null&&s>=m.j&&s<m.j+m.h||m.climb&&s%m.climb<.22||m.j2!=null&&s>=m.j2&&s<m.j2+m.h2;return(d<0?1:0)|(d>0?2:0)|(j?4:0)|(m.u!=null&&s>=m.u&&s<m.v?8:0)|(j&&!was?16:0)|(m.p!=null&&s>=m.p&&s<m.p+.3?64:0)},
  /* what would happen if he did each of these? score(best distance to the target) or score(place) */
  think(goal,aim){
    const S={P:{...P},pl:L.plats.map(m=>({...m})),fo:L.foes.map(f=>({...f})),side:L.side,t,jbuf,k:{...keys},shake,shown:{...L.shown},st:{...save.stats}},o={P,pl:L.plats,fo:L.foes,sp:L.springs,ho:L.hooks,ca:L.carol,ri:L.rings,yes:L.yes,fl:Run.flips,dice:DICE.get()},pi=o.pl.indexOf(P.plat),hi=o.ho.indexOf(P.hook);
    const near=o.pl.map((m,i)=>i).filter(i=>Math.abs(o.pl[i].x-P.x)<1900),nf=o.fo.map((m,i)=>i).filter(i=>!o.fo[i].dead&&Math.abs(o.fo[i].x-P.x)<900),dt=1/60;let best=null,bs=-Infinity;SIM=1;
    for(const m of this.MOVES){
      if(m.has&&!save.can[m.has])continue;
      P={...S.P};L.plats=near.map(i=>({...S.pl[i],src:i}));P.plat=pi<0?null:L.plats.find(m=>m.src==pi)||null;if(P.carry)P.carry={...P.carry};L.foes=nf.map(i=>({...S.fo[i]}));L.springs=o.sp.map(s=>({...s}));L.hooks=o.ho.map(s=>({...s}));P.hook=hi<0?null:L.hooks[hi];L.side=S.side;t=S.t;jbuf=0;axis=0;L.rings=[];
      let k=0,was=S.k.jump,mn=aim?aim():0,mt=0;const T0=m.len||3.4;
      for(let s=0;s<T0;s+=dt){
        const b=this.bits(m,s,was);was=b&4;if(b&16)jbuf=.14;keys.left=b&1;keys.right=b&2;keys.jump=b&4;keys.up=b&8;keys.down=b&64;
        stepPlats(dt);stepPlayer(dt);t+=dt;if(P.dead)break;for(const f of L.foes){if(f.dead)continue;stepFoe(f,dt);touchFoe(f)}
        for(const h of L.thorns)if(P.x+12>h.x+6&&P.x-12<h.x+T-6&&P.y>h.y-20&&P.y-P.h<h.y)hurt('thorn',h.x+T/2);
        for(const q of L.springs)if(Math.abs(q.x-P.x)<38&&P.vy>=0&&P.y>q.y-30&&P.y<=q.y+5&&(P.vy>60||P.ground)){jump(q.v);P.boost=1}
        if(P.swim)P.bad=(P.bad||0)+.03;if(aim){const d=aim();if(d<mn){mn=d;mt=s}}k=s;if(s>.55&&P.ground&&s>(m.min||0))break;
      }
      const bad=(P.bad||0)*this.fear,sc=aim?(mn<40?400-mt*8-(P.dead?90:0):-(mn*.55+aim()*.45)/T*4-(P.dead?300:0)-(P.ground||P.hook?0:3))-bad-k*.4
        :goal(P.x/T,ROWS-P.y/T)-bad-(P.dead?1e5:0)-k*.9-(P.ground||P.swim?0:6)-(P.plat&&P.plat.k=='crumb'?.5:0)-(m.j||0)*(o.P.ground?.4:7)-(!o.P.ground&&m.j==null?1.5:0);
      if(!(sc<=bs)){bs=sc;best=m}
    }
    SIM=0;P=o.P;L.plats=o.pl;L.foes=o.fo;L.springs=o.sp;L.hooks=o.ho;L.side=S.side;L.carol=o.ca;L.rings=o.ri;L.shown=S.shown;L.yes=o.yes;t=S.t;jbuf=S.jbuf;Object.assign(keys,S.k);shake=S.shake;Run.flips=o.fl;Object.assign(save.stats,S.st);DICE.set(o.dice);return best;
  },
  fear:5,
  /* the boss: keep clear of the hand, then climb on it and stretch into his nose */
  fight(){const B=L.boss,h=B.hands[B.turn],mid=B.x+B.w/2;let d=0,j=0,u=0;const go=x=>{d=Math.sign(x)};
    if(B.st=='rest'&&B.tm<2.5){if(P.plat?.k=='hand'){const dx=B.hx-P.x;go(Math.abs(dx)>14?dx:0);u=Math.abs(dx)<46}else{const x=h.x-P.x;go(x);if(Math.abs(x)<150&&P.ground)j=1;if(!P.ground)j=P.vy<0;if(P.y<h.y-34)go(Math.abs(x)>8?x:0)}}
    else if(B.st=='aim'||B.st=='drop'){const x=P.x-h.x;if(Math.abs(x)<190)go(P.x<B.x+230?1:P.x>B.x+B.w-230?-1:x||1)}
    else go(Math.abs(mid-P.x)>60?mid-P.x:0);
    for(const b of B.bags)if(Math.abs(b.x-P.x)<70)go(P.x-b.x||1);
    return(d<0?1:0)|(d>0?2:0)|(j?4:0)|(u?8:0)|(j&&!keys.jump?16:0)},
  busy:()=>lock||cine||clapper||P.fell||P.cut||stop>0,
  /* play for real. goal(x,y) says how good a place is. way is a list of places to touch in order ([x,y] or [x,y,1] to stand there) */
  play({goal,way,until,sec=300,patience=40}){
    this.tape=[];const s0=t;let m=null,ms=0,bx=-Infinity,bt=t,wp=0,wt=t,n=0;
    const aim=way?()=>{const w=way[wp],x=w[0]*T,y=(ROWS-w[1])*T,ht=P.y-P.h-P.n;return w[2]?Math.hypot(x-P.x,y-P.y)+(P.ground?0:41):Math.hypot(x-P.x,y-cl(y,ht+10,P.y-8))}:null;
    while(mode=='play'&&t-s0<sec&&!until?.()){
      if(L.boss?.on==1&&!lock&&!cine&&!clapper&&!P.fell&&!P.cut){bt=t;m=null;if(L.boss.st=='down'){this.tick(16|4);this.tick(0)}else this.tick(this.fight());continue}
      if(this.busy()||P.dance){this.tick(cine&&++n%9==0?32:0);m=null;continue}
      if(L.coach=='dance'&&canDance()){this.tick(128);m=null;continue}
      if(L.leap&&!St.leapt&&P.ground&&P.x>L.leap[0]-T*2.4){for(let k=0;k<26;k++)this.tick(2|4|(k?0:16));for(let k=0;k<200&&!L.falling;k++)this.tick(2);m=null;bt=t;continue}
      if(aim){if(wp<way.length-1&&aim()<44){wp++;m=null;wt=t}if(wp&&t-wt>7){wp=0;m=null;wt=t}}
      if(!m||ms>=(P.ground?.16:.13)&&(P.ground||P.hook||ms>.2)&&!(m.lockd>ms)){m={...this.think(goal,aim)};ms=0;m.lockd=0;if((m.j!=null||m.climb)&&(P.ground||m.climb))m.lockd=m.p!=null?m.p+.3:m.climb?1.6:m.j2!=null?m.j2+.12:m.j>.4?m.j+.25:Math.min(.5,m.j+Math.min(m.h,.34));if(m.u!=null&&m.j==null)m.lockd=m.v}
      this.tick(this.bits(m,ms,keys.jump));ms+=1/60;
      if(goal&&P){const g=goal(P.x/T,ROWS-P.y/T);if(g>bx+.5){bx=g;bt=t}this.fear=t-bt>5?.6:5;if(t-bt>patience)break}
    }
    const tape=this.tape;this.tape=null;return tape;
  },
  replay(tape,until){for(const b of tape){if(mode!='play'||until?.())break;this.tick(b)}for(let i=0;i<30&&mode=='play'&&!until?.();i++)this.tick(0)}
};
/* tapes are stored as "buttons x ticks" pairs in base 36 */
Bot.pack=a=>{let s='';for(let i=0;i<a.length;){let n=1;while(a[i+n]===a[i])n++;s+=a[i].toString(36)+(a[i]<36?'':'')+'.'+n.toString(36)+' ';i+=n}return s.trim()};
Bot.unpack=s=>s.split(' ').flatMap(p=>{const[b,n]=p.split('.').map(x=>parseInt(x,36));return Array(n).fill(b)});
