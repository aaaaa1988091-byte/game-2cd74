/* gear-png-loader.js：放在 hero-wear.js、gear-png.js 之後，game.js 之前 */
(()=>{
if(typeof window.heroMaidOutfit!=='function')window.heroMaidOutfit=c=>!!(c&&/女僕/.test(String(c.nm||'')));
const M=window.ARCHER_MODELS,cache=new Map();let c=M._ctx;
M.onCtx(x=>{c=x});
const nm=v=>String((v&&v.nm!==undefined?v.nm:v)||'');
const base=(document.currentScript&&document.currentScript.src)||location.href;
if(!window.GEAR_PNG){const sc=document.createElement('script');sc.src=new URL('gear-png.js',base).href;sc.onerror=()=>{};document.head.appendChild(sc)}
const DATA=()=>{const d=window.GEAR_PNG;if(d&&!d.__m){migrate(d);Object.defineProperty(d,'__m',{value:1,configurable:true})}return d||{}};
const cfg=(s,v)=>(DATA()[s]||{})[nm(v)];
const orig=(s,v,p)=>((cfg(s,v)||{}).orig||{})[p]||{};
const hook=p=>p==='footL'||p==='footR'?'feet':p;
const used=(s,v,p)=>((cfg(s,v)||{}).layers||[]).filter(l=>!l.hidden&&hook(l.part)===p);
const layers=(s,v,p)=>used(s,v,p).filter(l=>!l.after);
const mode=(s,v,p)=>orig(s,v,p).hide?(used(s,v,p).length?'png':'hide'):'orig';

/* 匯出時相同圖片只存一份（__img），讀入時還原 */
function pack(d){const I=[],at=new Map(),o=JSON.parse(JSON.stringify(d,(k,v)=>{if(k==='src'&&typeof v==='string'&&v.startsWith('data:')){if(!at.has(v))at.set(v,I.push(v)-1);return'@'+at.get(v)}return v}));o.__img=I;return o}
function unpack(d){const I=d&&d.__img;if(!I)return;const walk=o=>{for(const k in o){const v=o[k];if(k==='src'&&typeof v==='string'&&v[0]==='@')o[k]=I[+v.slice(1)];else if(v&&typeof v==='object')walk(v)}};delete d.__img;walk(d)}
function migrate(d){
  unpack(d);
  for(const s in d||{})for(const n in d[s]){
    const it=d[s][n];it.orig=it.orig||{};it.layers=it.layers||[];
    for(const id in it.parts||{}){const p=it.parts[id];
      if(p.mode==='hide'||p.mode==='png')it.orig[id]={...(it.orig[id]||{}),hide:true};
      if(p.mode==='color'&&p.color)it.orig[id]={...(it.orig[id]||{}),color:p.color};
      if(p.dx||p.dy)it.orig[id]={...(it.orig[id]||{}),dx:p.dx||0,dy:p.dy||0};
      for(const m of p.imgs||[])it.layers.push({file:m.file,src:m.src,part:id==='feet'?(m.follow==='footR'?'footR':'footL'):id,x:m.x,y:m.y,s:m.s,r:m.r,follow:m.follow||'body',hidden:false});
    }
    delete it.parts;
  }
  return d;
}
function paint(m,lg,t){
  let i=cache.get(m.src);if(!i){i=new Image();i.src=m.src;cache.set(m.src,i)}
  if(!i.complete||!i.naturalWidth)return;
  const f=m.follow||'body';c.save();
  c.translate(m.x,m.y+(f==='footL'?(lg||0)*.4:f==='footR'?-(lg||0)*.4:0));
  c.rotate(m.r*Math.PI/180+(f==='sway'?Math.sin((t??performance.now()/1000)*5)*.08:0));
  c.scale(m.s,m.s);c.drawImage(i,-i.naturalWidth/2,-i.naturalHeight/2);c.restore();
}
function draw(s,v,p,lg,t){
  if(!c)return;
  for(const m of layers(s,v,p))paint(m,lg,t);
}
/* 跨部位圖層：圖層有 after（插在哪一步之後）與 z（同一步內的前後）時，改由 stack 在該步驟之後畫出 */
const SLOTS=['chest','helm','neck','boots','glove'];let cur=null;
function begin(items){cur=items||null}
function stack(a,lg,t){
  if(!cur||!c)return;
  const list=[];
  SLOTS.forEach((s,si)=>{const cf=cfg(s,cur[s]);if(cf)(cf.layers||[]).forEach((m,i)=>{if(!m.hidden&&m.after===a)list.push([m.z||0,si,i,m,s])})});
  if(!list.length)return;
  list.sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
  const maid=/女僕/.test(nm(cur.chest)),ho=orig('helm',cur.helm,'head'),hb=/女僕髮箍/.test(nm(cur.helm));
  const hx=(maid?-.7:0)+(ho.dx||0),hy=(maid?1:0)+(ho.dy||0);
  const al=window.GearPng&&window.GearPng.alphaOf;
  for(const[,,,m,s]of list){
    c.save();
    if(m.part==='head')c.translate(hx,hy);else if(m.part==='helm')c.translate(hx+(hb?.7:0),hy+(hb?-1:0));
    if(al)c.globalAlpha*=al(s);
    paint(m,lg,t);c.restore();
  }
}
/* 弓與手：弓身設定在 GEAR_PNG.bow[弓名 或 @外型:品質].bow；握弓手／拉弦手在 GEAR_PNG.glove[手套名].hands */
const REST={long:.5,wind:3.2,ice:1,fire:2.8,thunder:1.6,void:1.6,poison:1.8};
function pic(src){let i=cache.get(src);if(!i){i=new Image();i.src=src;cache.set(src,i)}return i.complete&&i.naturalWidth?i:null}
const bowKey=L=>'@'+(L.xbow?'xbow':L.shape)+':'+L.q;
function bowCfg(it,L){const d=DATA().bow||{},a=d[nm(it)];if(a&&a.bow)return a.bow;const b=d[bowKey(L)];return(b&&b.bow)||null}
function pt(b,p){const a=b.r*Math.PI/180,x=p[0]*b.s,y=p[1]*b.s;return[b.x+x*Math.cos(a)-y*Math.sin(a),b.y+x*Math.sin(a)+y*Math.cos(a)]}
/* 回傳握把點 g、弦的拉點 n（有 PNG 弓時另含上下掛弦點 t、u） */
function geo(it,L,pull,vib,T){
  const b=bowCfg(it,L),p=Math.max(0,Math.min(1,+pull||0));
  if(b&&pic(b.src)){
    const t=pt(b,b.top),u=pt(b,b.bot),mx=(t[0]+u[0])/2,my=(t[1]+u[1])/2,v=vib>0?Math.sin((T||0)*65)*vib*4:0;
    return{b,t,u,g:pt(b,b.grip),n:[p>0?mx-(b.pull??7)*p:mx+v,my]};
  }
  let n;if(L.xbow)n=2-7*p;else{const sx=REST[L.shape]??.5;n=L.shape==='long'?sx-(sx+6.5)*p:(p>0?-6:sx)}
  return{b:null,g:L.xbow?[-1.5,3.2]:[8.2,0],n:[n,0]};
}
function img(m,x,y){const i=pic(m.src);if(!i)return false;c.save();c.translate(x,y);c.rotate((m.r||0)*Math.PI/180);c.scale(m.s,m.s);c.drawImage(i,-i.naturalWidth/2,-i.naturalHeight/2);c.restore();return true}
function bow(it,L,pull,vib,T){
  const q=geo(it,L,pull,vib,T);if(!c||!q.b)return false;
  c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='rgba(245,240,225,.85)';c.lineWidth=1;
  c.beginPath();c.moveTo(q.t[0],q.t[1]);c.lineTo(q.n[0],q.n[1]);c.lineTo(q.u[0],q.u[1]);c.stroke();c.restore();
  return img(q.b,q.b.x,q.b.y);
}
function hand(which,it,glove,L,pull,vib,T){
  if(!c||!glove)return false;const h0=((cfg('glove',glove)||{}).hands||{})[which];if(!h0)return false;
  const h=(L.xbow&&h0.xb)||h0,q=geo(it,L,pull,vib,T),a=which==='hold'?q.g:q.n;
  return img(h,a[0]+h.x,a[1]+h.y);
}
/* 物品圖示：GEAR_PNG.icon[物品名稱]，與穿戴外觀分開設定 */
const boxes=new Map();
function box(i,src){ /* 去掉 PNG 透明留白後的範圍 */
  let b=boxes.get(src);if(b)return b;const w=i.naturalWidth,h=i.naturalHeight;b=[-w/2,-h/2,w/2,h/2];
  try{const k=Math.min(1,128/Math.max(w,h)),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k)),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(i,0,0,W,H);
    const d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>16){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    if(x1>=0)b=[x0*w/W-w/2,y0*h/H-h/2,(x1+1)*w/W-w/2,(y1+1)*h/H-h/2]}catch(_){}
  boxes.set(src,b);return b}
