'use strict';
/* Flower Guy: the Director's sketchbook. One page between scenes, drawn in pencil while he talks,
   and coloured in while he thinks. This is where the game comes from. */

const HER={draw:null};
const PAGES=(()=>{
 /* ---------- a pencil and some watercolour. Everything is drawn in a space 1000 wide and 700 high ---------- */
 const G='#4a5058',jit=(n,k)=>(rnd(n*1.37+k*37.1)-.5)*2.2;
 /* a line through some points: x,y, x,y, ... */
 const pen=(q,w,...p)=>{const k=boil(),n=p.length/2,X=i=>p[i*2]+jit(p[i*2]+i*3,k),Y=i=>p[i*2+1]+jit(p[i*2+1]+i*7,k);q.strokeStyle=G;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(X(0),Y(0));if(n<3)q.lineTo(X(1),Y(1));else{for(let i=1;i<n-1;i++)q.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);q.lineTo(X(n-1),Y(n-1))}q.stroke()};
 const oval=(q,w,x,y,a,b=a,s=0,e=TAU+.25)=>{const p=[];for(let i=0;i<=12;i++){const u=s+(e-s)*i/12;p.push(x+Math.cos(u)*a,y+Math.sin(u)*b)}pen(q,w,...p)};
 const box=(q,w,x,y,W,H)=>{pen(q,w,x-5,y,x+W+4,y);pen(q,w,x+W,y-4,x+W,y+H+5);pen(q,w,x+W+5,y+H,x-4,y+H);pen(q,w,x,y+H+4,x,y-5)};
 const hatch=(q,x,y,W,H,n=9,s=.5)=>{const a=q.globalAlpha;q.globalAlpha=a*.4;for(let i=0;i<n;i++){const u=(i+.5)/n;pen(q,1.4,x+W*u+H*s*.5,y,x+W*u-H*s*.5,y+H)}q.globalAlpha=a};
 const inkOver=(q,c,a,shape)=>{const g=q.globalAlpha;q.globalCompositeOperation='multiply';q.fillStyle=q.strokeStyle=c;q.beginPath();shape();q.globalAlpha=g*a;q.fill();q.globalAlpha=g*a*.45;q.lineWidth=6;q.lineJoin='round';q.stroke();q.globalAlpha=g;q.globalCompositeOperation='source-over'};
 /* a soft patch of colour, and one with straight sides */
 const wash=(q,c,a,...p)=>inkOver(q,c,a,()=>{const n=p.length/2,m=i=>[(p[i*2]+p[(i+1)%n*2])/2,(p[i*2+1]+p[(i+1)%n*2+1])/2];q.moveTo(...m(0));for(let i=1;i<=n;i++){const j=i%n;q.quadraticCurveTo(p[j*2],p[j*2+1],...m(j))}q.closePath()});
 const flat=(q,c,a,x,y,W,H)=>inkOver(q,c,a,()=>{q.moveTo(x+3,y+2);q.lineTo(x+W+2,y+4);q.lineTo(x+W-1,y+H+3);q.lineTo(x+1,y+H-1);q.closePath()});
 const note=(q,s,x,y,z=17,r=0,c=G)=>{q.save();q.translate(x,y);q.rotate(r);q.fillStyle=c;q.font='700 '+z+'px '+TYPE;q.textAlign='center';q.fillText(s,0,0);q.restore()};
 const bubbleOf=(q,s,x,y,dx=-20)=>{q.font='700 17px '+TYPE;const w=Math.max(58,s.length*10.6+26);q.fillStyle='#fffefa';el(q,x,y-6,w/2+4,26);oval(q,2.2,x,y-6,w/2,24);q.fillStyle='#fffefa';poly(q,x+dx-6,y+13,x+dx+12,y+15,x+dx-4,y+30);q.fill();pen(q,2,x+dx-7,y+16,x+dx-4,y+32,x+dx+12,y+17);note(q,s,x,y)};
 const tune=(q,x,y,s=1,c='#e2637f')=>{q.save();q.translate(x,y);q.scale(s,s);q.fillStyle=q.strokeStyle=c;q.lineWidth=2.6;el(q,-7,8,6,4.4,-.4);q.beginPath();q.moveTo(-1.500,7);q.lineTo(0,-18);q.quadraticCurveTo(11,-14,10,-3);q.stroke();q.restore()};

 /* ---------- the window. Everything he has ever seen was on the other side of it ---------- */
 const inGlass=(q,f)=>{q.save();q.beginPath();q.rect(236,70,528,398);q.clip();f();q.restore()};
 const garden=(q,cold)=>inGlass(q,()=>{
  pen(q,2,230,306,300,280,390,296,480,272,590,292,690,276,770,290);
  for(let x=232;x<770;x+=46)pen(q,1.8,x,334,x+8,315,x+24,310,x+40,317,x+47,334);
  pen(q,2.6,316,414,324,374,318,334);pen(q,2.6,350,414,340,374,346,336);
  if(cold){for(const[a,b,c,d,e,f]of[[320,340,300,300,262,276],[332,336,330,280,340,226],[344,340,372,300,408,282],[308,312,296,286,300,252],[352,316,378,290,376,256],[331,290,316,262,320,240]])pen(q,2.2,a,b,c,d,e,f);for(const x of[668,690,714])pen(q,1.6,x,370,x-2,350)}
  else{pen(q,2.4,290,332,266,304,280,268,306,260,314,230,352,226,368,256,398,262,404,298,386,328,352,342,318,344,290,332);hatch(q,300,290,84,34,8,.4)}
  pen(q,2.4,440,472,470,432,544,404,528,366,514,344,526,328);pen(q,2.4,612,472,588,440,614,404,568,366,540,344,546,328);
  pen(q,2.8,640,398,738,398);pen(q,2,644,386,734,386);pen(q,2,644,373,734,373);for(const x of[652,726])pen(q,2.6,x,366,x,420);
  if(!cold)for(const[x,y]of[[406,430],[430,446],[384,448],[640,444],[664,456],[694,440],[272,440],[298,456],[250,452],[722,454]]){pen(q,1.8,x,y+18,x+2,y+4);oval(q,1.8,x+2,y,5)}
 });
 const gardenPaint=(q,cold)=>inGlass(q,()=>{
  if(cold){flat(q,'#aebfd4',.75,230,64,540,240);wash(q,'#c6d3e2',.7,200,304,330,276,480,268,600,288,800,272,840,560,160,560);wash(q,'#8fa3bd',.4,226,440,420,420,600,440,780,424,780,480,226,480);return}
  flat(q,'#a4d6f0',.8,230,64,540,238);wash(q,'#bfe0a2',.85,200,304,330,276,480,268,600,288,800,272,840,560,160,560);wash(q,'#86bd62',.6,226,318,500,308,780,312,780,340,226,342);
  wash(q,'#6fae50',.75,284,336,258,300,276,262,304,256,314,226,354,222,372,254,402,260,408,300,386,332);wash(q,'#a9764a',.7,318,336,346,336,350,414,316,414);q.fillStyle='#fdf6e2';q.beginPath();q.moveTo(440,476);q.quadraticCurveTo(462,428,544,404);q.quadraticCurveTo(516,366,518,328);q.lineTo(546,328);q.quadraticCurveTo(560,364,614,404);q.quadraticCurveTo(586,436,614,476);q.fill();wash(q,'#f2d08a',.75,440,480,474,430,544,402,522,362,516,330,546,328,568,364,614,402,590,438,614,480);wash(q,'#c98f5a',.6,640,370,738,370,738,400,640,400);
  [[406,430,'#ff8fa8'],[430,446,'#ffd24a'],[384,448,'#8fa8ff'],[640,444,'#ff8fa8'],[664,456,'#ffb04a'],[694,440,'#c79aff'],[272,440,'#ffd24a'],[298,456,'#ff8fa8'],[250,452,'#c79aff'],[722,454,'#ffd24a']].forEach(([x,y,c])=>{q.fillStyle=c;el(q,x+2,y,6,6)})});
 const frame=q=>{box(q,3.4,222,56,556,426);box(q,2.2,236,70,528,398);pen(q,2.6,236,140,764,140);pen(q,2.6,236,150,764,150);pen(q,2.2,495,72,495,139);pen(q,2.2,505,72,505,139);
  pen(q,3.4,146,38,854,38);oval(q,2.4,142,38,7);oval(q,2.4,858,38,7);for(const s of[-1,1]){const x=s<0?218:782;for(let i=0;i<4;i++)pen(q,2,x+s*(4+i*17),42,x+s*(12+i*19),190,x+s*(2+i*13),330,x+s*(8+i*20),474)}
  box(q,3,158,482,684,26);pen(q,1.5,190,495,340,497);pen(q,1.5,540,498,720,495)};
 const framePaint=q=>{for(const[x,y,w,h]of[[222,56,14,426],[764,56,14,426],[222,56,556,14],[222,468,556,14],[236,140,528,10]])flat(q,'#e2be8c',.8,x,y,w,h);flat(q,'#d6ab76',.8,158,482,684,26);for(const s of[-1,1]){const x=s<0?216:784;wash(q,'#f5a3b6',.62,x,44,x+s*66,44,x+s*78,200,x+s*54,330,x+s*76,474,x,474,x+s*4,250)}};
 /* things that stand in front of the view: paper first, then colour (c), then pencil */
 const tint=(q,c,f)=>{if(c<=0)return;const g=q.globalAlpha;q.globalAlpha=g*c;f();q.globalAlpha=g};
 const radio=(q,c=1)=>{q.fillStyle='#fbfaf4';q.fillRect(252,428,82,54);tint(q,c,()=>{flat(q,'#e8a24e',.8,252,428,82,54);q.fillStyle='#fff3d8';el(q,313,447,10,10)});box(q,2.4,252,428,82,54);oval(q,2,313,447,10);hatch(q,260,438,34,34,7,0);pen(q,2,262,428,240,372);oval(q,1.6,239,370,3);oval(q,1.8,306,470,4);oval(q,1.8,322,470,4)};
 const can=(q,x,y,c=1)=>{q.save();q.translate(x,y);q.fillStyle='#fbfaf4';q.fillRect(-26,-44,52,44);poly(q,26,-14,50,-34,62,-52,54,-58,44,-42,26,-28);q.fill();tint(q,c,()=>{flat(q,'#5fb0a0',.85,-26,-44,52,44);wash(q,'#5fb0a0',.85,26,-12,50,-32,66,-56,54,-60,26,-28)});box(q,2.6,-26,-44,52,44);pen(q,2.6,26,-14,50,-34,62,-52);pen(q,2.6,26,-26,44,-42,54,-56);oval(q,2.4,62,-57,11,6);pen(q,2.4,-26,-36,-50,-32,-46,-4,-26,-10);pen(q,2.4,-18,-44,0,-70,18,-44);q.restore()};
 /* the woman who looked after the garden. He only ever saw her from the back, or upside down in a puddle */
 const her=(q,c=1)=>{q.fillStyle='#fbfaf4';el(q,0,-150,40,11);el(q,0,-134,12,9);poly(q,-24,-116,24,-116,44,-18,-44,-18);q.fill();q.fillRect(-22,-14,16,14);q.fillRect(6,-14,16,14);poly(q,-20,-154,-18,-180,18,-180,20,-154);q.fill();
  tint(q,c,()=>{wash(q,'#f2cf80',.95,-42,-150,-22,-160,-18,-184,18,-184,22,-160,42,-150,0,-138);wash(q,'#b98a5a',.8,-12,-142,12,-142,12,-126,-12,-126);wash(q,'#86aae0',.9,-26,-118,26,-118,30,-60,50,-10,-50,-10,-30,-60);wash(q,'#d8a27a',.8,-34,-112,-24,-114,-32,-62,-42,-66);wash(q,'#6f9a62',.95,-24,-14,-5,-14,-5,2,-24,2);wash(q,'#6f9a62',.95,5,-14,24,-14,24,2,5,2)});
  oval(q,2.6,0,-150,42,11);pen(q,2.6,-23,-153,-20,-178,0,-184,20,-178,23,-153);pen(q,2,-22,-160,0,-154,22,-160);oval(q,2.2,0,-134,12,9);pen(q,2.4,-14,-126,-32,-114,-40,-82,-36,-62);pen(q,2.4,14,-126,30,-116,44,-88,58,-72);pen(q,2.6,-24,-114,-28,-62,-44,-18);pen(q,2.6,24,-114,28,-62,44,-18);pen(q,2.4,-44,-18,0,-10,44,-18);pen(q,2,-26,-72,0,-66,26,-72);pen(q,2,0,-68,-12,-54,-4,-50,0,-66,12,-54,4,-50,0,-68);pen(q,2.6,-20,-12,-22,0,-6,0,-8,-12);pen(q,2.6,8,-12,6,0,22,0,20,-12)};

 /* ---------- the picture that was stuck to the glass, as it really was ---------- */
 const sticker=(q,x,y,s,o={})=>{const g=q.globalAlpha,b=o.back??1;q.save();q.translate(x,y);q.rotate(o.r||0);q.scale(s,s);q.translate(-378,-640);
  if(b>0){q.globalAlpha=g*b;q.fillStyle='#00000022';q.save();q.translate(8,14);q.fill(badge);q.restore();q.lineJoin='round';q.strokeStyle='#fff';q.lineWidth=44;q.stroke(badge);q.fillStyle=SLATE;q.fill(badge);q.globalAlpha=g}
  q.save();q.clip(badge);q.beginPath();q.moveTo(298,560);q.lineTo(290,628);q.bezierCurveTo(335,700,362,765,362,830);q.bezierCurveTo(362,900,318,950,262,995);q.lineTo(220,1100);q.lineTo(620,1100);q.lineTo(575,995);q.lineTo(457,882);q.lineTo(510,768);q.lineTo(395,763);q.lineTo(395,622);q.lineTo(450,560);q.closePath();q.lineJoin='miter';q.strokeStyle='#fff';q.lineWidth=26;q.stroke();q.fillStyle=SAGE;q.fill();q.restore();
  face(q,{all:1,spin:.08,lw:13,eye:1.1,fit:'rose',shut:o.shut,happy:o.happy,lx:o.lx||0,ly:o.ly||0});
  if(b>.3&&o.tape!==0){q.globalAlpha=g*b*.75;q.fillStyle='#f3e6a8';for(const[X,Y,r]of[[96,330,-.7],[660,330,.7]]){q.save();q.translate(X,Y);q.rotate(r);q.fillRect(-80,-26,160,52);q.restore()}}q.restore();q.globalAlpha=g};
 /* and the same one, once he has legs. Drawn so that the heads line up exactly */
 const alive=(q,x,y,k,o={})=>{q.save();q.translate(x,y);q.scale(k,k);guy(q,{x:0,y:0,vx:0,vy:0,face:1,sq:0,step:0,n:0,pet:5,all:1,spin:.08,ground:1,ouch:0,happy:0,fly:0,fit:'rose',out:'#fff',h:88,...o});q.restore()};
 /* somebody's finger, from the other side of the glass */
 const print=(q,x,y,k=1)=>{q.save();q.translate(x,y);q.rotate(.28);q.scale(k,k);q.fillStyle='#fff8ea';el(q,0,0,38,50);const a=q.globalAlpha;q.globalAlpha=a*.7;for(let i=0;i<6;i++)oval(q,1.7,0,4+i*1.6,6+i*5.6,8+i*7.4,-2.7,-.45);for(let i=0;i<5;i++)oval(q,1.6,0,6+i*2,6+i*6,9+i*7,.35,2.8);q.globalAlpha=a;oval(q,2.2,0,0,38,50);q.restore()};
 const snow=(q,n,a)=>{if(calm)return;q.fillStyle='#fff';q.strokeStyle='#8fa3bd';q.lineWidth=1;inGlass(q,()=>{for(let i=0;i<n;i++){const x=240+((i*83+Math.sin(t*.7+i)*20)%520),y=74+((i*61+t*(16+rnd(i)*18))%392);q.globalAlpha=a;q.beginPath();q.arc(x,y,2.4+rnd(i)*2,0,TAU);q.fill();q.stroke()}q.globalAlpha=1})};
 const dusk=(q,c,a)=>{const g=q.globalAlpha;q.globalAlpha=g*a;q.globalCompositeOperation='multiply';q.fillStyle=c;q.fillRect(-1500,-1500,4000,4000);q.globalCompositeOperation='source-over';q.globalAlpha=g};
 const ALL=[140,40,720,470],FX=530,FY=434;

 HER.draw=her;
 return[
 {name:'The Window',say:[
   'Can I show you something? It isn\u2019t part of the game.|It\u2019s only my sketchbook.',
   'This was my view. A garden, through a window. I looked at it every day.',
   'I was on this side. I haven\u2019t drawn me. It isn\u2019t about me.',
   'And I used to talk, while I looked. To nobody.|That\u2019s all a commentary is.'],
  draw(q,B){
   B.part(q,0,ALL,frame,framePaint,1.4,1.7);B.part(q,1,[236,150,528,318],q=>garden(q),q=>gardenPaint(q),.2,1.8);
   B.part(q,2,[240,370,100,112],radio,null,.2,.7);B.part(q,2,[640,410,110,72],(q,c)=>can(q,690,482,c),null,.9,.7);
   const a=B.age(2)-2;if(a>0){q.globalAlpha=cl(a*2,0,1);for(let i=0;i<14;i++){const u=i/14*TAU;pen(q,2.2,560+Math.cos(u)*31,440+Math.sin(u)*41,560+Math.cos(u+.24)*31,440+Math.sin(u+.24)*41)}note(q,'me',560,446,21);q.globalAlpha=1}
   if(B.age(3)>.3){q.globalAlpha=cl((B.age(3)-.3)*3,0,1);bubbleOf(q,'Look. A bee.',470,372,60);q.globalAlpha=1;const u=t*1.1;bee(q,{x:640+Math.cos(u)*74,y:250+Math.sin(u*1.7)*34,on:1,f:Math.sin(u)>0?-1:1,s:.9})}}},

 {name:'The Tune',track:'none',say:[
   'There was a woman who looked after the garden.',
   'She talked to everything. The beans. The radio. Me, once or twice.',
   'And she hummed. It was always the same tune.',
   'You\u2019ve been walking along to it this whole time.'],
  on:{2:()=>Snd.track('hum',.1,.1),3:()=>Snd.grow(.9)},hold:{2:3.4,3:2.4},
  draw(q,B){
   framePaint(q);gardenPaint(q);garden(q);frame(q);radio(q);const x=520+Math.sin(t*.5)*3,y=432;
   B.part(q,0,[460,210,140,226],(q,c)=>{q.save();q.translate(x,y);q.rotate(Math.sin(t*1.1)*.015);q.scale(1.18,1.18);her(q,c);q.restore()},null,.2,1.5);
   if(B.age(0)>2){q.globalAlpha=cl((B.age(0)-2)*2,0,1);can(q,x+86,y-42);if(!calm)for(let i=0;i<9;i++){const k=(t*1.5+i/9)%1;q.fillStyle='#6fb4dc';el(q,x+152+k*20+i%3*5,y-92+k*k*92,2.2,4)}q.globalAlpha=1}
   const b=B.age(1);if(b>.3&&b<9){bubbleOf(q,'Morning.',390,330,30);if(b>1.5)bubbleOf(q,'Morning.',640,210,-50)}
   const m=B.age(2);if(m>.3)for(let i=0;i<9;i++){const k=((m*.16+i/9)%1),e=B.age(3)>0?1.9:1;if(m*.16<i/9*.6)continue;q.globalAlpha=Math.sin(k*Math.PI);tune(q,520+k*300*e,250-k*150+Math.sin(k*9+i)*22,1.1+k*.7,['#e2637f','#e8a24e','#6f9ad8'][i%3])}q.globalAlpha=1}},

 {name:'The Picture',say:[
   'Then one day she stuck a picture on the glass.',
   'A flower, with that look on his face. I never found out who made it.',
   'He was right in the middle of my view. So whenever I looked at the garden, he was in it.',
   'He only went down to the neck, though.||So I drew the legs.'],hold:{2:.9,3:3.6},
  draw(q,B){
   framePaint(q);gardenPaint(q);garden(q);const k=1.75,s=.35,X=FX+2*k+23*s,Y=FY-81*k+135*s,fade=smooth(cl((B.age(2)-1.6)/2.2,0,1)),c=B.age(3)-2.4,go=B.age(3)-5.2;
   frame(q);radio(q);const a=B.age(0)-.3;
   if(a>0&&c<=.2){const p=cl(a*2.2,0,1),z=1+(1-smooth(p))*.7;q.globalAlpha=p;sticker(q,X,Y-(1-smooth(p))*60,s*z,{back:1-fade,r:-.03*(1-fade)});q.globalAlpha=1;if(a<.1&&a>.03&&!B.still)Snd.fx.tok()}
   if(c>0){B.part(q,3,[FX-70,FY-60,140,62],q=>alive(q,FX,FY,k,{lx:.2,ly:go>0?0:1}),null,2.4,1.1);q.save();q.beginPath();q.rect(FX-200,FY-330,400,262);q.clip();if(go<0)alive(q,FX,FY,k,{lx:.1,ly:.9});q.restore();if(go<0&&c>1.1)alive(q,FX,FY,k,{lx:.1,ly:1,wow:1})
    if(go>=0){q.save();q.beginPath();q.rect(FX-66,FY-62,132,64);q.restore();const u=cl((go-.6)/2.6,0,1),h=go<.6?Math.abs(Math.sin(go/.6*Math.PI))*46:0;alive(q,FX+u*210,FY-h,k,{happy:1,ground:h<2,vy:h?-100:0,vx:u>0&&u<1?230:0,step:go*9,spin:.08+go*.8,lx:.3})}}}},

 {name:'The Winter',track:'paper',say:[
   'That winter, she didn\u2019t come.',
   'I wasn\u2019t worried.|It\u2019s only been nine years.',
   ()=>(spotTotal()?'Yes. You\u2019ve met me. I\u2019m the cactus.':'Yes. That\u2019s me. I\u2019m a cactus.')+'|We don\u2019t need much. Everybody says so.',
   'It did get quiet, though.'],hold:{1:.9,3:2.6},on:{3:()=>Snd.track(null,0,2.4)},
  draw(q,B){
   framePaint(q);gardenPaint(q,1);garden(q,1);const s=.35,k=1.75;sticker(q,FX+2*k+23*s,FY-81*k+135*s,s,{r:-.05});frame(q);snow(q,26,.9);radio(q);can(q,700,482);
   for(let i=0;i<4;i++)pen(q,1.2,764,140+i*18,740-i*6,146+i*20,728-i*10,150);pen(q,1.2,764,196,728,150);
   const n=Math.floor(cl((B.age(1)-1.9)*2.6,0,9));for(let i=0;i<n;i++){if(i==4){pen(q,2.8,390,502,452,489);continue}const x=(i<4?398:480-5*14)+i*14;pen(q,2.8,x,486,x+1,505)}if(B.age(1)>1.9&&n<9)B.tip=[398+n*14+(n>4?14:0),495+Math.sin(t*20)*9];
   B.part(q,2,[540,370,90,112],q=>{q.save();q.translate(582,482);director(q,{sketch:1,behind:1,s:1.55});q.restore()},q=>{q.save();q.translate(582,482);director(q,{behind:1,s:1.55});q.restore()},.2,1.1);if(B.age(2)>2.4){q.save();q.translate(582,482);director(q,{behind:1,s:1.55});q.restore()}
   dusk(q,'#8fa0bd',.28+.24*cl(B.age(3)/3,0,1))}},

 {name:'The Film',track:'book',say:[
   'There was a pencil on the windowsill. So I carried on with the view by myself.',
   'I drew Gary first. Then some bees. Then somebody tall, who wouldn\u2019t look at me.',
   'I gave everybody somebody to wait for. It seemed realistic.',
   'Then I put him in the middle, and I said, action.',
   'He didn\u2019t move.||He\u2019s a picture.'],hold:{1:1.6,2:.9,3:2,4:2.2},on:{3:()=>setTimeout(()=>mode=='book'&&Snd.fx.slate(),3300),4:()=>Snd.track(null,0,1.2)},
  draw(q,B){
   const y=470;B.part(q,0,[140,240,720,240],q=>{pen(q,2.8,120,y,300,y-8,500,y+3,700,y-6,880,y+2);pen(q,2,120,340,260,292,400,322,560,282,720,316,880,290);for(let x=150;x<860;x+=58)pen(q,1.8,x,y,x+4,y-12,x+9,y)},q=>{wash(q,'#a4d6f0',.6,120,60,880,60,880,300,560,280,300,320,120,340);wash(q,'#bfe0a2',.8,120,344,260,296,400,326,560,286,720,320,880,294,880,476,120,476);wash(q,'#c99a6a',.45,120,474,880,474,880,540,120,540)},.9,1.6);
   const put=(n,b,f,w,l,lx,ly)=>{B.part(q,n,b,f,null,w,.8);if(l&&B.age(n)>w+.6)note(q,l,lx,ly,16)};
   put(1,[170,410,90,60],q=>snail(q,{x:214,y,gary:1,d:1,s:1.35}),1.1,'Gary',214,502);
   put(1,[200,130,160,90],q=>{for(let i=0;i<3;i++)bee(q,{x:222+i*50,y:186-i%2*30,on:1,pot:i+1,s:1.25})},2.7,'bees?',272,232);
   put(1,[700,150,170,320],q=>{q.save();q.translate(786,y);q.scale(.74,.74);harold(q,0,0,-1,330);q.restore()},4.3,'Harold (back)',786,502);
   put(2,[290,390,90,80],q=>frog(q,{x:340,y,tie:1,s:1.15,d:-1}),.3);put(2,[600,390,90,80],q=>frog(q,{x:646,y,pearls:1,s:1.1,c:['#dfe58a','#9fb044','#5f7422']}),.9);
   if(B.age(2)>1.9){const a=cl((B.age(2)-1.9)*2,0,1);q.globalAlpha=a;for(const[x,d]of[[322,-1],[664,1]]){oval(q,2,x,350,32,22);oval(q,1.6,x+d*4,382,5);oval(q,1.4,x+d*2,394,3);heart(q,x,350,.8,RED)}q.globalAlpha=1}
   const him=()=>{const c=spr('picture',300,360,p=>{const t0=t;t=1;p.translate(150,330);p.scale(2.05,2.05);guy(p,{x:0,y:0,vx:0,vy:0,face:1,sq:0,step:0,n:0,pet:5,all:1,spin:.08,ground:1,ouch:0,happy:0,fly:0,fit:'rose',out:'#fff',h:88});t=t0},2);q.drawImage(c,350,y-330,300,360)};
   B.part(q,3,[400,200,200,270],him,null,.4,1.2);
   if(B.age(3)>2.6){const a=B.age(3)-2.6,r=a<.5?-.42*(1-smooth(a/.4)):0;q.save();q.translate(500,150);q.fillStyle='#22252b';rrect(q,-86,-20,172,86,6);q.fill();q.fillStyle='#fffdf4';q.font='800 26px '+TYPE;q.textAlign='center';q.fillText('ACTION',0,36);q.save();q.translate(-86,-20);q.rotate(r);q.fillStyle='#fffdf4';q.fillRect(0,-24,172,22);q.fillStyle='#22252b';for(let i=0;i<5;i++){poly(q,i*38,-2,i*38+18,-2,i*38+30,-24,i*38+12,-24);q.fill()}q.restore();q.restore()}
   if(B.age(4)>0)dusk(q,'#b9c0cc',.5*cl(B.age(4)/3,0,1))}},

 {name:'The Light',track:'none',say:[
   'So I put the pencil down.|And I left him there, on the glass.',
   'And then one day there was a light, on the other side. And somebody pressed something.',
   'And he moved.',
   'I still don\u2019t know who you are.||I know that you lift your chin when you jump.'],hold:{0:1,1:1.4,2:2,3:3},lead:{2:.9},
  on:{1:()=>{Snd.track('book',.2,2);setTimeout(()=>mode=='book'&&Snd.fx.glow(),1200)},2:()=>{Snd.fx.power();Snd.grow(.5)},3:()=>Snd.grow(.9)},
  draw(q,B){
   const L1=smooth(cl((B.age(1)-1)/2.4,0,1)),k=1.75,s=.35;framePaint(q);gardenPaint(q,L1<.6);garden(q,L1<.6);frame(q);if(L1<.6)snow(q,18,.8*(1-L1));
   const m=B.age(2)-.7;if(m<0)sticker(q,FX+2*k+23*s,FY-81*k+135*s,s,{r:-.05,back:1});
   else{const h=m<.9?0:Math.max(0,Math.sin((m-.9)*4.2))*34*Math.exp(-(m-.9)*.12),near_=B.age(3)>0;if(m<.8){q.globalAlpha=cl((.8-m)*7,0,1);sticker(q,FX+2*k+23*s,FY-81*k+135*s,s,{r:-.05*(1-cl(m,0,1)),back:cl(1-m*1.5,0,1),shut:m<.35?1:0});q.globalAlpha=1}if(m>.62)alive(q,FX,FY-h,k,{ground:h<2,vy:h?-120:0,happy:!near_&&m<4,wow:m<1.3,spin:.08+Math.max(0,m-.9)*.5,tilt:near_?-.1:0,lx:near_?cl((pointer.x-.5)*2.4,-1,1):.7,ly:near_?cl((pointer.y-.4)*2,-1,1):0,wave:B.age(3)>4?1:0})}
   if(m<0)for(let i=0;i<5;i++)pen(q,1.1,764,150+i*22,724-i*9,160+i*18,700-i*14,152);
   q.save();q.translate(330,476);q.rotate(1.52);q.scale(.42,.42);q.drawImage(pencilSpr(),-45,-328,90,330);q.restore();dusk(q,'#7c8aa6',.62*(1-L1));
   const f=B.age(1)-2.3;if(f>0){const p=smooth(cl(f*2.4,0,1));q.globalAlpha=cl(f*3,0,1)*.95;if(L1>0){const g=q.globalAlpha;q.globalAlpha=L1*.55;stamp(q,glow('#fff0c0',230),672,250,1.5);q.globalAlpha=g}print(q,672,250+(1-p)*70,1.15+(1-p)*.5);q.globalAlpha=1;if(f<1.3){q.strokeStyle='#e8a24e';q.lineWidth=4*(1-f/1.3);for(const d of[0,.25]){const r=(f-d)*130;if(r>0){q.beginPath();q.arc(672,250,44+r,0,TAU);q.stroke()}}}}}},

 {name:'The First One',track:'none',say:[
   'This is him. The one on the glass. That\u2019s all there ever was.',
   'I didn\u2019t make him. I only drew the legs.',
   'Somebody sat down one day, and gave a flower that look on his face.|And then somebody else pressed a button.',
   'If either of those was you, thank you.||He\u2019s had a lovely time.'],on:{0:()=>Snd.track('hum',.1,.3),2:()=>Snd.grow(.9)},hold:{0:1.2,1:1.2,2:1.2,3:4},
  draw(q,B){
   const s=.48,x=500,y=286,legs=B.age(1)-1.6,happy=B.age(3)>2.6;
   if(legs>0){const w=legs>1.6?Math.sin(t*3)*5:0;B.part(q,1,[440,440,140,90],q=>{for(const d of[-1,1]){const fx=506+d*25+(d>0?w:0),fy=527-(d>0?Math.abs(w)*1.2:0);line(q,'#fff',24,506+d*18,440,506+d*23,482,fx,fy-8);line(q,SAGE,13,506+d*18,440,506+d*23,482,fx,fy-8);q.fillStyle='#8a5a36';q.strokeStyle='#fff';q.lineWidth=5;q.beginPath();q.ellipse(fx+9,fy,21,12,0,0,TAU);q.stroke();q.fill()}},null,1.6,1)}
   B.part(q,0,[320,90,360,390],q=>sticker(q,x,y,s,{r:-.02,tape:legs>0?0:1,shut:happy&&t%2.2<.16?1:0,happy}),null,.2,1.8);
   if(B.age(2)>.8){B.part(q,2,[180,200,120,220],q=>{q.save();q.translate(0,-30);q.save();q.translate(232,424);q.rotate(.3);q.scale(.62,.62);q.drawImage(pencilSpr(),-45,-328,90,330);q.restore();pen(q,2.4,200,430,214,420,228,434,244,420,262,432);q.restore()},null,.8,.8);
    B.part(q,2,[700,220,140,200],(q,c)=>{q.fillStyle='#fffefa';q.fillRect(702,352,124,54);tint(q,c,()=>{q.fillStyle=LEM;q.fillRect(705,356,121,51)});box(q,2.8,702,352,124,54);note(q,'PLAY',764,387,25);print(q,786,304,.95)},null,3.6,.9)}
   if(happy&&!calm)for(let i=0;i<9;i++){const k=((t*.22+i/9)%1);q.globalAlpha=Math.sin(k*Math.PI);heart(q,500+(i%2?1:-1)*(196+i*9+Math.sin(k*5+i)*18),470-k*430,.9+i%3*.3,i%3?RED:GOLD)}q.globalAlpha=1}},

 {name:'The Door',track:'none',say:[
   'What was that?',
   'Somebody\u2019s humming.||That\u2019s the tune.',
   'Oh.',
   'You\u2019re back.'],lead:{0:2.2,1:3.4,2:2.4,3:2.6},hold:{0:.5,1:1.4,2:.8,3:5.6},
  on:{0:()=>{for(const[d,f]of[[900,'door'],[1500,'tread'],[1950,'tread']])setTimeout(()=>mode=='book'&&Snd.fx[f](),d)},1:()=>{for(const d of[300,800])setTimeout(()=>mode=='book'&&Snd.fx.tread(),d);setTimeout(()=>mode=='book'&&Snd.track('hum',.1,.2),900)},2:()=>{Snd.fx.tok();setTimeout(()=>mode=='book'&&Snd.fx.glow(),200)},3:()=>{Snd.track('bloom',.5,1.2)}},
  draw(q,B){
   const L1=smooth(cl(B.age(2)/.5,0,1)),h=smooth(cl((B.age(2)-1.1)/1.3,0,1)),w=B.age(3);framePaint(q);gardenPaint(q);garden(q);frame(q);radio(q);
   q.save();q.translate(500,484);const wet=w>.6,bl=save.trueEnd||B.still?1:smooth(cl((w-1.2)/1.8,0,1));director(q,{bloom:bl,s:2.15,lx:B.age(0)>1?1.1:0,ly:B.age(2)>1.4?-.7:0,wow:B.age(0)>1&&w<.6,happy:wet,shut:wet&&w<3?1:0});q.restore();
   dusk(q,'#3a4a78',.7*(1-L1));if(L1<1){q.globalAlpha=1-L1;stamp(q,glow('#fff6e0',190),500,330,1.1);q.save();q.translate(500,484);director(q,{bloom:bl,s:2.15,lx:B.age(0)>1?1.1:0,wow:B.age(0)>1});q.restore();q.globalAlpha=1}else{q.globalAlpha=.5;stamp(q,glow('#ffe9a8',230),600,200,2.4);q.globalAlpha=1}
   const m=B.age(1)-1;if(m>0&&w<0)for(let i=0;i<7;i++){const k=((m*.14+i/7)%1);if(m*.14<i/7*.6)continue;q.globalAlpha=Math.sin(k*Math.PI)*.95;tune(q,860-k*330,250-k*70+Math.sin(k*8+i)*24,1.3,['#ffb0c4','#ffd27a','#a9c4ff'][i%3])}q.globalAlpha=1;
   /* a sleeve, a hand, and a watering can */
   if(h>0){q.save();q.translate(680+(1-h)*380,212+Math.sin(t*1.6)*3);q.rotate(-.5*h-(w>0?.16:0));q.scale(1.35,1.35);q.save();q.scale(-1,1);q.fillStyle='#fbfaf4';q.beginPath();q.moveTo(-6,-66);q.quadraticCurveTo(-120,-60,-420,10);q.lineTo(-420,80);q.quadraticCurveTo(-130,-10,-6,-42);q.fill();wash(q,'#86aae0',.9,-70,-66,-420,8,-420,84,-74,-22);pen(q,2.8,-10,-68,-110,-58,-420,10);pen(q,2.8,-8,-42,-130,-8,-420,82);pen(q,2.6,-68,-68,-76,-44,-72,-20);wash(q,'#dca27c',.85,2,-70,-68,-64,-72,-24,2,-42);for(let i=0;i<4;i++)oval(q,2.3,-3+i*1.500,-68+i*8,12,5.4);q.restore();q.save();q.scale(-1,1);can(q,0,0);q.restore();q.restore();
    if(w>.2&&!calm)for(let i=0;i<22;i++){const k=(t*1.4+i/22)%1,X=566-i%5*5-k*48,Y=204+i%3*4+k*k*146;q.fillStyle='#6fb4dc';el(q,X,Y,2.6,5.4,.2)}}
   if(w>3.2){const a=cl((w-3.2)*1.2,0,1);q.globalAlpha=a;lettering(q,'The End',500,610,64,'#fff');q.globalAlpha=1}}}
 ];
})();
/* Iris, from the back, for anybody who has read her post */
const irisPic=q=>{q.save();q.translate(0,46);q.scale(.52,.52);HER.draw(q);q.restore()};

