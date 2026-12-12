/* 弓手求生 — 武器弓弩模型 (bowLook & drawBow) */
(() => {
  const M = window.ARCHER_MODELS;
  let ctx = M._ctx, T = M._T, P = M._P;
  let OUT = '#20140f', TAU = Math.PI * 2, p2d, rr, clamp, isCrossbow;
  M.onCtx(c => { ctx = c; });
  M.onFrame((t, p) => { T = t; P = p; });
  M.onEnv(e => {
    if (e.OUT !== undefined) OUT = e.OUT;
    if (e.TAU !== undefined) TAU = e.TAU;
    if (e.p2d) p2d = e.p2d;
    if (e.rr) rr = e.rr;
    if (e.clamp) clamp = e.clamp;
    if (e.isCrossbow) isCrossbow = e.isCrossbow;
  });

const SKIN_BOW_MAP = {
  '混元無矢仙弓': 'cultivator',
  '裂地開山魔弩': 'magician',
  '緋櫻侍月靈弓': 'maid',
  '怒海吞舟龍弩': 'pirate',
  '千面幻戲詭弓': 'clown',
  '天闕聖裁王弓': 'knight',
  '回春濟世青囊弓': 'doctor',
  '嘯月逐風靈弓': 'shiba',
  '貫日穿雲神弓': 'archer',
};

function bowLook(it){
  const q=clamp(it?it.q:0,0,6),ws=(it&&it.ws)||'quick',sid=String(it&&it.id||'x'),nm=String((it&&(it.nm||it.name))||'');
  let h=7;for(let i=0;i<sid.length;i++)h=(h*31+sid.charCodeAt(i))|0;
  const pal=[['#b9854a','#5a3a1c','#e8cca0'],['#7fcf5a','#2f5a22','#d4f7b8'],['#5aa8ff','#1d3f7a','#cfe7ff'],['#b100ff','#3d0a5a','#e6b8ff'],['#ffb020','#7a3a00','#ffeaa0'],['#c46bff','#4a1a7a','#ebd0ff'],['#ff3b3b','#5a0a0c','#ffc4c4']][q];
  if(it&&it.pal)for(let i=0;i<3;i++)pal[i]=it.pal[i];
  const elMap={frost:'ice',glacier:'ice',inferno:'fire',meteor:'fire',soul:'thunder',oath:'thunder',stormcall:'thunder',voidrift:'void',fang:'poison',plague:'poison'};
  const shape=it&&it.ws?(elMap[ws]||(ws==='rapid'?'wind':'long')):(['long','wind','ice','long'][Math.abs(h)%4]);
  const accent={ice:'#9ee6ff',fire:'#ff8533',thunder:'#ffe066',void:'#c88aff',poison:'#8bd652',wind:'#e6f2d8',long:pal[2]}[shape];
  const grip={ice:'#2a648a',fire:'#6e2314',thunder:'#6a5214',void:'#431a6b',poison:'#2e4d1c',wind:'#4a6040',long:pal[1]}[shape];
  const skin=(it&&it.skinBow)||SKIN_BOW_MAP[nm]||null;
  return{q,ws,shape,skin,xbow:isCrossbow(it),c:pal[0],d:grip,a:accent}
}
function drawSkinBow(L,pull,small,vib){
  const fp=(d,f,lw=1.4)=>{const p=p2d(d);ctx.fillStyle=f;ctx.fill(p);ctx.lineWidth=lw;ctx.strokeStyle=OUT;ctx.stroke(p)};
  const pN=pull===true?1:(Number(pull)||0),vOff=vib>0?Math.sin(T*65)*vib*3.5:0;
  const drawStr=(sx,sy,col='rgba(245,240,225,.88)',lw=1.1,pullX=sx-7)=>{
    ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pN>0?sx-(sx-pullX)*pN:sx+vOff,0);ctx.lineTo(sx,sy);ctx.stroke();
  };
  switch(L.skin){
    case 'cultivator':{
      // 混元無矢仙弓：青玉仙弧與太極靈弦
      drawStr(1.2,13.5,'rgba(130,255,245,.92)',1.3,-6);
      fp('M 6.2 -3.6 Q 5.2 -9.8 0.4 -13.6 Q 2.4 -15.4 4.2 -13.2 Q 9.5 -9.5 9.6 -3.2 L 9.6 3.2 Q 9.5 9.5 4.2 13.2 Q 2.4 15.4 0.4 13.6 Q 5.2 9.8 6.2 3.6 Z','#56e3db');
      fp('M 1.2 -13.2 L 3.8 -14.8 L 3.4 -12.1 Z','#ffe27a',1);
      fp('M 1.2 13.2 L 3.8 14.8 L 3.4 12.1 Z','#ffe27a',1);
      fp('M 5.9 -3 L 9.9 -3 L 9.9 3 L 5.9 3 Z','#184e59',1.2);
      ctx.fillStyle='#d6fffc';ctx.beginPath();ctx.arc(8,0,1.7,0,TAU);ctx.fill();
      return true;
    }
    case 'magician':{
      // 裂地開山魔弩：紫晶重弩與符文魔石
      drawStr(2,12,'rgba(220,175,255,.9)',1.2,-5.5);
      fp('M -7.5 -2.5 L 10.5 -2.2 L 12.6 0 L 10.5 2.2 L -7.5 2.5 Z','#3b1d5e',1.4);
      fp('M 2.2 -12.6 Q 8.8 -10 10 0 Q 8.8 10 2.2 12.6 L 4.8 12.8 Q 11.6 9.8 12 0 Q 11.6 -9.8 4.8 -12.8 Z','#b968ff',1.4);
      fp('M 2.5 -13.2 L 5 -11.5 L 3 -9.8 Z','#f0d6ff',1);
      fp('M 2.5 13.2 L 5 11.5 L 3 9.8 Z','#f0d6ff',1);
      fp('M -3.2 2 L 0.6 2 L -0.5 5.4 L -3.2 4.6 Z','#24103a',1.1);
      ctx.fillStyle='#e8b8ff';ctx.beginPath();ctx.arc(7.5,0,1.8,0,TAU);ctx.fill();
      return true;
    }
    case 'maid':{
      // 緋櫻侍月靈弓：櫻粉弦月弓與蝴蝶結握把
      drawStr(1.6,12.8,'rgba(255,220,235,.9)',1.1,-5.5);
      fp('M 6.2 -3.2 Q 5.6 -9.2 0.8 -12.6 Q 2.6 -14 4.2 -12.2 Q 9.2 -8.8 9.4 -2.8 L 9.4 2.8 Q 9.2 8.8 4.2 12.2 Q 2.6 14 0.8 12.6 Q 5.6 9.2 6.2 3.2 Z','#ff9ec4');
      fp('M 6.0 -2.8 L 9.6 -2.8 L 9.6 2.8 L 6.0 2.8 Z','#5c1e3c',1.2);
      fp('M 9.6 -1.5 L 12.5 -3.4 L 12.2 0 L 12.5 3.4 L 9.6 1.5 Z','#ff5e99',1);
      ctx.fillStyle='#ffe4f0';ctx.beginPath();ctx.arc(2,-12.5,1.5,0,TAU);ctx.arc(2,12.5,1.5,0,TAU);ctx.fill();
      return true;
    }
    case 'pirate':{
      // 怒海吞舟龍弩：金紅龍首重弩
      drawStr(2,12.2,'rgba(255,235,180,.9)',1.2,-5.5);
      fp('M -7.5 -2.4 L 10.8 -2.3 L 13 0 L 10.8 2.3 L -7.5 2.4 Z','#5e2418',1.4);
      fp('M 2.4 -12.5 Q 8.8 -9.5 9.8 0 Q 8.8 9.5 2.4 12.5 L 4.6 12.8 Q 11.4 9.5 11.8 0 Q 11.4 -9.5 4.6 -12.8 Z','#ffd45a',1.4);
      fp('M 10 -2.6 L 13.8 -1.2 L 13.8 1.2 L 10 2.6 Z','#e8523f',1.1);
      fp('M -3 1.8 L 0.6 1.8 L -0.4 5.3 L -3 4.6 Z','#3b150e',1.1);
      ctx.fillStyle='#7fe8ff';ctx.beginPath();ctx.arc(8,0,1.5,0,TAU);ctx.fill();
      return true;
    }
    case 'clown':{
      // 千面幻戲詭弓：霓虹粉紫金雙角詭弓
      drawStr(1.8,13,'rgba(255,225,240,.88)',1.1,-5.8);
      fp('M 6.2 -3 L 5 -8.2 L 7.8 -10.2 L 1.2 -13.4 L 3.8 -14.2 L 9.8 -9.4 L 7.6 -7 L 9.4 -2.8 L 9.4 2.8 L 7.6 7 L 9.8 9.4 L 3.8 14.2 L 1.2 13.4 L 7.8 10.2 L 5 8.2 L 6.2 3 Z','#ff5a8a');
      fp('M 5.9 -2.8 L 9.6 -2.8 L 9.6 2.8 L 5.9 2.8 Z','#4a154b',1.2);
      fp('M 0.4 -13.2 L 2.8 -14.4 L 2.2 -11.8 Z','#ffe066',1);
      fp('M 0.4 13.2 L 2.8 14.4 L 2.2 11.8 Z','#ffe066',1);
      return true;
    }
    case 'knight':{
      // 天闕聖裁王弓：聖藍金翼神弓
      drawStr(1,13.6,'rgba(225,245,255,.92)',1.2,-6);
      fp('M 6.4 -3.6 Q 5.6 -9.6 0.6 -13.8 L 2.8 -14.6 Q 9 -10.2 9.8 -3.2 L 9.8 3.2 Q 9 10.2 2.8 14.6 L 0.6 13.8 Q 5.6 9.6 6.4 3.6 Z','#78c8ff');
      fp('M 7.6 -6.2 L 11.8 -9.2 L 10.2 -3.6 Z','#ffe885',1.1);
      fp('M 7.6 6.2 L 11.8 9.2 L 10.2 3.6 Z','#ffe885',1.1);
      fp('M 6.2 -3 L 10 -3 L 10 3 L 6.2 3 Z','#1b355c',1.2);
      ctx.fillStyle='#ffe885';ctx.beginPath();ctx.arc(8.2,0,1.6,0,TAU);ctx.fill();
      return true;
    }
    case 'doctor':{
      // 回春濟世青囊弓：翡翠白袍醫療弓
      drawStr(1.4,12.6,'rgba(220,255,240,.9)',1.1,-5.5);
      fp('M 6.2 -3.2 Q 5.4 -9.2 0.8 -12.6 L 2.8 -13.4 Q 8.8 -9.4 9.4 -2.8 L 9.4 2.8 Q 8.8 9.4 2.8 13.4 L 0.8 12.6 Q 5.4 9.2 6.2 3.2 Z','#6dffb8');
      fp('M 6 -3 L 9.6 -3 L 9.6 3 L 6 3 Z','#eafff5',1.2);
      ctx.fillStyle='#ff5a78';ctx.fillRect(7.3,-2,1.2,4);ctx.fillRect(6.1,-0.6,3.6,1.2);
      return true;
    }
    case 'shiba':{
      // 嘯月逐風靈弓：暖橘柴耳月牙弓
      drawStr(1.6,12.6,'rgba(255,244,218,.9)',1.1,-5.5);
      fp('M 6.2 -3.2 Q 5.6 -9 1 -12.2 L 2.8 -13.6 Q 8.8 -9.2 9.4 -2.8 L 9.4 2.8 Q 8.8 9.2 2.8 13.6 L 1 12.2 Q 5.6 9 6.2 3.2 Z','#ffb347');
      fp('M 1.2 -12.2 L 3.8 -14.2 L 4.4 -11.4 Z','#fff0d4',1);
      fp('M 1.2 12.2 L 3.8 14.2 L 4.4 11.4 Z','#fff0d4',1);
      fp('M 6 -2.8 L 9.6 -2.8 L 9.6 2.8 L 6 2.8 Z','#7a3e12',1.2);
      ctx.fillStyle='#ff4f5e';ctx.beginPath();ctx.arc(8.4,2.8,1.5,0,TAU);ctx.fill();
      return true;
    }
    case 'archer':{
      // 貫日穿雲神弓：疾風翠羽長弓
      drawStr(0.4,14,'rgba(235,255,220,.92)',1.1,-6.5);
      fp('M 6.5 -4 Q 5.4 -10.5 0.2 -14.2 L 2.4 -14.8 Q 8.8 -10.6 9.8 -3.2 L 9.8 3.2 Q 8.8 10.6 2.4 14.8 L 0.2 14.2 Q 5.4 10.5 6.5 4 Z','#8eff7a');
      fp('M 1.2 -13.4 L 4.6 -14.4 L 3.2 -11.4 Z','#e8ffd9',1);
      fp('M 1.2 13.4 L 4.6 14.4 L 3.2 11.4 Z','#e8ffd9',1);
      fp('M 6.3 -3.2 L 9.9 -3.2 L 9.9 3.2 L 6.3 3.2 Z','#1f5228',1.2);
      return true;
    }
  }
  return false;
}
function drawBow(L,pull,small,vib=0){
  if(L&&L.skin){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    if(drawSkinBow(L,pull,small,vib)){ctx.restore();return;}
    ctx.restore();
  }
  if(L.xbow){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const fp=(d,f,lw=1.4)=>{const p=p2d(d);ctx.fillStyle=f;ctx.fill(p);ctx.lineWidth=lw;ctx.strokeStyle=OUT;ctx.stroke(p)};
    ctx.strokeStyle='rgba(245,240,225,.85)';ctx.lineWidth=1;const pN=pull===true?1:(Number(pull)||0),vOff=vib>0?Math.sin(T*65)*vib*3:0;ctx.beginPath();ctx.moveTo(2,-11.5);ctx.lineTo(pN>0?2-7*pN:2+vOff,0);ctx.lineTo(2,11.5);ctx.stroke();
    fp('M -7 -2.2 L 10 -2 L 12 0 L 10 2 L -7 2.2 Z',L.d,1.4);
    fp('M 2.5 -12 Q 8.5 -9.5 9.5 0 Q 8.5 9.5 2.5 12 L 4.5 12.2 Q 11 9.5 11.5 0 Q 11 -9.5 4.5 -12.2 Z',L.c,1.4);
    fp('M -3 1.8 L 0.5 1.8 L -0.5 5.2 L -3 4.5 Z',L.d,1.1);
    
    ctx.restore();return;
  }
  const sh=L.shape||'long';
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const fillPath=(d,f,lw=1.5)=>{const p=p2d(d);ctx.fillStyle=f;ctx.fill(p);ctx.lineWidth=lw;ctx.strokeStyle=OUT;ctx.stroke(p)};
  let sx=1,sy=12;
  if(sh==='long'){
    sx=0.5;sy=13.5;
    ctx.strokeStyle='rgba(245,240,225,.85)';ctx.lineWidth=1;const pN=pull===true?1:(Number(pull)||0),vOff=vib>0?Math.sin(T*65)*vib*4:0;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pN>0?sx-(sx+6.5)*pN:sx+vOff,0);ctx.lineTo(sx,sy);ctx.stroke();
    fillPath('M 6.5 -4 Q 5.5 -10 0.5 -13.5 L 2.2 -14.2 Q 8.5 -10 9.5 -3 L 9.5 3 Q 8.5 10 2.2 14.2 L 0.5 13.5 Q 5.5 10 6.5 4 Z',L.c);
    fillPath('M 6.3 -3.2 L 9.6 -3.2 L 9.6 3.2 L 6.3 3.2 Z',L.d,1.3);
  }else if(sh==='wind'){
    sx=3.2;sy=11.5;
    ctx.strokeStyle='rgba(245,248,255,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pull?-6:sx,0);ctx.lineTo(sx,sy);ctx.stroke();
    fillPath('M 5.8 -3 Q 6.2 -8.5 1.2 -10.5 L 3.2 -11.8 Q 9.2 -9 8.8 -2.8 L 8.8 2.8 Q 9.2 9 3.2 11.8 L 1.2 10.5 Q 6.2 8.5 5.8 3 Z',L.c);
    fillPath('M 5.6 -2.6 L 9 -2.6 L 9 2.6 L 5.6 2.6 Z',L.d,1.3);
  }else if(sh==='ice'){
    sx=1;sy=13;
    ctx.strokeStyle='rgba(225,248,255,.88)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pull?-6:sx,0);ctx.lineTo(sx,sy);ctx.stroke();
    fillPath('M 6.2 -3 L 5.2 -9 L 0.2 -13.2 L 2.6 -13.6 L 8.6 -8.5 L 9.6 -2.5 L 9.6 2.5 L 8.6 8.5 L 2.6 13.6 L 0.2 13.2 L 5.2 9 L 6.2 3 Z',L.c);
    ctx.strokeStyle=L.a;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(7.4,-7.5);ctx.lineTo(3,-11.8);ctx.moveTo(7.4,7.5);ctx.lineTo(3,11.8);ctx.stroke();
    fillPath('M 6 -2.8 L 9.8 -2.8 L 9.8 2.8 L 6 2.8 Z',L.d,1.3);
  }else if(sh==='fire'){
    sx=2.8;sy=12.5;
    ctx.strokeStyle='rgba(255,235,205,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pull?-6:sx,0);ctx.lineTo(sx,sy);ctx.stroke();
    fillPath('M 6 -3.5 Q 5.2 -9 0 -11.5 Q 2.4 -13.8 4.8 -12.6 Q 9.8 -9.5 9.6 -3 L 9.6 3 Q 9.8 9.5 4.8 12.6 Q 2.4 13.8 0 11.5 Q 5.2 9 6 3.5 Z',L.c);
    fillPath('M 1.2 -11.6 L 4 -12.4 L 2.8 -14.2 Z',L.a,1.1);
    fillPath('M 1.2 11.6 L 4 12.4 L 2.8 14.2 Z',L.a,1.1);
    fillPath('M 5.8 -3 L 9.8 -3 L 9.8 3 L 5.8 3 Z',L.d,1.3);
  }else if(sh==='thunder'||sh==='void'){
    sx=1.6;sy=13;
    ctx.strokeStyle='rgba(248,245,255,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pull?-6:sx,0);ctx.lineTo(sx,sy);ctx.stroke();
    fillPath('M 6.2 -3 L 4.5 -7.5 L 7.2 -9 L 1.4 -13.4 L 3.8 -13.6 L 9.8 -8.8 L 7.4 -7 L 9.4 -2.8 L 9.4 2.8 L 7.4 7 L 9.8 8.8 L 3.8 13.6 L 1.4 13.4 L 7.2 9 L 4.5 7.5 L 6.2 3 Z',L.c);
    fillPath('M 6 -2.8 L 9.6 -2.8 L 9.6 2.8 L 6 2.8 Z',L.d,1.3);
  }else{
    sx=1.8;sy=12.5;
    ctx.strokeStyle='rgba(235,248,225,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,-sy);ctx.lineTo(pull?-6:sx,0);ctx.lineTo(sx,sy);ctx.stroke();
    fillPath('M 6 -3.2 Q 5.4 -9 0.5 -12 Q 2.6 -14.2 3.8 -11.5 Q 8.8 -8.8 9.2 -2.8 L 9.2 2.8 Q 8.8 8.8 3.8 11.5 Q 2.6 14.2 0.5 12 Q 5.4 9 6 3.2 Z',L.c);
    fillPath('M 5.8 -2.8 L 9.4 -2.8 L 9.4 2.8 L 5.8 2.8 Z',L.d,1.3);
  }

  ctx.restore();
}

  M.bowLook = bowLook;
  M.drawBow = drawBow;
})();