function itemIcon(name,x,y,z){
  const m=c&&(DATA().icon||{})[name];if(!m)return false;const i=pic(m.src);if(!i)return false;
  const b=box(i,m.src),k=z*.84/(Math.max(b[2]-b[0],b[3]-b[1])||1)*(m.s||1);
  c.save();c.translate(x+z/2+(m.x||0)*z/64,y+z/2+(m.y||0)*z/64);c.rotate((m.r||0)*Math.PI/180);c.scale(k,k);c.drawImage(i,-i.naturalWidth/2-(b[0]+b[2])/2,-i.naturalHeight/2-(b[1]+b[3])/2);c.restore();return true}
window.GearPng={mode,draw,migrate,pack,itemIcon,begin,stack,bow,hand,geo,bowKey,catalog:[],
  exportNames(){const o={};for(const[s,n]of this.catalog)(o[s]??=[]).push(n);
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='gear-names.json';a.click();return this.catalog.length},
  cloak:(v,maid)=>{const o=orig('chest',v,'cloak');return{orig:o.hide?false:!maid,color:o.color||null}},
  headOff:v=>{const o=orig('helm',v,'head');return[o.dx||0,o.dy||0]},
  hideLegs:v=>!!orig('boots',v,'feet').hide
};
const wrap=(fn,slot,p)=>{const o=M[fn];M[fn]=function(v,a){
  if(!orig(slot,v,p).hide)o.call(this,v,a);
  draw(slot,v,p,slot==='boots'?a:0)}};
wrap('drawHeroChest','chest','torso');wrap('drawHeroHelm','helm','helm');
wrap('drawHeroNeck','neck','scarf');wrap('drawHeroGlove','glove','hand');wrap('drawHeroBoots','boots','feet');
const om=M.drawHeroMask;M.drawHeroMask=function(v,a){if(!orig('helm',v,'helm').hide)om.call(this,v,a)};
})();