/* ================= turning the pages ================= */
const Book={
 i:0,at:[],in:-9,out:null,tip:null,skip:null,next:null,still:0,
 has:i=>i<6?!!save.lv[i]?.done:i==6?!!save.done:!!save.trueEnd||!!save.done&&cardTotal()>=7,
 age(n){return this.still?99:this.at[n]!=null?t-this.at[n]:-1},
 /* one part of a drawing: it appears when he gets to line n, first in pencil, and then in colour */
 part(q,n,[x,y,w,h],ink,paint,wait=0,dur=1.2){
  const a=this.age(n)-wait;if(a<=0)return;const k=cl(a/dur,0,1),c=cl((a-dur*.8)/1.1,0,1),g=q.globalAlpha;
  if(paint&&c>0){q.globalAlpha=g*c;paint(q);q.globalAlpha=g}
  if(k>=1){ink(q,c);return}
  const X=x-20+(w+170)*k;q.save();q.beginPath();q.moveTo(x-80,y-60);q.lineTo(X+40,y-60);for(let i=0;i<=8;i++)q.lineTo(X+40-130*i/8+(i%2?20:-12),y-60+(h+120)*i/8);q.lineTo(x-80,y+h+60);q.closePath();q.clip();ink(q,0);q.restore();
  const u=.5+.5*Math.sin(t*17);this.tip=[X+16-120*u,y+h*u];if(mode=='book')Snd.fx.scratch();
 },
 play(i,next){
  const pg=PAGES[i],B=this;UI.close();UI.reset();Aud.clear();mode='book';L=null;P=null;cine=lock=0;acts=[];Dir.hush();Dir.ready(i<6?i+1:6,pg.say);Object.assign(B,{i,at:[],in:t,out:null,next,still:0});
  Snd.track(pg.track=='none'?null:pg.track||'book',.3,.8);Snd.place({});Snd.fx.paper();B.skip?.remove();B.skip=UI.btn('Skip',()=>B.end(),'b skip');document.body.append(B.skip);document.body.classList.add('book');
  act(function*(){yield 1;for(let n=0;n<pg.say.length;n++){B.at[n]=t;pg.on?.[n]?.();yield pg.lead?.[n]??.45;Dir.say(words(pg.say[n]),{p:2,must:1});yield hush;yield pg.hold?.[n]??.6}yield .7;B.end()});
 },
 tap(){if(this.out!=null)return;Dir.skip();for(const a of acts)if(typeof a.w=='number')a.w=Math.min(a.w,.12)},
 end(){if(this.out!=null)return;this.out=t;this.skip?.remove();this.skip=null;document.body.classList.remove('book');(save.pages??={})[this.i]=Date.now();persist();acts=[];Dir.hush();Snd.fx.paper();act(function*(){yield .55;const f=Book.next;Book.next=null;f?.()})},
 /* the page between one scene and the next, if it hasn't been seen */
 between(i,then){if(i<0||i>5||save.pages?.[i]||!this.has(i)){then();return}slate(()=>this.play(i,then),1)},
 /* the very end: one more page, and one more after that for anybody who found him seven times */
 last(){const home=()=>slate(()=>UI.title(),1);slate(()=>this.play(6,()=>this.has(7)?this.play(7,home):home()),1)}
};
function drawBook(q,v,B=Book){
 q.fillStyle='#16171a';q.fillRect(0,v.top,v.w,v.h);const pg=PAGES[B.i],a=t-B.in,k=B.out!=null?-smooth(cl((t-B.out)/.5,0,1)):B.still?0:outBack(cl(a/.75,0,1))-1,tall=v.h>v.w;
 q.save();q.translate(0,k*v.h*1.12);q.fillStyle='#fbfaf4';q.fillRect(-30,v.top-90,v.w+60,v.h+120);q.fillStyle='#00000024';q.fillRect(-30,v.top+v.h+30,v.w+60,16);
 for(let i=0;i<40;i++){q.fillStyle='#b9a98a22';el(q,rnd(i*3+B.i)*v.w,v.top+rnd(i*7+B.i)*v.h,1+rnd(i)*2.4,1+rnd(i+2)*1.6)}
 const s=Math.min(v.w/(tall?632:720),v.h/716)*(1+.05*cl(a/26,0,1)),cy=318;q.save();q.translate(v.w/2,v.top+v.h*(tall?.46:.5));q.scale(s,s);q.translate(-500,-cy);B.tip=null;
 q.fillStyle='#8a3a4a';q.font='700 24px '+TYPE;q.textAlign='center';q.fillText(pg.name,500,tall?-34:12);
 /* the same flower, over and over, a bit better each time. Only tall screens can see this far down the page. */
 if(tall)for(let r=0;r<2;r++)for(let i=0;i<6;i++){const n=r*6+i,x=205+i*118,y=740+r*150,w=1-n/12;if(n>5+B.i*1.2)continue;q.strokeStyle='#4a505870';q.lineWidth=2;q.beginPath();q.moveTo(x,y+54);q.quadraticCurveTo(x+w*22,y+30,x,y+10);for(let p=0;p<5+Math.min(3,n/3|0);p++){const A=p/(5+Math.min(3,n/3|0))*TAU,j=(rnd(n*9+p)-.5)*w*18;q.moveTo(x,y-14);q.bezierCurveTo(x+Math.cos(A-.5)*34+j,y-14+Math.sin(A-.5)*34,x+Math.cos(A+.5)*34,y-14+Math.sin(A+.5)*34+j,x,y-14)}q.stroke();if(n>3){q.beginPath();q.arc(x,y-14,7,0,TAU);q.fillStyle='#fbfaf4';q.fill();q.stroke()}}
 pg.draw(q,B);if(B.tip&&!calm&&!B.still){q.save();q.translate(...B.tip);q.scale(.82,.82);pencil(q,0,0,.55);q.restore()}q.restore();
 /* the wire along the top */
 for(let x=22;x<v.w;x+=46){q.fillStyle='#d8d4c6';el(q,x,v.top+22,7,7);q.fillStyle='#16171a';el(q,x,v.top+22,5.6,5.6);q.strokeStyle='#8d949e';q.lineWidth=4;q.beginPath();q.moveTo(x-3,v.top+24);q.bezierCurveTo(x-14,v.top-6,x+8,v.top-26,x+7,v.top-60);q.stroke();q.strokeStyle='#d5d9df';q.lineWidth=1.4;q.stroke()}
 q.restore();vignette(q,v,5);
}
