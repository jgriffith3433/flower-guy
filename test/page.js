'use strict';
/* A pretend browser: just enough for the whole game to run in Node, without a screen or a speaker. */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..');
const G=globalThis,none=()=>{};
G.window=G;G.innerWidth=844;G.innerHeight=390;G.devicePixelRatio=1;
const store={};G.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
/* a pen that accepts every instruction and draws nothing */
const grad={addColorStop:none},CTX={};
for(const k of'save restore translate rotate scale transform setTransform resetTransform beginPath closePath moveTo lineTo quadraticCurveTo bezierCurveTo arc arcTo ellipse rect roundRect fill stroke clip fillRect strokeRect clearRect fillText strokeText drawImage putImageData setLineDash'.split(' '))CTX[k]=none;
Object.assign(CTX,{createLinearGradient:()=>grad,createRadialGradient:()=>grad,createPattern:()=>grad,measureText:s=>({width:String(s).length*9}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),isPointInPath:()=>false});
class El{
  constructor(tag){this.tagName=(tag||'div').toUpperCase();this.children=[];this.style={setProperty:none};this.dataset={};this.attrs={};this.hidden=false;this.textContent='';this.innerHTML='';this.scrollTop=0;this.width=300;this.height=150;const s=new Set;this.names=s;
    this.classList={add:(...a)=>a.forEach(x=>s.add(x)),remove:(...a)=>a.forEach(x=>s.delete(x)),contains:x=>s.has(x),toggle:(x,on)=>{(on??!s.has(x))?s.add(x):s.delete(x);return s.has(x)}}}
  set className(v){this.names.clear();String(v).split(/\s+/).filter(Boolean).forEach(x=>this.names.add(x))}get className(){return[...this.names].join(' ')}
  append(...k){for(const c of k){this.children.push(c);if(c&&typeof c=='object')c.parentNode=this}}appendChild(c){this.append(c);return c}replaceChildren(...k){this.children=[];this.append(...k)}replaceWith(){}remove(){const p=this.parentNode;if(p)p.children=p.children.filter(c=>c!=this)}
  setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]??null}addEventListener(){}focus(){}blur(){}click(){this.onclick?.({target:this})}scrollIntoView(){}
  getContext(){return this.ctx??=Object.assign(Object.create(CTX),{canvas:this})}toDataURL(){return'data:image/jpeg;base64,AAAA'}
  get isConnected(){let e=this;while(e.parentNode)e=e.parentNode;return e==G.document.body}get firstChild(){return this.children[0]??(this.kid??=new El)}get offsetWidth(){return 1}get clientHeight(){return 1}get scrollHeight(){return 1}
  closest(){return null}matches(){return false}
  all(){return this.children.flatMap(c=>c&&c.children?[c,...c.all()]:[])}
  querySelectorAll(q){const w=q.split(',').map(s=>s.trim().split(/[\s>]+/).pop().replace(/:not\([^)]*\)|\[[^\]]*\]/g,''));return this.all().filter(e=>w.some(s=>{const[tag,...cl]=s.split('.');return(!tag||e.tagName==tag.toUpperCase())&&cl.every(c=>e.names.has(c))&&(tag||cl.length)}))}querySelector(q){return this.querySelectorAll(q)[0]??null}
  getBoundingClientRect(){const b=this.box??[0,0,10,10];return{x:b[0],y:b[1],left:b[0],top:b[1],width:b[2],height:b[3],right:b[0]+b[2],bottom:b[1]+b[3]}}
}
const ids={},heard={};
G.document={body:new El('body'),documentElement:new El('html'),hidden:false,referrer:'',activeElement:null,createElement:t=>new El(t),getElementById:i=>ids[i]??=new El,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:none};
document.getElementById('pop').hidden=true;
/* the thumb buttons, where the style sheet puts them on a phone held sideways */
document.getElementById('aj').box=[726,274,96,96];document.getElementById('as').box=[662,228,70,70];
G.addEventListener=(k,f)=>(heard[k]??=[]).push(f);G.removeEventListener=none;
G.fire=(k,o={})=>{const e={type:k,preventDefault:none,cancelable:true,target:new El,...o};for(const f of heard[k]??[])f(e)};
for(const[k,v]of Object.entries({location:{host:'test',origin:'http://test',pathname:'/',reload:none},navigator:{userAgent:'test',vibrate:none},screen:{width:844,height:390}}))Object.defineProperty(G,k,{value:v,configurable:true,writable:true});
G.matchMedia=()=>({matches:false,addEventListener:none});G.requestAnimationFrame=()=>0;G.Path2D=class{constructor(){}moveTo(){}lineTo(){}bezierCurveTo(){}quadraticCurveTo(){}arc(){}ellipse(){}closePath(){}addPath(){}rect(){}};G.DOMMatrix=class{translate(){return this}scale(){return this}rotate(){return this}};
G.BroadcastChannel=undefined;G.AudioBuffer=class{constructor(o){Object.assign(this,o);this.d=new Float32Array(1)}getChannelData(){return new Float32Array(this.length)}copyToChannel(){}};G.LOAD={set:none,fail:none};G.setTimeout=()=>0;                                        // nothing happens later unless the test makes it
/* the same dice every time, so a recorded performance always plays out the same way */
let seed=1;const dice=()=>(seed=seed*16807%2147483647)/2147483647;Math.random=dice;
G.DICE={set:n=>{seed=n||1},get:()=>seed};
const order=/F=\[([^\]]+)\]/.exec(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'))[1].split(',').map(s=>s.trim().slice(1,-1));
for(const f of order){const p=path.join(ROOT,'js',f+'.js');vm.runInThisContext(fs.readFileSync(p,'utf8'),{filename:p})}
module.exports={El,order,ROOT};
