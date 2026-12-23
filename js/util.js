'use strict';
/* Flower Guy: constants and small helpers that every other file uses. */

/* ---------- units ---------- */
const T=48;                 // one tile, in world pixels
const ROWS=12;              // tiles from the top of the base view down to the bottom of the world
const TAU=Math.PI*2;
const MAXP=5;               // petals when healthy

/* ---------- colours taken from the original picture ---------- */
const INK='#1e1f21',SLATE='#2d343a',LEM='#dde288',SAGE='#93c08b';
const RED='#ff4668',GOLD='#ffcf3f',PINK='#ff9fb8',COR='#ff7a5c';

const $=id=>document.getElementById(id);
const cl=(x,a,b)=>x<a?a:x>b?b:x;
const lerp=(a,b,k)=>a+(b-a)*k;
const R=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const sgn=x=>x<0?-1:1;
const near=(a,b,r)=>Math.abs(a-b)<r;
/* looks random, but gives the same answer every time for the same number */
const rnd=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
const smooth=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
const outBack=k=>{k=cl(k,0,1)-1;return 1+2.7*k*k*k+1.7*k*k};
/* the number on the end of every file of the game: which version this is. 0: a copy that somebody runs by themselves */
const VERSION=+(document.querySelector('script[src*="?v="]')?.src.match(/v=(\d+)/)||[])[1]||0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touchy=()=>document.body.classList.contains('touch');

/* ---------- drawing shorthand: q is always a 2D canvas context ---------- */
const rad=(q,x,y,r,...c)=>{const e=q.createRadialGradient(x,y,0,x,y,r);c.forEach((k,i)=>e.addColorStop(i/(c.length-1),k));return e};
const lin=(q,y0,y1,...c)=>{const e=q.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>e.addColorStop(i/(c.length-1),k));return e};
const el=(q,x,y,a,b,r=0)=>{q.beginPath();q.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,TAU);q.fill()};
/* line(q,colour,width, x,y, x,y)  or with a bend: x,y, bendx,bendy, x,y */
const line=(q,c,w,...p)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(p[0],p[1]);if(p.length>4)q.quadraticCurveTo(p[2],p[3],p[4],p[5]);else q.lineTo(p[2],p[3]);q.stroke()};
const poly=(q,...p)=>{q.beginPath();q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath()};
const ring=(q,n,off,f)=>{for(let i=0;i<n;i++){q.save();q.rotate(i/n*TAU+off);f(i);q.restore()}};
const rrect=(q,x,y,w,h,r)=>{q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath()};
/* mix two #rrggbb colours */
const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
const BIG='"Lilita One","Arial Rounded MT Bold","Arial Black",sans-serif',TYPE='"Courier Prime","Courier New",monospace',BODY='Nunito,system-ui,sans-serif';
/* outlined lettering on the canvas */
const lettering=(q,s,x,y,size,c='#fff',edge=INK,font=BIG)=>{q.font=size+'px '+font;q.lineJoin='round';q.lineWidth=size*.27;q.strokeStyle=edge;q.strokeText(s,x,y);q.fillStyle=c;q.fillText(s,x,y)};

/* ---------- sprites: detailed things are painted once, then stamped ---------- */
const cache=new Map();
function spr(key,w,h,paint,dens=2){
  let c=cache.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*dens));c.height=Math.max(1,Math.ceil(h*dens));c.w=w;c.h=h;
  const q=c.getContext('2d');q.scale(dens,dens);paint(q,w,h);cache.set(key,c);return c;
}
/* forget sprites whose key starts with this (used when a level is put away) */
function forget(prefix){for(const [k,c] of cache)if(k.startsWith(prefix)){c.width=c.height=0;cache.delete(k)}}
const stamp=(q,c,x,y,s=1)=>q.drawImage(c,x-c.w*s/2,y-c.h*s/2,c.w*s,c.h*s);
const glow=(c,r)=>spr('glow'+c+r,r*2,r*2,q=>{q.fillStyle=rad(q,r,r,r,c+'cc',c+'48',c+'00');q.fillRect(0,0,r*2,r*2)},r>90?.5:1);

/* an out-of-focus sprite, for things very close to the camera. Works in every browser.
   root is the side it grows from ('b' bottom, 't' top); the other sides fade out. */
function soft(key,w,h,paint,amount=5,dens=.34,root='b'){
  let c=cache.get(key);if(c)return c;
  c=spr(key,w,h,paint,dens);
  const q=c.getContext('2d'),W=c.width,H=c.height,im=q.getImageData(0,0,W,H),d=im.data,n=W*H;
  let a=new Float32Array(n*4),b=new Float32Array(n*4);
  for(let i=0;i<n*4;i+=4){const k=d[i+3]/255;a[i]=d[i]*k;a[i+1]=d[i+1]*k;a[i+2]=d[i+2]*k;a[i+3]=d[i+3]}
  const r=Math.max(1,Math.round(amount*dens)),span=r*2+1;
  const pass=(src,dst,len,rows,step,row)=>{for(let y=0;y<rows;y++)for(let ch=0;ch<4;ch++){let s=0;const o=y*row+ch;
    for(let i=-r;i<=r;i++)s+=src[o+cl(i,0,len-1)*step];
    for(let x=0;x<len;x++){dst[o+x*step]=s/span;s+=src[o+Math.min(len-1,x+r+1)*step]-src[o+Math.max(0,x-r)*step]}}};
  for(let i=0;i<2;i++){pass(a,b,W,H,4,W*4);pass(b,a,H,W,W*4,4)}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,k=a[i+3]/255||1,fx=smooth(Math.min(x,W-1-x)/(W*.2)),fy=smooth((root=='b'?y:H-1-y)/(H*.22));d[i]=a[i]/k;d[i+1]=a[i+1]/k;d[i+2]=a[i+2]/k;d[i+3]=a[i+3]*fx*fy}
  q.putImageData(im,0,0);return c;
}

/* ---------- little scripts that run over time: function*(){ yield 1; ... yield ()=>ready; } ---------- */
let acts=[];
const act=g=>{const a={g:g(),w:0};acts.push(a);return a};
function stepActs(dt){
  const list=acts;
  for(const a of list){
    if(acts!=list)return;                                // we have gone somewhere else in the meantime
    try{if(typeof a.w=='function'){if(!a.w())continue}else{a.w-=dt;if(a.w>0)continue}
      const r=a.g.next();if(r.done)a.done=1;else a.w=r.value??0}
    catch(e){console.error(e);a.done=1;lock=cine=0}      // one script tripping over must never stop the film
  }
  if(acts.some(a=>a.done))acts=acts.filter(a=>!a.done);
}
const plural=(n,one,many)=>n+' '+(n==1?one:many||one+'s');
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
