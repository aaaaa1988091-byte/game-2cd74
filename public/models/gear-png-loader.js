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
  for(const s in d||{})if(s!=='icon'&&s!=='anim')for(const n in d[s]){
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
const DEF_ANIM={strideFreq:14,bobAmp:2.0,lean:0.04,tiltAmp:0.045,legLift:2.8,legSwing:2.0,headBob:0.7,armSwing:1.5,cloakSway:1.3,idleBob:0.8};
function getAnim(){return Object.assign({},DEF_ANIM,DATA().anim||{})}
function walkPose(mv,step,t){
  const a=getAnim(),T=t??performance.now()/1000;
  if(!mv)return{a,bob:Math.sin(T*3)*a.idleBob,rot:0,lg:0,legSw:0,headDy:0,armDx:0,cw:Math.sin(T*5)*(a.cloakSway*.75),ph:0};
  const ph=(step||0)*a.strideFreq;
  return{
    a,ph,
    bob:-Math.abs(Math.sin(ph))*a.bobAmp,
    rot:a.lean+Math.sin(ph)*a.tiltAmp,
    lg:Math.sin(ph)*a.legLift,
    legSw:Math.cos(ph)*a.legSwing,
    headDy:Math.sin(ph*2-.6)*a.headBob,
    armDx:Math.sin(ph)*a.armSwing,
    cw:Math.sin(T*5+ph)*a.cloakSway
  };
}
let _wp=null;
function paint(m,lg,t){
  let i=cache.get(m.src);if(!i){i=new Image();i.src=m.src;cache.set(m.src,i)}
  if(!i.complete||!i.naturalWidth)return;
  const f=m.follow||'body',wp=_wp,a=getAnim();c.save();
  let dx=0,dy=0,dr=0;
  if(f==='footL'){dy=(lg||0)*.4;dx=wp?-wp.legSw*.5:0;dr=(lg||0)*.035}
  else if(f==='footR'){dy=-(lg||0)*.4;dx=wp?wp.legSw*.5:0;dr=-(lg||0)*.035}
  else if(f==='sway'){dr=Math.sin((t??performance.now()/1000)*5)*.08*(a.cloakSway/1.3)}
  else if(f==='head'&&wp){dy=wp.headDy}
  else if(f==='arm'&&wp){dx=wp.armDx;dy=-Math.abs(wp.armDx)*.25}
  c.translate(m.x+dx,m.y+dy);
  c.rotate(m.r*Math.PI/180+dr);
  c.scale(m.s,m.s);c.drawImage(i,-i.naturalWidth/2,-i.naturalHeight/2);c.restore();
}
function draw(s,v,p,lg,t){
  if(!c)return;
  for(const m of layers(s,v,p))paint(m,lg,t);
}
/* 跨部位圖層：圖層有 after（插在哪一步之後）與 z（同一步內的前後）時，改由 stack 在該步驟之後畫出 */
const SLOTS=['chest','helm','neck','boots','glove'];let cur=null,_ornCols=null,_ornFn=null;
function begin(items,wp,ornateCols){cur=items||null;_wp=wp||null;_ornCols=items?(ornateCols||null):null}
function setOrnateDrawer(fn){_ornFn=typeof fn==='function'?fn:null}
function stack(a,lg,t){
  if(!cur||!c)return;
  const list=[];
  SLOTS.forEach((s,si)=>{const cf=cfg(s,cur[s]);if(cf)(cf.layers||[]).forEach((m,i)=>{if(!m.hidden&&m.after===a)list.push([m.z||0,si,i,m,s])})});
  if(!list.length)return;
  list.sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
  const maid=/女僕/.test(nm(cur.chest)),ho=orig('helm',cur.helm,'head'),hb=/女僕髮箍/.test(nm(cur.helm));
  const hx=(maid?-.7:0)+(ho.dx||0),hy=(maid?1:0)+(ho.dy||0);
  const al=window.GearPng&&window.GearPng.alphaOf;
  const drawOne=(m,s)=>{
    c.save();
    if(m.part==='head')c.translate(hx,hy);else if(m.part==='helm')c.translate(hx+(hb?.7:0),hy+(hb?-1:0));
    if(al)c.globalAlpha*=al(s);
    paint(m,lg,t);c.restore();
  };
  let idx=0;
  while(idx<list.length){
    const s=list[idx][4],oc=_ornFn&&_ornCols&&_ornCols[s];
    let end=idx+1;
    while(end<list.length&&list[end][4]===s)end++;
    if(oc){
      const chunk=list.slice(idx,end);
      _ornFn(oc,-44,-46,88,92,1.1,()=>{for(const[,,,m,sl]of chunk)drawOne(m,sl)});
    }else{
      for(let k=idx;k<end;k++)drawOne(list[k][3],list[k][4]);
    }
    idx=end;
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
function hasPet(name){const cf=cfg('pet',name);return !!(cf&&((cf.layers&&cf.layers.length)||(cf.orig&&cf.orig.body&&cf.orig.body.hide)))}
function drawPet(name,sz,animT){
  const cf=c&&cfg('pet',name);if(!cf)return{drawn:false,hideOrig:false};
  const hideOrig=!!orig('pet',name,'body').hide,t=animT??performance.now()/1000,k=sz/36;
  const L=(cf.layers||[]).filter(l=>!l.hidden);
  c.save();c.scale(k,k);
  for(const m of L){
    const i=pic(m.src);if(!i)continue;
    const f=m.follow||'body',sp=Number(m.spd)||1,am=(m.amp!=null&&+m.amp>0)?+m.amp:(f==='hover'?1.8:f==='tail'?.25:f==='body'?.4:.35);
    let dy=0,dr=0;
    if(f==='body')dy=Math.sin(t*4*sp)*am;
    else if(f==='wing')dr=Math.sin(t*7*sp)*am;
    else if(f==='wing2')dr=-Math.sin(t*7*sp)*am;
    else if(f==='tail')dr=Math.sin(t*5*sp)*am;
    else if(f==='hover')dy=Math.sin(t*4.5*sp)*am;
    const px=m.px||0,py=m.py||0;
    c.save();
    c.translate((m.x||0)+px,(m.y||0)+py+dy);
    c.rotate((m.r||0)*Math.PI/180+dr);
    c.translate(-px,-py);
    c.scale(m.fx?-(m.s||1):(m.s||1),m.s||1);
    c.drawImage(i,-i.naturalWidth/2,-i.naturalHeight/2);
    c.restore();
  }
  c.restore();
  return{drawn:true,hideOrig};
}
function itemIcon(name,x,y,z){
  const m=c&&(DATA().icon||{})[name];if(!m)return false;const i=pic(m.src);if(!i)return false;
  const b=box(i,m.src),k=z*.84/(Math.max(b[2]-b[0],b[3]-b[1])||1)*(m.s||1);
  c.save();if(m.a!=null&&m.a<1)c.globalAlpha*=Math.max(0,Math.min(1,m.a));c.translate(x+z/2+(m.x||0)*z/64,y+z/2+(m.y||0)*z/64);c.rotate((m.r||0)*Math.PI/180);c.scale(m.fx?-k:k,k);c.drawImage(i,-i.naturalWidth/2-(b[0]+b[2])/2,-i.naturalHeight/2-(b[1]+b[3])/2);c.restore();return true}
window.GearPng={mode,draw,migrate,pack,itemIcon,hasPet,pet:drawPet,DEF_ANIM,getAnim,walkPose,begin,stack,bow,hand,geo,bowKey,setOrnateDrawer,catalog:[],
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
