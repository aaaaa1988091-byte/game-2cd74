/* 弓手求生 — 裝備 / 飾品 / 紀念品 / 道具圖示材質 (GEAR_ART & GEAR_FIT) */
(() => {
  const M = window.ARCHER_MODELS;
  let ctx = M._ctx, T = M._T, P = M._P;
  let OUT = '#20140f', TAU = Math.PI * 2, p2d, ell, rr;
  M.onCtx(c => { ctx = c; });
  M.onFrame((t, p) => { T = t; P = p; });
  M.onEnv(e => {
    if (e.OUT !== undefined) OUT = e.OUT;
    if (e.TAU !== undefined) TAU = e.TAU;
    if (e.p2d) p2d = e.p2d;
    if (e.ell) ell = e.ell;
    if (e.rr) rr = e.rr;
  });

const GEAR_ART=(()=>{
  const LW=3.1, LW2=1.9;                       // 64×64 座標系下的主描邊 / 細節描邊
  // 皇冠與溜冰鞋的實際色票（取自 drawHero0）+ 遊戲內既有金屬灰
  const K={gold:'#ffd45a',red:'#d9462f',green:'#2f7a45',leather:'#6b4a2a',leatherD:'#4a3020',cream:'#e8dcc0',creamD:'#cdb98b',
    ice:'#e9f6fb',iceB:'#8fe8ff',steel:'#8b94a0',steelD:'#5e6670',steelL:'#c9ced6',hair:'#5a3a2a'};
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const dk=c=>mix(c,'#20140f',.26), lt=c=>mix(c,'#ffffff',.42);

  // ---- 基本繪製元件 ---------------------------------------------------
  const bbox=d=>{const n=d.match(/-?\d*\.?\d+/g).map(Number);let a=1e9,b=1e9,c=-1e9,e=-1e9;for(let i=0;i+1<n.length;i+=2){a=Math.min(a,n[i]);c=Math.max(c,n[i]);b=Math.min(b,n[i+1]);e=Math.max(e,n[i+1])}return [a,b,c,e]};
  // 路徑形狀：填色 → (裁切內)平塗陰影 + 高光 → 描邊
  function sp(d,fill,o){o=o||{};const P=p2d(d),c=ctx;
    c.fillStyle=fill;c.fill(P);
    if(o.sh!==false||o.hl){const [x0,y0,x1,y1]=bbox(d),w=x1-x0,h=y1-y0;c.save();c.clip(P);
      if(o.sh!==false){c.fillStyle=o.shc||dk(fill);c.beginPath();c.moveTo(x0+w*.64,y0-2);c.lineTo(x1+2,y0-2);c.lineTo(x1+2,y1+2);c.lineTo(x0-2,y1+2);c.lineTo(x0-2,y0+h*.8);c.lineTo(x0+w*.64,y0+h*.8);c.closePath();c.fill()}
      if(o.hl){c.strokeStyle=o.hlc||lt(fill);c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(x0+w*.2,y0+h*.2);c.lineTo(x0+w*.2,y0+h*.2+h*(o.hl===true?.26:o.hl));c.stroke()}
      c.restore()}
    if(o.stroke!==false){c.lineWidth=o.lw||LW;c.strokeStyle=o.oc||OUT;c.lineJoin='round';c.lineCap='round';c.stroke(P)}}
  const outline=(d,w)=>{ctx.lineWidth=w||LW;ctx.strokeStyle=OUT;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p2d(d))};
  const poly=(pts,fill,o)=>sp('M'+pts.map(p=>p.join(' ')).join('L')+'Z',fill,o);
  const E=(x,y,rx,ry,fill,o)=>{o=o||{};const c=ctx;c.beginPath();c.ellipse(x,y,rx,ry,o.rot||0,0,TAU);c.fillStyle=fill;c.fill();
    if(o.sh){c.save();c.clip();c.fillStyle=dk(fill);c.beginPath();c.ellipse(x-rx*.3,y-ry*.3,rx*1.05,ry*1.05,0,0,TAU);c.rect(x-rx*2,y-ry*2,rx*4,ry*4);c.fill('evenodd');c.restore()}
    if(o.stroke!==false){c.lineWidth=o.lw||LW;c.strokeStyle=OUT;c.stroke()}};
  const R=(x,y,w,h,r,fill,o)=>sp(`M${x+r} ${y}L${x+w-r} ${y}Q${x+w} ${y} ${x+w} ${y+r}L${x+w} ${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}L${x+r} ${y+h}Q${x} ${y+h} ${x} ${y+h-r}L${x} ${y+r}Q${x} ${y} ${x+r} ${y}Z`,fill,o);
  const L=(x1,y1,x2,y2,col,w)=>{const c=ctx;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w||LW2;c.strokeStyle=col||OUT;c.lineCap='round';c.stroke()};
  const dot=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill()};
  const curve=(d,col,w)=>{const c=ctx;c.lineWidth=w||LW2;c.strokeStyle=col||OUT;c.lineCap='round';c.stroke(p2d(d))};
  // 寶石：外框 + 平塗刻面 + 小塊白色高光（同皇冠寶石的簡化程度）
  function gem(x,y,r,col,kind){const c=ctx;c.save();c.translate(x,y);
    const d=kind==='round'?null:kind==='drop'?`M0 ${-r*1.25}L${r*.9} ${r*.1}Q${r*.9} ${r*1.1} 0 ${r*1.15}Q${-r*.9} ${r*1.1} ${-r*.9} ${r*.1}Z`:`M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`;
    if(d)sp(d,col,{lw:LW2+.2,sh:true});else E(0,0,r,r,col,{lw:LW2+.2,sh:true});
    ctx.fillStyle='#fff';ctx.fillRect(-r*.45,-r*.5,Math.max(1.4,r*.28),Math.max(1.4,r*.28));c.restore()}
  const rivet=(x,y,col)=>dot(x,y,1.5,col||K.steelL);
  const stitch=(x1,y1,x2,y2,col)=>{const c=ctx;c.save();c.setLineDash([2.4,2.6]);L(x1,y1,x2,y2,col||OUT,1.4);c.restore()};

  // ---- 頭盔 -----------------------------------------------------------
  const helm={
    '雪人圓帽'(){ // 圓頂禮帽：深藍灰帽身 + 紅帽帶 + 金別針
      E(0,15,26,7,'#2b3550',{sh:false});
      sp('M-16 15L-17 -8Q-17 -25 0 -25Q17 -25 17 -8L16 15Z','#37465f',{hl:.3});
      sp('M-16.5 1L16.5 1L16 11L-16 11Z',K.red,{sh:true,lw:LW2+.3});
      dot(0,6,3.3,K.gold);dot(-.9,5,1,'#fff6c8');
    },
    '騎士鐵盔'(){
      sp('M-22 16L-22 -4Q-22 -26 0 -27Q22 -26 22 -4L22 16L13 22L-13 22Z',K.steel,{hl:.34});
      R(-22,-4,44,9,2,K.steelD,{sh:false,lw:LW2+.3});
      R(-16,-2.2,32,3.4,1,'#10151c',{sh:false,stroke:false});
      sp('M-3 -27L0 -33L3 -27Z',K.gold,{sh:false,lw:LW2});
      L(0,-27,0,-6,K.steelL,2);
      poly([[-6,8],[6,8],[6,18],[0,22],[-6,18]],K.steelD,{sh:false,lw:LW2});
      rivet(-17,10);rivet(17,10);dot(0,2,1.8,K.gold);
    },
    '盾騎士盔'(){ // 圓桶大盔 + 藍色盔纓條 + 十字面罩縫
      R(-21,-24,42,44,8,K.steelL,{hl:.3});
      R(-21,-24,42,10,5,K.steelD,{sh:false,lw:LW2+.3});
      R(-18,-6,36,5,1.5,'#10151c',{sh:false,stroke:false});
      R(-2.5,-24,5,44,1,'#10151c',{sh:false,stroke:false});
      poly([[-6,-24],[6,-24],[3,-32],[-3,-32]],'#3f6fb8',{sh:true,lw:LW2+.3});
      for(const y of[8,13])L(-12,y,12,y,K.steelD,2);
      rivet(-17,-19,K.gold);rivet(17,-19,K.gold);rivet(-17,15,K.gold);rivet(17,15,K.gold);
    },
    '熔岩頭盔'(){
      poly([[-21,15],[-23,-3],[-14,-22],[-4,-16],[0,-27],[4,-16],[14,-22],[23,-3],[21,15],[10,21],[-10,21]],'#5a3a30',{hl:.3});
      poly([[-23,-3],[-31,-14],[-20,-10]],'#3d2620',{sh:false,lw:LW2+.3});poly([[23,-3],[31,-14],[20,-10]],'#3d2620',{sh:false,lw:LW2+.3});
      curve('M-12 -14L-6 -2L-12 6L-7 15','#ff8a2a',2.6);curve('M12 -14L6 -3L11 6','#ff8a2a',2.6);curve('M0 -20L0 -6','#ffd45a',2.2);
      poly([[-13,0],[-4,4],[-4,8],[-13,6]],'#ffd45a',{sh:false,lw:LW2});poly([[13,0],[4,4],[4,8],[13,6]],'#ffd45a',{sh:false,lw:LW2});
    },
    '亡魂面具'(){ // 慘白長臉面具 + 紫色鬼火眼
      sp('M-19 -14Q-19 -27 0 -27Q19 -27 19 -14L17 6Q14 18 0 26Q-14 18 -17 6Z','#dfe6f4',{hl:.34});
      sp('M-13 -10Q-6 -12 -3 -3Q-6 4 -13 1Z','#2a1f45',{sh:false,lw:LW2+.2});
      sp('M13 -10Q6 -12 3 -3Q6 4 13 1Z','#2a1f45',{sh:false,lw:LW2+.2});
      dot(-8,-5,2.4,'#c9a3ff');dot(8,-5,2.4,'#c9a3ff');
      sp('M-3 6L3 6L0 13Z','#2a1f45',{sh:false,lw:LW2});
      curve('M-6 17L-3 20L0 17L3 20L6 17','#2a1f45',2);curve('M0 -27L-2 -17','#8f7fb0',1.8);
    },
    '亡者面具'(){ // 骨白獸角骷髏面具
      poly([[-17,-16],[-26,-28],[-12,-24]],K.creamD,{sh:false,lw:LW2+.3});poly([[17,-16],[26,-28],[12,-24]],K.creamD,{sh:false,lw:LW2+.3});
      sp('M-19 -12Q-19 -26 0 -26Q19 -26 19 -12L18 6L11 12L11 22L-11 22L-11 12L-18 6Z',K.cream,{hl:.3});
      sp('M-14 -9Q-6 -12 -3 -3Q-5 5 -13 2Z','#241a38',{sh:false,lw:LW2+.2});sp('M14 -9Q6 -12 3 -3Q5 5 13 2Z','#241a38',{sh:false,lw:LW2+.2});
      dot(-8,-4,2.2,'#7dffb2');dot(8,-4,2.2,'#7dffb2');
      sp('M-2 5L2 5L0 10Z','#241a38',{sh:false,lw:1.6});
      for(const x of[-6,-2,2,6])L(x,13,x,21,OUT,1.6);curve('M-4 -26L1 -17L-3 -11','#8b7a5a',1.6);
    },
    '終焉面具'(){ // 虛空紫晶雙角面具
      poly([[-17,-16],[-26,-29],[-11,-24]],'#7a38c8',{sh:false,lw:LW2+.3});poly([[17,-16],[26,-29],[11,-24]],'#7a38c8',{sh:false,lw:LW2+.3});
      sp('M-19 -12Q-19 -26 0 -26Q19 -26 19 -12L18 6L11 12L11 22L-11 22L-11 12L-18 6Z','#3a245c',{hl:.32});
      sp('M-14 -9Q-6 -12 -3 -3Q-5 5 -13 2Z','#160c28',{sh:false,lw:LW2+.2});sp('M14 -9Q6 -12 3 -3Q5 5 13 2Z','#160c28',{sh:false,lw:LW2+.2});
      dot(-8,-4,2.4,'#e09eff');dot(8,-4,2.4,'#e09eff');
      poly([[0,-22],[4,-16],[0,-11],[-4,-16]],'#c47aff',{sh:false,lw:LW2});
      sp('M-2 5L2 5L0 10Z','#160c28',{sh:false,lw:1.6});
      for(const x of[-6,-2,2,6])L(x,13,x,21,'#c47aff',1.5);
    },
    '鐵片頭盔'(){
      sp('M-22 14L-22 -2Q-22 -25 0 -26Q22 -25 22 -2L22 14L12 20L-12 20Z','#a7b0bd',{hl:.34});
      R(-22,-1,44,6,2,K.leather,{sh:true,lw:LW2+.3});
      poly([[-5,-1],[5,-1],[5,15],[0,20],[-5,15]],K.steelD,{sh:false,lw:LW2});
      curve('M-14 -16Q0 -24 14 -16',K.steelL,2);for(const x of[-17,-9,9,17])rivet(x,2);
    },
    '海盜船長帽'(){
      sp('M-26 11Q-18 -19 0 -18Q18 -19 26 11Q11 16 0 14Q-11 16 -26 11Z','#1d2334',{hl:.25});
      sp('M-21 7Q0 10 21 7L18 1Q0 4 -18 1Z','#b82e38',{sh:false,lw:LW2});
      curve('M-24 9Q-16 -16 0 -15.5Q16 -16 24 9','#ffd45a',2.2);
      dot(0,-4,4.8,'#ffd45a');
      ctx.fillStyle='#1d2334';ctx.fillRect(-2.4,-5.4,1.6,1.8);ctx.fillRect(.8,-5.4,1.6,1.8);
    },
    '女僕髮箍'(){ // 荷葉邊白蕾絲髮箍 + 左側黑蝴蝶結與白緞帶（與玩家穿戴一致）
      for(let a=-1.05;a<=1.05;a+=.26){const x=Math.sin(a)*22,y=8-Math.cos(a)*22;E(x,y,5.6,5.6,'#fdf0e9',{lw:LW2})}
      curve('M-21 9Q0 -22 21 9',OUT,7.5);curve('M-21 9Q0 -22 21 9','#e0cdca',3.8);
      poly([[-14,-11],[-22,5],[-14,7]],'#fdf0e9',{sh:true,lw:LW2});
      poly([[-10,-10],[-10,7],[-3,5]],'#fdf0e9',{sh:true,lw:LW2});
      poly([[-13,-13],[-24,-21],[-22,-7]],'#40363a',{sh:false,lw:LW2+.2});
      poly([[-13,-13],[-2,-21],[-4,-7]],'#40363a',{sh:false,lw:LW2+.2});
      E(-13,-13,4,4,'#40363a',{lw:LW2+.2});
    },
    '哥布林王的王冠'(){ // 黃金三尖王冠 + 紅寶石（與玩家穿戴一致）
      sp('M-21 15L-24 -12L-9 1L0 -18L9 1L24 -12L21 15Z',K.gold,{hl:.3});
      gem(0,6,5.2,K.red,'round');
      dot(-12,6,1.8,'#fff6c8');dot(12,6,1.8,'#fff6c8');
    },
    '裁決者之冕'(){ // 聖金高冠 + 冰藍寶石（與玩家穿戴一致）
      sp('M-20 16L-22 -10L-10 0L0 -22L10 0L22 -10L20 16Z',K.gold,{hl:.32});
      R(-20,11,40,6,2,'#e8c46a',{sh:false,lw:LW2});
      gem(0,2,5.6,'#7fe8ff','diamond');
      dot(-12,5,1.8,'#fff');dot(12,5,1.8,'#fff');
    },
    '炎魔之角'(){ // 焦黑熔岩盔 + 烈焰雙角 + 熔岩裂紋（與玩家穿戴一致）
      poly([[-16,-14],[-28,-32],[-8,-22]],'#ff6a2a',{sh:true,lw:LW2+.3});
      poly([[16,-14],[28,-32],[8,-22]],'#ff6a2a',{sh:true,lw:LW2+.3});
      sp('M-21 15L-21 -4Q-21 -25 0 -26Q21 -25 21 -4L21 15L11 21L-11 21Z','#4a231c',{hl:.3});
      curve('M-10 -18L-5 -4L-11 8','#ff9436',2.4);curve('M10 -18L5 -4L11 8','#ff9436',2.4);
      R(-20,10,40,6,2,'#321612',{sh:false,lw:LW2});dot(0,13,2.2,'#ffd050');
    },
    '岩殼頭盔'(){ // 花崗灰岩盔 + 黃金頂飾（與玩家穿戴一致）
      sp('M-22 15L-22 -4Q-22 -25 0 -26Q22 -25 22 -4L22 15L12 21L-12 21Z','#7a828f',{hl:.3});
      poly([[-5,-28],[5,-28],[3.5,-18],[-3.5,-18]],K.gold,{sh:true,lw:LW2});
      R(-22,1,44,8,2,'#565d68',{sh:false,lw:LW2+.3});
      rivet(-15,5,K.gold);rivet(15,5,K.gold);curve('M-11 -14L-6 -6L-12 0','#565d68',1.8);
    },
    '不死者頭盔'(){ // 暗金不死翼盔 + 翠綠/金紅靈魂核心
      sp('M-22 15L-22 -5Q-22 -27 0 -28Q22 -27 22 -5L22 15L12 22L-12 22Z','#323846',{hl:.3});
      poly([[-22,-4],[-31,-19],[-18,-14]],'#ffd45a',{sh:true,lw:LW2});
      poly([[22,-4],[31,-19],[18,-14]],'#ffd45a',{sh:true,lw:LW2});
      R(-18,-3,36,7,2,'#1e232d',{sh:false,lw:LW2});
      gem(0,-12,5,'#6dffb8','diamond');
      L(0,-28,0,-19,'#ffd45a',2.2);
    },
    '小丑雙角鈴帽'(){
      sp('M-22 10Q-20 -12 0 -10Q20 -12 22 10Q10 15 0 13Q-10 15 -22 10Z','#d9385a',{hl:.25});
      sp('M-18 6Q-26 -16 -10 -22Q-4 -14 -2 -4Z','#8b36c9',{hl:.2});
      sp('M18 6Q26 -16 10 -22Q4 -14 2 -4Z','#ffd45a',{hl:.25});
      dot(-11,-22,4.5,'#ffd45a');dot(11,-22,4.5,'#ff5a8a');dot(0,-10,3.5,'#72e8ff');
    },
    '皇家騎士翼盔'(){
      sp('M-18 14L-16 -6Q0 -22 16 -6L18 14Q0 18 -18 14Z','#c8d4e3',{hl:.35});
      sp('M-11 2L11 2L9 13L-9 13Z','#2a3444',{sh:false,lw:LW2});
      L(-7,5,-7,12,'#8ca0b8',1.5);L(0,4,0,12,'#8ca0b8',1.5);L(7,5,7,12,'#8ca0b8',1.5);
      poly([[-16,-2],[-26,-16],[-14,-10]],'#ffd45a',{lw:LW2});
      poly([[16,-2],[26,-16],[14,-10]],'#ffd45a',{lw:LW2});
      sp('M-4 -18Q0 -28 8 -20Q2 -15 -4 -14Z','#3b78d8',{hl:.2});
    },
    '魔術師高禮帽'(){
      sp('M-15 8L-13 -22Q0 -25 13 -22L15 8Z','#1d1b26',{hl:.2});
      sp('M-14 2L14 2L14.5 8L-14.5 8Z','#c42b4b',{sh:false,lw:LW2});
      E(0,10,25,6,'#1d1b26',{lw:LW2+.3});
      R(-5,-14,10,13,1.5,'#fff7ea');
      poly([[0,-10],[-2.5,-7],[0,-4],[2.5,-7]],'#d9385a',{sh:false,stroke:false});
    },
    '醫師額鏡頭帶'(){
      R(-22,-4,44,11,4,'#f4f8fb',{hl:.25});
      dot(0,1,11,'#c8d6e5');dot(0,1,7,'#e8f6ff');
      dot(0,1,2.2,'#5882a6');
      R(-16,-1.5,5,5,1,'#e63946',{sh:false,stroke:false});
    },
    '修仙玉冠束髮'(){
      sp('M-15 14Q-16 -2 0 -6Q16 -2 15 14Z','#222530',{hl:.2});
      sp('M-8 -4L-6 -20L6 -20L8 -4Z','#58d6c1',{hl:.3});
      R(-9,-8,18,5,2,'#ffd45a');
      curve('M-22 -12Q0 -18 22 -12','#ffd45a',2.2);
      dot(0,-13,3.5,'#b8fff0');
    },
    '柴犬絨毛耳帽'(){
      poly([[-17,-2],[-23,-23],[-5,-11]],'#e8933c',{lw:LW2});
      poly([[-15,-5],[-19,-18],[-8,-10]],'#fff3df',{sh:false,stroke:false});
      poly([[17,-2],[23,-23],[5,-11]],'#e8933c',{lw:LW2});
      poly([[15,-5],[19,-18],[8,-10]],'#fff3df',{sh:false,stroke:false});
      sp('M-20 12Q-18 -13 0 -13Q18 -13 20 12Q0 16 -20 12Z','#e8933c',{hl:.25});
      E(0,6,14,8,'#fff3df',{sh:false,lw:LW2});
      dot(-6,-3,2.2,'#fff3df');dot(6,-3,2.2,'#fff3df');
    },
    '神射羽飾兜帽'(){
      sp('M-21 14Q-18 -16 0 -20Q18 -16 21 14Q8 18 0 16Q-8 18 -21 14Z','#2f6e3e',{hl:.25});
      sp('M-13 13Q-10 -8 0 -10Q10 -8 13 13Z','#1a3a22',{sh:false,lw:LW2});
      poly([[8,-12],[24,-24],[14,-6]],'#ffd45a',{lw:LW2});
      curve('M8 -12L21 -21','#fff4b8',1.5);
    },
    '頭盔'(){
      sp('M-21 12L-21 -4Q-21 -24 0 -25Q21 -24 21 -4L21 12L11 19L-11 19Z',K.leather,{hl:.34});
      R(-21,-1,42,6,2,K.steelD,{sh:false,lw:LW2+.3});for(const x of[-14,0,14])rivet(x,2);stitch(-16,-12,16,-12,K.creamD);
    }
  };

  // ---- 胸甲 -----------------------------------------------------------
  const tunic=(fill,o)=>{ // 通用上衣輪廓（含袖）
    o=o||{};const sl=o.sleeve===undefined?.7:o.sleeve;
    sp(`M-10 -25L-6 -20Q0 -16 6 -20L10 -25L${20+sl*8} -15L${25+sl*6} ${-1+sl*8}L${15+sl*4} ${3+sl*2}L16 25L-16 25L${-15-sl*4} ${3+sl*2}L${-25-sl*6} ${-1+sl*8}L${-20-sl*8} -15Z`,fill,{hl:.3,lw:o.lw});
  };
  const chest={
    '哥布林麻布衣'(){
      tunic(K.creamD);
      sp('M-6 -20Q0 -14 6 -20L3 -9L-3 -9Z',K.leather,{sh:false,lw:LW2});
      L(0,-17,0,-8,K.creamD,2);
      R(-16,10,32,7,2,K.leather,{sh:true,lw:LW2+.3});R(-3,9,6,9,1.5,K.gold,{sh:false,lw:LW2});
      poly([[6,-4],[13,-4],[13,3],[6,3]],K.green,{sh:false,lw:LW2});stitch(-12,19,12,19,K.leatherD);
      curve('M-18 -2L-22 6','#a99870',1.4);curve('M17 2L21 8','#a99870',1.4);
    },
    '弓騎兵輕甲'(){
      tunic('#8a5a32');
      sp('M-24 -14L-12 -22L-8 -12L-17 -2L-25 -3Z',K.steel,{hl:.3,lw:LW2+.4});
      sp('M-14 -21L22 22L14 24L-17 -14Z',K.leatherD,{sh:false,lw:LW2+.4}); // 斜背箭袋帶
      R(-17,10,34,7,2,K.leatherD,{sh:false,lw:LW2+.3});R(-3,9,7,9,1.5,K.gold,{sh:false,lw:LW2});
      curve('M-4 -17L-4 -6',K.steelL,2);rivet(1,-8,K.gold);
    },
    '盾騎士板甲'(){
      sp('M-14 -25L14 -25L22 -13L21 10L12 25L-12 25L-21 10L-22 -13Z',K.steel,{hl:.3});
      sp('M-27 -17L-16 -26L-9 -15L-14 -3L-26 -5Z',K.steelL,{hl:.32,lw:LW2+.5});sp('M27 -17L16 -26L9 -15L14 -3L26 -5Z',K.steelL,{lw:LW2+.5});
      sp('M-9 -17L9 -17L9 6Q9 14 0 19Q-9 14 -9 6Z','#3f6fb8',{sh:true,lw:LW2+.3});
      poly([[0,-12],[3,-4],[0,6],[-3,-4]],K.gold,{sh:false,lw:1.6});L(-5,-5,5,-5,K.gold,2.2);
      R(-17,15,34,5,2,K.steelD,{sh:false,lw:LW2});rivet(-17,-8);rivet(17,-8);
    },
    '裂地重甲'(){
      poly([[-14,-24],[14,-24],[24,-10],[22,10],[14,25],[-14,25],[-22,10],[-24,-10]],'#7b6a58',{hl:.3});
      poly([[-30,-16],[-24,-30],[-13,-18],[-15,-4],[-27,-6]],'#5a4a3c',{sh:true,lw:LW2+.5});poly([[30,-16],[24,-30],[13,-18],[15,-4],[27,-6]],'#5a4a3c',{sh:true,lw:LW2+.5});
      curve('M-8 -22L-3 -8L-10 2L-4 14L-8 24','#ffb23a',2.4);curve('M9 -16L4 -4L12 8','#ffb23a',2.2);
      R(-18,12,36,7,2,K.leatherD,{sh:false,lw:LW2});rivet(-12,15.5,K.gold);rivet(12,15.5,K.gold);
    },
    '熔岩核心胸甲'(){
      poly([[-14,-24],[14,-24],[24,-9],[21,12],[12,25],[-12,25],[-21,12],[-24,-9]],'#4b3029',{hl:.3});
      poly([[-29,-15],[-23,-28],[-12,-17],[-15,-4],[-26,-6]],'#32201b',{sh:true,lw:LW2+.5});poly([[29,-15],[23,-28],[12,-17],[15,-4],[26,-6]],'#32201b',{sh:true,lw:LW2+.5});
      E(0,1,10.5,10.5,'#ff7a2a',{lw:LW2+.4});E(0,1,5.5,5.5,'#ffd45a',{stroke:false});dot(-2,-1.5,1.6,'#fff6c8');
      curve('M-9 8L-15 15L-12 22','#ff8a2a',2.2);curve('M9 8L16 14L12 22','#ff8a2a',2.2);curve('M0 -9L0 -20','#ff8a2a',2.2);
    },
    '王牙胸甲'(){
      tunic(K.green,{sleeve:.4});
      sp('M-12 -22L12 -22L16 -6L12 16L0 22L-12 16L-16 -6Z',K.leather,{hl:.3,lw:LW2+.4});
      for(const s of[-1,1])poly([[s*17,-14],[s*31,-26],[s*25,-8]],K.cream,{sh:true,lw:LW2+.4});
      for(const s of[-1,1])poly([[s*5,2],[s*10,2],[s*7.5,12]],K.cream,{sh:false,lw:1.6});
      R(-16,15,32,6,2,K.gold,{sh:true,lw:LW2});E(0,-8,3.5,3.5,K.red,{lw:LW2,stroke:true});
    },
    '守誓者胸甲'(){
      sp('M-14 -25L14 -25L22 -13L21 10L12 25L-12 25L-21 10L-22 -13Z','#f1ead8',{hl:.3});
      sp('M-27 -17L-16 -26L-9 -15L-14 -3L-26 -5Z',K.gold,{hl:.3,lw:LW2+.5});sp('M27 -17L16 -26L9 -15L14 -3L26 -5Z',K.gold,{lw:LW2+.5});
      R(-3.5,-18,7,34,1.5,K.gold,{sh:false,lw:LW2});R(-11,-9,22,6,1.5,K.gold,{sh:false,lw:LW2});
      sp('M-17 17L17 17L12 25L-12 25Z','#3f6fb8',{sh:true,lw:LW2+.2});gem(0,-6,3.2,'#6ec3ff','round');
    },
    '海盜船長大衣'(){
      sp('M-20 -14L-11 -20L0 -15L11 -20L20 -14L22 20L-22 20Z','#8c242e',{hl:.25});
      sp('M-18 -14L-7 -19L-3 4L-17 4Z','#1d2334',{sh:false,lw:LW2});
      sp('M18 -14L7 -19L3 4L17 4Z','#1d2334',{sh:false,lw:LW2});
      sp('M-7 -17L0 2L7 -17Z','#f5efe4',{sh:false,lw:LW2});
      R(-24,-18,10,7,2.5,'#ffd45a');R(14,-18,10,7,2.5,'#ffd45a');
      R(-20,6,40,7,2,'#3a2418');R(-5,4.5,10,9.5,2,'#ffd45a');
      dot(-8,-6,1.8,'#ffd45a');dot(8,-6,1.8,'#ffd45a');dot(-8,1,1.8,'#ffd45a');dot(8,1,1.8,'#ffd45a');
    },
    '女僕圍裙裝'(){ // 黑色蓬裙女僕裝 + 純白圍裙 + 粉紅蝴蝶結
      sp('M-13 -24L13 -24L20 -10L16 4L25 24L-25 24L-16 4L-20 -10Z','#1e1c26',{hl:.25});
      for(let fx=-20;fx<=20;fx+=8)E(fx,24,4.6,3.5,'#fff5fa',{lw:LW2});
      sp('M-10 -20L10 -20L12 18L-12 18Z','#fff5fa',{sh:false,lw:LW2});
      poly([[0,-14],[-9,-19],[-8,-10]],'#ff6fa5',{lw:LW2});
      poly([[0,-14],[9,-19],[8,-10]],'#ff6fa5',{lw:LW2});
      dot(0,-14,2.4,'#ffd45a');
    },
    '花崗重甲'(){ // 花崗灰重甲 + 雙肩甲 + 金色核心與腰扣
      sp('M-14 -25L14 -25L22 -13L21 10L12 25L-12 25L-21 10L-22 -13Z','#6d7582',{hl:.3});
      sp('M-27 -17L-16 -26L-9 -15L-14 -3L-26 -5Z','#b8c2d0',{hl:.3,lw:LW2+.4});
      sp('M27 -17L16 -26L9 -15L14 -3L26 -5Z','#b8c2d0',{lw:LW2+.4});
      L(0,-16,0,14,'#565d68',2.2);rivet(-11,-4,K.gold);rivet(11,-4,K.gold);
      R(-17,13,34,6,2,'#4a3020',{sh:false,lw:LW2});R(-4,12,8,8,1.5,K.gold,{sh:false,lw:LW2});
      gem(0,-4,3.8,K.gold,'diamond');
    },
    '暴君毒鱗甲'(){ // 深綠毒鱗重甲 + 金邊肩刺 + 劇毒綠晶
      sp('M-14 -25L14 -25L22 -13L21 10L12 25L-12 25L-21 10L-22 -13Z','#2e5c3a',{hl:.3});
      for(const s of[-1,1])poly([[s*17,-14],[s*29,-27],[s*25,-7]],K.gold,{sh:true,lw:LW2+.3});
      for(const y of[-6,2,10])for(const x of[-8,0,8])curve(`M${x-4} ${y}Q${x} ${y+5} ${x+4} ${y}`,'#66b874',1.8);
      R(-17,14,34,6,2,'#1d3a24',{sh:false,lw:LW2});R(-4,13,8,8,1.5,K.gold,{sh:false,lw:LW2});
      gem(0,-10,4.2,'#8eff7a','diamond');
    },
    '極地霜皇甲'(){ // 冰藍霜皇板甲 + 冰晶肩刺 + 寒霜核心
      sp('M-14 -25L14 -25L22 -13L21 10L12 25L-12 25L-21 10L-22 -13Z','#4f98c8',{hl:.3});
      sp('M-27 -16L-16 -26L-9 -15L-14 -3L-26 -5Z','#e6fbff',{hl:.3,lw:LW2+.4});
      sp('M27 -16L16 -26L9 -15L14 -3L26 -5Z','#e6fbff',{lw:LW2+.4});
      for(const s of[-1,1])poly([[s*16,-25],[s*22,-33],[s*24,-19]],'#a8ecff',{sh:false,lw:LW2});
      curve('M-9 -6L-4 4L-9 11M9 -6L4 4L9 11','#a8ecff',2);
      R(-17,14,34,6,2,'#2c5878',{sh:false,lw:LW2});R(-4,13,8,8,1.5,'#e6fbff',{sh:false,lw:LW2});
      gem(0,-6,4.2,'#72e8ff','diamond');
    },
    '小丑菱格戲服'(){
      sp('M-19 -16L-10 -21L0 -16L10 -21L19 -16L22 21L-22 21Z','#8b36c9',{hl:.22});
      poly([[0,-16],[19,-16],[22,21],[0,21]],'#d9385a',{sh:false,stroke:false});
      poly([[0,-8],[-7,2],[0,12],[7,2]],'#ffd45a',{sh:false,lw:LW2});
      dot(0,-5,2.4,'#72e8ff');dot(0,4,2.4,'#72e8ff');dot(0,13,2.4,'#72e8ff');
      R(-21,9,42,6,2,'#ffd45a');
    },
    '皇家騎士聖鎧'(){
      sp('M-20 -15L-11 -21L0 -15L11 -21L20 -15L21 20L-21 20Z','#c8d4e3',{hl:.35});
      R(-24,-19,10,8,3,'#3b78d8');R(14,-19,10,8,3,'#3b78d8');
      curve('M-12 -10L0 6L12 -10','#ffd45a',2.8);
      dot(0,-2,4.2,'#5cc4ff');
      R(-19,8,38,6,2,'#ffd45a');
    },
    '魔術師燕尾服'(){
      sp('M-19 -15L-10 -21L0 -15L10 -21L19 -15L21 21L-21 21Z','#1d1b26',{hl:.22});
      poly([[-7,-16],[0,5],[7,-16]],'#f7f5f0',{sh:false,lw:LW2});
      poly([[-5,-8],[0,8],[5,-8]],'#c42b4b',{sh:false,lw:LW2});
      dot(-5,-2,1.6,'#ffd45a');dot(5,-2,1.6,'#ffd45a');
      R(-17,8,34,5,2,'#c42b4b');
    },
    '醫師白袍制服'(){
      sp('M-20 -15L-10 -21L0 -15L10 -21L20 -15L21 21L-21 21Z','#f4f8fb',{hl:.25});
      poly([[-7,-18],[0,-2],[7,-18]],'#36a89b',{sh:false,lw:LW2});
      L(0,-2,0,20,'#cfdbe6',1.6);
      R(5,0,10,11,2,'#e3eef5',{lw:LW2});
      R(8.5,2.5,3,6,.6,'#e63946',{sh:false,stroke:false});
      R(7,4,6,3,.6,'#e63946',{sh:false,stroke:false});
    },
    '修仙太極道袍'(){
      sp('M-19 -15L-10 -21L0 -15L10 -21L19 -15L23 21L-23 21Z','#e8f7f4',{hl:.25});
      sp('M-19 -15L-6 -19L8 12L-21 14Z','#3aa89d',{sh:false,lw:LW2});
      curve('M-10 -18L6 10','#ffd45a',2.2);
      R(-19,7,38,6,2,'#26736b');
      dot(0,10,4.5,'#ffd45a');
    },
    '柴犬蓬蓬連身衣'(){
      sp('M-19 -15L-10 -20L0 -16L10 -20L19 -15L22 20L-22 20Z','#e8933c',{hl:.25});
      E(0,4,12,14,'#fff3df',{sh:false,lw:LW2});
      R(-18,-10,36,5,2,'#d93838');
      dot(0,-6,4,'#ffd45a');
    },
    '神射遊俠戰衣'(){
      sp('M-19 -15L-10 -21L0 -15L10 -21L19 -15L21 20L-21 20Z','#2f6e3e',{hl:.25});
      L(-12,-17,12,18,'#7a4a24',5);L(-12,-17,12,18,'#ffd45a',1.4);
      R(-19,7,38,6,2,'#5e381a');R(-4,6,8,8,2,'#ffd45a');
    },
    '胸甲'(){tunic('#8b6a3a');R(-16,12,32,6,2,K.leatherD,{sh:false,lw:LW2});R(-3,11,6,8,1.5,K.gold,{sh:false,lw:LW2});}
  };

  // ---- 手套 -----------------------------------------------------------
  // 拳頭 + 袖口：o.fill 手背色，o.cuff 袖口色
  function mitt(o){
    sp('M-14 -2L-14 -20Q-14 -26 -10 -26Q-7 -26 -7 -22Q-7 -27 -3 -27Q1 -27 1 -22Q1 -27 5 -27Q9 -27 9 -21Q9 -26 13 -25Q16 -23 15 -17L15 -2L19 4L10 8L-10 8L-19 4Z',o.fill,{hl:.3});
    for(const x of[-2.5,4.5,11])curve(`M${x} -18L${x} -10`,OUT,1.6);
    sp('M-15 6L15 6L19 16L19 26L-19 26L-19 16Z',o.cuff,{hl:.3});
    poly([[-19,16],[19,16],[19,19],[-19,19]],o.band||dk(o.cuff),{sh:false,lw:LW2-.2});
    sp('M-16 -1L-21 -6Q-24 -9 -21 -11Q-18 -11 -14 -8Z',o.fill,{lw:LW2+.5,sh:false});
  }
  const glove={
    '哥布林皮護腕'(){mitt({fill:'#8a5a32',cuff:K.green});stitch(-14,22,14,22,K.cream);rivet(-9,11,K.gold);rivet(9,11,K.gold)},
    '騎士鐵手套'(){mitt({fill:K.steel,cuff:K.steelL,band:K.gold});for(const x of[-9,0,9])L(x,8,x,15,K.steelD,2);rivet(-14,21);rivet(14,21);},
    '毒牙蛛絲手套'(){mitt({fill:'#4a3a68',cuff:'#33284a',band:'#9ae44a'});curve('M-10 -12L0 -4L10 -12','#d8c8ff',1.6);curve('M0 -20L0 6','#d8c8ff',1.4);poly([[-8,19],[-4,19],[-6,25]],'#9ae44a',{sh:false,lw:1.4});poly([[4,19],[8,19],[6,25]],'#9ae44a',{sh:false,lw:1.4})},
    '野豬皮手套'(){mitt({fill:'#8a5a32',cuff:K.leather});for(let i=0;i<5;i++){const x=-14+i*7;poly([[x,26],[x+3.5,31],[x+7,26]],K.leatherD,{sh:false,lw:1.6})}curve('M-12 12L12 12','#b88a58',1.6)},
    '霜狼護腕'(){mitt({fill:'#7f9bb8',cuff:K.ice,band:'#5aa6d6'});for(let i=0;i<5;i++){const x=-17+i*8;poly([[x,26],[x+4,32],[x+8,26]],K.ice,{sh:false,lw:1.6})}for(const x of[-2.5,4.5,11])poly([[x-2,-26],[x,-31],[x+2,-26]],K.iceB,{sh:false,lw:1.4})},
    '王牙護手'(){mitt({fill:K.green,cuff:K.leather,band:K.gold});for(const x of[-12,12])poly([[x-4,10],[x+4,10],[x,2]],K.cream,{sh:false,lw:1.6});poly([[-7,22],[7,22],[0,30]],K.cream,{sh:false,lw:1.6})},
    '鐵片護手'(){mitt({fill:K.leather,cuff:'#a7b0bd',band:K.steelD});R(-13,-16,26,9,2,'#a7b0bd',{sh:true,lw:LW2});for(const x of[-9,0,9])rivet(x,-11.5);rivet(-13,22);rivet(13,22)},
    '熔心護手'(){mitt({fill:'#4b3029',cuff:'#32201b',band:'#ff8a2a'});curve('M-8 -15L-2 -8L-9 0','#ff8a2a',2.2);curve('M7 -16L3 -8L9 0','#ff8a2a',2.2);E(0,17.5,4,4,'#ffd45a',{lw:1.6})},
    '海盜刺繡袖套'(){
      R(-20,-13,25,26,5,'#8c242e',{hl:.25});
      R(1,-15,15,30,4,'#1d2334',{hl:.2});
      R(3,-11,10,4,1.2,'#ffd45a',{sh:false,stroke:false});
      R(3,7,10,4,1.2,'#ffd45a',{sh:false,stroke:false});
      R(14,-10,6,20,2,'#f5efe4');
    },
    '女僕蕾絲袖套'(){
      mitt({fill:'#1e1c26',cuff:'#fff5fa'});
      for(let fx=-14;fx<=14;fx+=7)E(fx,7,4,3,'#fff5fa',{lw:LW2});
      poly([[0,16],[-7,12],[-6,20]],'#ff6fa5',{lw:LW2});poly([[0,16],[7,12],[6,20]],'#ff6fa5',{lw:LW2});
    },
    '岩拳護手'(){mitt({fill:'#6d7582',cuff:'#b8c2d0',band:K.gold});R(-12,-14,24,8,2,'#565d68',{sh:true,lw:LW2});rivet(-8,-10,K.gold);rivet(8,-10,K.gold);rivet(-12,22,K.gold);rivet(12,22,K.gold)},
    '雷鳴護手'(){mitt({fill:'#c4cdd8',cuff:'#e8c46a',band:'#72c8ff'});poly([[-4,-16],[4,-16],[0,-8],[5,-8],[-3,3],[0,-5],[-5,-5]],'#72c8ff',{sh:false,lw:1.6});dot(0,22,2.5,'#72c8ff')},
    '熔核巨掌'(){mitt({fill:'#4a2c28',cuff:'#ff7a2a',band:'#ffd050'});curve('M-9 -16L-2 -7L-9 1M7 -16L2 -7L8 1','#ff7a2a',2.2);E(0,22,4,4,'#ffd050',{lw:1.6})},
    '獵人護腕'(){mitt({fill:'#7d5330',cuff:'#c9a24a',band:K.leatherD});stitch(-12,22,12,22,K.cream);L(-8,-12,8,2,K.leatherD,2);rivet(0,11,K.gold)},
    '小丑彩條袖套'(){
      mitt({fill:'#8b36c9',cuff:'#ffd45a',band:'#ff5a8a'});
      R(-10,-8,20,5,1.5,'#ff5a8a',{sh:false,stroke:false});
      dot(0,22,3,'#72e8ff');
    },
    '皇家騎士鋼手'(){
      mitt({fill:'#c8d4e3',cuff:'#3b78d8',band:'#ffd45a'});
      dot(0,-8,3.2,'#5cc4ff');dot(0,22,2.8,'#ffd45a');
    },
    '魔術師白手套'(){
      mitt({fill:'#f7f5f0',cuff:'#1d1b26',band:'#c42b4b'});
      L(-4,-14,-4,-4,'#cfd4de',1.3);L(4,-14,4,-4,'#cfd4de',1.3);
      dot(0,21,2.8,'#ffd45a');
    },
    '醫師無菌手套'(){
      mitt({fill:'#6ee6d8',cuff:'#f4f8fb',band:'#36a89b'});
      R(-2,-12,4,8,1,'#e63946',{sh:false,stroke:false});
      R(-4,-10,8,4,1,'#e63946',{sh:false,stroke:false});
    },
    '修仙雲紋護腕'(){
      mitt({fill:'#3aa89d',cuff:'#e8f7f4',band:'#ffd45a'});
      curve('M-8 -10Q0 -16 8 -10','#ffd45a',2);
      dot(0,21,3,'#72f2eb');
    },
    '柴犬肉球手套'(){
      mitt({fill:'#e8933c',cuff:'#fff3df',band:'#d93838'});
      E(0,-7,5.5,4.5,'#ff9eb5',{sh:false,stroke:false});
      dot(-6,-14,2.2,'#ff9eb5');dot(0,-16,2.2,'#ff9eb5');dot(6,-14,2.2,'#ff9eb5');
    },
    '神射護弦手套'(){
      mitt({fill:'#2f6e3e',cuff:'#7a4a24',band:'#ffd45a'});
      R(-9,-14,18,6,2,'#5e381a');
      dot(0,21,2.6,'#8eff7a');
    },
    '手套'(){mitt({fill:K.creamD,cuff:K.leather});}
  };

  // ---- 長靴（成對，側視朝右；與溜冰鞋同構圖）-----------------------
  // o:{fill,shaft(高度),cuff,sole,toe}
  function boot(x,y,o,back){
    const c=ctx;c.save();c.translate(x,y);
    const f=back?dk(o.fill):o.fill,h=o.shaft||24;
    sp(`M-9 ${-h}L7 ${-h}L8 -5Q8 -1 12 2L22 6Q27 8 27 14L27 17L-9 17Z`,f,{hl:back?0:.3,sh:!back});
    if(o.cuff)sp(`M-9.5 ${-h-1}L7.5 ${-h-1}L7.5 ${-h+(o.cuffH||6)}L-9.5 ${-h+(o.cuffH||6)}Z`,back?dk(o.cuff):o.cuff,{sh:false,lw:LW2+.3});
    R(-10,14,38,5,1.8,back?dk(o.sole||K.leatherD):(o.sole||K.leatherD),{sh:false,lw:LW2+.2});
    if(o.toe)sp('M12 2L22 6Q27 8 27 14L27 15L10 15Q14 9 12 2Z',back?dk(o.toe):o.toe,{sh:false,lw:LW2});
    if(!back&&o.deco)o.deco();
    c.restore();
  }
  const pair=(o)=>{boot(-6,-2,o,true);boot(0,6,o,false)};
  const boots={
    '哥布林草鞋'(){ // 低筒草編鞋 + 草繩綁帶
      pair({fill:'#d9b56c',shaft:10,sole:'#a8803c',cuff:null,deco(){for(const y of[-5,0,5])curve(`M-8 ${y}L6 ${y+2}`,'#8a6a30',1.8);poly([[-9,-12],[-5,-17],[-1,-12]],'#ecd28a',{sh:false,lw:1.4});poly([[2,-12],[6,-18],[9,-12]],'#ecd28a',{sh:false,lw:1.4});}});
    },
    '野豬皮靴'(){pair({fill:'#8a5a32',shaft:22,cuff:K.leatherD,cuffH:7,deco(){for(let i=0;i<4;i++){const x=-8+i*4.4;poly([[x,-28],[x+2.2,-33],[x+4.4,-28]],K.leatherD,{sh:false,lw:1.4})}stitch(-6,-12,5,-12,K.creamD)}})},
    '巨兵鐵靴'(){pair({fill:K.steel,shaft:24,cuff:K.steelD,cuffH:7,sole:'#2b2f38',toe:K.steelL,deco(){rivet(-4,-18);rivet(3,-18);rivet(-4,-8);rivet(3,-8);}})},
    '霜狼皮靴'(){pair({fill:'#7f9bb8',shaft:22,cuff:K.ice,cuffH:8,sole:'#35506a',deco(){for(let i=0;i<4;i++){const x=-8+i*4.4;poly([[x,-27],[x+2.2,-32],[x+4.4,-27]],K.ice,{sh:false,lw:1.4})}poly([[25,13],[31,16],[25,17]],K.iceB,{sh:false,lw:1.4});}})},
    '王牙長靴'(){pair({fill:K.green,shaft:27,cuff:K.gold,cuffH:6,sole:K.leatherD,toe:K.leather,deco(){poly([[-6,-13],[-1,-13],[-3.5,-5]],K.cream,{sh:false,lw:1.5});poly([[2,-13],[7,-13],[4.5,-5]],K.cream,{sh:false,lw:1.5})}})},
    '鐵片長靴'(){pair({fill:'#a7b0bd',shaft:24,cuff:K.leather,cuffH:6,sole:K.leatherD,toe:K.steelD,deco(){L(-9,-12,7,-12,K.steelD,2);L(-9,-4,7,-4,K.steelD,2);rivet(-1,-18);}})},
    '霜痕護靴'(){pair({fill:'#5aa6d6',shaft:26,cuff:K.ice,cuffH:6,sole:'#2c5878',toe:K.iceB,deco(){poly([[-6,-16],[-3,-24],[0,-16]],K.ice,{sh:false,lw:1.5});poly([[1,-12],[4,-21],[7,-12]],K.ice,{sh:false,lw:1.5});}})},
    '海盜長筒皮靴'(){
      sp('M-14 -17L8 -17L9 6L21 9L21 20L-14 20Z','#3a251b',{hl:.22});
      R(-16,-21,26,9,3,'#5a3826');
      R(-7,-18,9,5,1.2,'#ffd45a');
      R(-14,15,35,5,1.5,'#1d120d',{sh:false});
    },
    '女僕漆皮鞋'(){
      R(-11,-24,20,24,4,'#fff5fa',{sh:false,lw:LW2+.3});
      for(let fx=-8;fx<=6;fx+=4.5)E(fx,-24,3.2,2.6,'#fff5fa',{lw:LW2});
      sp('M-12 -1L10 -1L14 10Q24 12 24 20L-14 20Z','#1a1822',{hl:.35});
      R(-12,1,22,4,1.5,'#ff6fa5',{sh:false,lw:LW2});
      dot(6,3,2,'#ffd45a');
    },
    '溜冰鞋'(){ // 冰白鞋身 + 冰藍冰刀（與玩家穿戴一致）
      const sk=(x,y,back)=>{const c=ctx;c.save();c.translate(x,y);
        sp('M-11 -20L7 -20L8 -3Q8 1 13 3L23 6Q27 8 27 13L27 15L-11 15Z',back?dk(K.ice):K.ice,{hl:back?0:.3,sh:!back});
        R(-8,15,4,5,1,back?dk(K.iceB):K.iceB,{sh:false,lw:LW2});
        R(15,15,4,5,1,back?dk(K.iceB):K.iceB,{sh:false,lw:LW2});
        R(-12,19,42,4.5,1.5,back?dk(K.iceB):K.iceB,{sh:false,lw:LW2+.2});
        c.restore()};
      sk(-6,-3,true);sk(0,5,false);
    },
    '石履戰靴'(){pair({fill:'#6d7582',shaft:24,cuff:'#b8c2d0',cuffH:6,sole:'#3c424d',toe:'#565d68',deco(){rivet(-4,-16,K.gold);rivet(3,-16,K.gold);dot(0,-5,2.2,K.gold);}})},
    '掠奪者長靴'(){pair({fill:'#2e5c3a',shaft:26,cuff:K.gold,cuffH:6,sole:'#1d3a24',toe:'#66b874',deco(){poly([[-6,-12],[0,-12],[-3,-3]],'#8eff7a',{sh:false,lw:1.4});poly([[1,-12],[7,-12],[4,-3]],'#8eff7a',{sh:false,lw:1.4});}})},
    '霜皇行靴'(){pair({fill:'#4f98c8',shaft:26,cuff:K.ice,cuffH:7,sole:'#2c5878',toe:'#a8ecff',deco(){for(let i=0;i<3;i++)poly([[-7+i*5,-27],[-4.5+i*5,-33],[-2+i*5,-27]],K.ice,{sh:false,lw:1.4});dot(0,-6,2.2,'#72e8ff');}})},
    '虛空行者靴'(){pair({fill:'#3b265c',shaft:26,cuff:'#c47aff',cuffH:6,sole:'#201338',toe:'#7a52b8',deco(){gem(0,-7,3.5,'#e59eff','diamond');curve('M-6 -16L6 -16','#e59eff',1.6);}})},
    '小丑翹頭舞鞋'(){
      sp('M-14 -14L8 -14L10 6Q24 4 24 -4Q26 12 18 19L-14 19Z','#8b36c9',{hl:.25});
      R(-16,-18,26,8,3,'#ffd45a');
      dot(23,-5,4.2,'#ff5a8a');
    },
    '皇家騎士鐵靴'(){pair({fill:'#c8d4e3',shaft:26,cuff:'#3b78d8',cuffH:6,sole:'#2a3444',toe:'#ffd45a'})},
    '魔術師紳士靴'(){pair({fill:'#1d1b26',shaft:22,cuff:'#c42b4b',cuffH:5,sole:'#0c0b10',toe:'#f7f5f0'})},
    '醫師潔白皮鞋'(){pair({fill:'#f4f8fb',shaft:18,cuff:'#36a89b',cuffH:5,sole:'#8aa0b2',toe:'#ffffff'})},
    '修仙踏雲履'(){pair({fill:'#e8f7f4',shaft:22,cuff:'#3aa89d',cuffH:6,sole:'#26736b',toe:'#ffd45a'})},
    '柴犬毛絨腳套'(){
      pair({fill:'#e8933c',shaft:22,cuff:'#fff3df',cuffH:7,sole:'#b8651e',toe:'#fff3df'});
      dot(-6,15,2,'#ff9eb5');dot(6,15,2,'#ff9eb5');
    },
    '神射疾風長靴'(){pair({fill:'#2f6e3e',shaft:26,cuff:'#7a4a24',cuffH:6,sole:'#3a2210',toe:'#ffd45a'})},
    '長靴'(){pair({fill:K.leather,shaft:24,cuff:K.leatherD,cuffH:6})}
  };

  // ---- 耳環 -----------------------------------------------------------
  const ear={
    '冰晶耳環'(){for(const s of[-1,1]){const x=s*14;curve(`M${x-4} -20a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`,K.steelL,3);curve(`M${x-5.5} -20a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0`,OUT,1);
        L(x,-14,x,-10,K.steelL,2.4);sp(`M${x} -10L${x+7} 1L${x+4} 17L${x} 23L${x-4} 17L${x-7} 1Z`,K.iceB,{hl:.3,lw:LW2+.4});L(x,-8,x,21,K.ice,1.4)}},
    '獠牙耳環'(){for(const s of[-1,1]){const x=s*14;curve(`M${x-7} -17a7 7 0 1 0 14 0a7 7 0 1 0 -14 0`,OUT,5.2);curve(`M${x-7} -17a7 7 0 1 0 14 0a7 7 0 1 0 -14 0`,K.gold,3.2);
        sp(`M${x-5} -6Q${x-5} 14 ${x+1} 25Q${x+5} 14 ${x+5} -6Z`,K.cream,{hl:.3,lw:LW2+.3});L(x-5,-4,x+5,-4,K.leather,3)}},
    '耳環'(){for(const s of[-1,1]){const x=s*14;curve(`M${x-8} -12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0`,OUT,5.8);curve(`M${x-8} -12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0`,K.gold,3.6);gem(x,12,4.8,K.red,'drop')}}
  };

  // ---- 項鍊 -----------------------------------------------------------
  const chain=(col,w)=>{curve('M-24 -22Q-22 12 0 14Q22 12 24 -22',OUT,(w||3)+2.4);curve('M-24 -22Q-22 12 0 14Q22 12 24 -22',col,w||3)};
  const neck={
    '雪人圍巾'(){ // 繞頸圍巾 + 垂尾，紅底白條
      const w='M-26 -20Q0 -2 26 -20L24 -5Q0 13 -24 -5Z',t='M8 5L24 -2L29 25L14 27Z';
      for(const d of[w,t]){sp(d,K.red,{stroke:false,hl:d===w?.3:false});ctx.save();ctx.clip(p2d(d));
        if(d===w)for(const x of[-18,-8,2,12,21])poly([[x,-22],[x+4,-22],[x+4,14],[x,14]],K.ice,{sh:false,stroke:false});
        else poly([[13,13],[30,10],[31,17],[13.5,20]],K.ice,{sh:false,stroke:false});ctx.restore()}
      outline(w);outline(t);
    },
    '野豬獠牙項鍊'(){chain(K.leather,3);for(const [x,y,r,l] of[[-14,2,-.45,13],[0,10,0,16],[14,2,.45,13]]){ctx.save();ctx.translate(x,y+4);ctx.rotate(r);sp(`M-4 -6Q-5 ${l*.8} 1 ${l+4}Q5 ${l*.6} 4 -6Z`,K.cream,{hl:.3,lw:LW2+.3});ctx.restore()}for(const x of[-22,22])dot(x,-14,2,K.leatherD)},
    '毒牙蛛毒囊吊墜'(){chain('#4a3a68',3);sp('M-7 8Q-9 20 0 26Q9 20 7 8Q0 3 -7 8Z','#9ae44a',{hl:.3,lw:LW2+.4});E(-2.5,16,1.8,2.6,'#e6ffb8',{stroke:false});poly([[-9,10],[-5,10],[-7,3]],K.cream,{sh:false,lw:1.4});poly([[5,10],[9,10],[7,3]],K.cream,{sh:false,lw:1.4})},
    '幽影墜飾'(){chain('#5a4a78',3);sp('M-9 12Q-9 4 0 2Q9 4 9 12L9 22L5 26L0 22L-5 26L-9 22Z','#7a55c4',{hl:.3,lw:LW2+.4});dot(-3.5,12,1.9,'#e6d8ff');dot(3.5,12,1.9,'#e6d8ff')},
    '冥界鎖鏈'(){ // 粗鐵鍊 + 骷髏吊飾
      for(let i=0;i<13;i++){const t=i/12,x=-24+48*t,y=-22+Math.sin(t*Math.PI)*34,sl=Math.cos(t*Math.PI)*.9;E(x,y,5,3.3,i%2?K.steelD:K.steel,{rot:i%2?sl+1.57:sl,lw:LW2-.3})}
      sp('M-8 14Q-8 7 0 6Q8 7 8 14L6 22L-6 22Z',K.cream,{hl:.3,lw:LW2+.3});dot(-3,14,2,'#241a38');dot(3,14,2,'#241a38');L(-3,19,3,19,OUT,1.4)},
    '惡魔尖角項鍊'(){chain('#2b2030',3);sp('M-7 6L7 6Q8 18 0 29Q-6 20 -7 6Z',K.red,{hl:.3,lw:LW2+.4});sp('M-5 6L-1 6Q-2 14 -4 19Z','#ff8a74',{sh:false,stroke:false});R(-8,3,16,5,2,K.gold,{sh:false,lw:LW2})},
    '哥布林王的項鍊'(){chain(K.gold,3.4);for(const x of[-18,-9,9,18])dot(x,-4+Math.abs(x)*.12,1.8,K.gold);sp('M-10 6L10 6L13 15L0 28L-13 15Z',K.gold,{hl:.3,lw:LW2+.4});gem(0,14,5.8,'#7be24a','diamond')},
    '冰晶項鍊'(){chain(K.steelL,3);sp('M0 2L9 12L5 26L0 30L-5 26L-9 12Z',K.iceB,{hl:.3,lw:LW2+.4});L(0,2,0,29,K.ice,1.4)},
    '海盜金幣紅領巾'(){
      sp('M-22 -6Q-7 -15 14 -9L22 5L5 16L-20 7Z','#b82e38',{hl:.25});
      dot(0,-1,8.5,'#ffd45a');
      ctx.fillStyle='#fff6c8';ctx.fillRect(-3.2,-4.2,3.4,3.4);
    },
    '女僕領口蝴蝶結'(){ // 領口黑蝴蝶結 + 金色中心結（與玩家穿戴一致）
      poly([[-3,0],[-17,22],[-5,20]],'#403638',{sh:true,lw:LW2});
      poly([[3,0],[17,22],[5,20]],'#403638',{sh:true,lw:LW2});
      sp('M0 -6Q-14 -19 -24 -12Q-26 2 -14 6Q-5 8 0 -1Z','#403638',{hl:.25});
      sp('M0 -6Q14 -19 24 -12Q26 2 14 6Q5 8 0 -1Z','#403638',{hl:.25});
      E(0,-3,5.2,5.2,K.gold,{sh:false,lw:LW2});
    },
    '小丑荷葉領結'(){
      for(let a=0;a<Math.PI;a+=.45){E(Math.cos(a)*16,-4+Math.sin(a)*8,6,5,'#fff7ea',{lw:LW2})}
      poly([[0,2],[-15,-6],[-15,10]],'#ff5a8a',{lw:LW2});
      poly([[0,2],[15,-6],[15,10]],'#ffd45a',{lw:LW2});
      dot(0,2,4.5,'#72e8ff');
    },
    '皇家騎士勳章'(){
      chain('#ffd45a',3);
      poly([[0,0],[11,10],[7,26],[0,31],[-7,26],[-11,10]],'#ffd45a',{lw:LW2});
      dot(0,15,5.5,'#3b78d8');
    },
    '魔術師紅領結'(){
      poly([[0,0],[-20,-10],[-20,10]],'#c42b4b',{lw:LW2});
      poly([[0,0],[20,-10],[20,10]],'#c42b4b',{lw:LW2});
      dot(0,0,4.5,'#ffd45a');
    },
    '醫師聽診器'(){
      curve('M-15 -14Q-16 8 0 10Q16 8 15 -14','#2a3444',3.5);
      L(0,10,0,22,'#2a3444',3);
      dot(0,23,6.5,'#c8d6e5');dot(0,23,3.2,'#72c8ff');
    },
    '修仙陰陽玉佩'(){
      chain('#ffd45a',3);
      dot(0,15,11,'#e8f7f4');
      sp('M0 4A11 11 0 0 1 0 26A5.5 5.5 0 0 1 0 15A5.5 5.5 0 0 0 0 4Z','#222834',{sh:false,stroke:false});
      dot(0,9.5,2.2,'#e8f7f4');dot(0,20.5,2.2,'#222834');
    },
    '柴犬紅鈴項圈'(){
      R(-20,-10,40,10,4,'#d93838');
      poly([[-10,0],[0,14],[10,0]],'#368c4a',{lw:LW2});
      dot(0,10,6.5,'#ffd45a');
      L(-2,12,2,12,'#5a3a18',1.6);
    },
    '神射風羽護符'(){
      chain('#7a4a24',3);
      poly([[0,-2],[10,12],[0,28],[-10,12]],'#36a85a',{lw:LW2});
      poly([[4,4],[16,-6],[10,10]],'#ffd45a',{lw:LW2});
    },
    '項鍊'(){chain(K.leather,3);gem(0,16,7,K.red,'drop')}
  };

  // ---- 戒指 -----------------------------------------------------------
  function band(col,o){o=o||{};const c=ctx;
    c.beginPath();c.ellipse(0,7,17,13.5,0,0,TAU);c.lineWidth=(o.w||11);c.strokeStyle=OUT;c.stroke();
    c.beginPath();c.ellipse(0,7,17,13.5,0,0,TAU);c.lineWidth=(o.w||11)-4;c.strokeStyle=col;c.stroke();
    c.beginPath();c.ellipse(0,7,17,13.5,0,Math.PI*.55,Math.PI*1.05);c.lineWidth=(o.w||11)-4;c.strokeStyle=dk(col);c.stroke();
    c.beginPath();c.ellipse(-.6,5.4,14.4,10.8,0,Math.PI*1.12,Math.PI*1.62);c.lineWidth=2.1;c.strokeStyle=o.hl||lt(col);c.lineCap='round';c.stroke();
  }
  const ring={
    '雪煤戒指'(){band('#aab6c4');sp('M-10 -4L-7 -17L0 -22L8 -17L10 -4Z','#2d2a33',{hl:.3,lw:LW2+.5});sp('M-8 -12Q-4 -20 0 -20Q6 -20 8 -12Q3 -15 0 -13Q-4 -15 -8 -12Z',K.ice,{sh:false,lw:1.5});},
    '寒冰戒指'(){band('#9ad8f2');poly([[-9,-3],[-6,-15],[0,-25],[6,-15],[9,-3]],K.iceB,{hl:.3,lw:LW2+.5});L(0,-23,0,-4,K.ice,1.5)},
    '騎士印章戒指'(){band(K.gold,{w:12});sp('M-12 -5L-10 -17Q0 -22 10 -17L12 -5Q0 -1 -12 -5Z',K.gold,{hl:.3,lw:LW2+.5});sp('M-7 -15Q0 -17 7 -15L7 -9Q0 -5 -7 -9Z','#3f6fb8',{sh:false,lw:1.5});L(0,-14,0,-7,K.gold,2)},
    '寒霜符文戒'(){band(K.steelL);sp('M-8 -4L-8 -16L0 -22L8 -16L8 -4Z','#2f6fb0',{hl:.3,lw:LW2+.5});curve('M0 -18L0 -6M-4 -13L4 -9M4 -13L-4 -9','#bfeaff',1.8)},
    '幽影指環'(){band('#5a4a78');sp('M-13 -8Q0 -22 13 -8Q0 0 -13 -8Z','#2a1f45',{hl:.3,lw:LW2+.5});E(0,-8,3.8,4.8,'#c9a3ff',{lw:1.4,stroke:true})},
    '煉獄火種戒指'(){band('#a83a2a');poly([[-9,-4],[-9,-12],[-4,-15],[-5,-24],[2,-17],[4,-26],[9,-14],[9,-4]],'#ff7a2a',{hl:.3,lw:LW2+.3});poly([[-4,-5],[-4,-11],[0,-16],[4,-11],[4,-5]],K.gold,{sh:false,stroke:false})},
    '礦脈指環'(){band('#6d7582');sp('M-10 -4L-8 -16L0 -22L8 -16L10 -4Z','#565d68',{hl:.3,lw:LW2+.4});gem(0,-12,6.5,K.gold,'diamond');dot(-2,-14,1.6,'#fff6c8');},
    '戒指'(){band(K.gold);gem(0,-13,8,K.red,'diamond')}
  };

  // ---- 紀念品（展櫃・背包・地面掉落共用）-------------------------------
  // key = ITEM_COLLECTIBLE_ICONS 的圖示名；風格同皇冠與溜冰鞋：OUT 粗描邊、純色塊、單階平塗陰影、clip 內小高光
  // 帶陰影的橢圓：用貝茲路徑交給 sp()，避免 O(...,{sh:true}) 在 restore 後重描陰影路徑
  const O=(x,y,rx,ry,fill,o)=>{const k=.5523;sp(`M${x-rx} ${y}C${x-rx} ${y-ry*k} ${x-rx*k} ${y-ry} ${x} ${y-ry}C${x+rx*k} ${y-ry} ${x+rx} ${y-ry*k} ${x+rx} ${y}C${x+rx} ${y+ry*k} ${x+rx*k} ${y+ry} ${x} ${y+ry}C${x-rx*k} ${y+ry} ${x-rx} ${y+ry*k} ${x-rx} ${y}Z`,fill,o)};
  const rotP=a=>{const c=Math.cos(a),s=Math.sin(a);return (x,y)=>[+(x*c-y*s).toFixed(2),+(x*s+y*c).toFixed(2)]};
  const blob=(cs,fill)=>{ // 圓團聯集：先整體外描邊，再填色，最後裁切畫單階陰影
    const path=()=>{ctx.beginPath();for(const [x,y,r] of cs){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU)}};
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y,r] of cs){x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r)}
    path();ctx.lineWidth=6.2;ctx.strokeStyle=OUT;ctx.stroke();
    path();ctx.fillStyle=fill;ctx.fill();
    ctx.save();path();ctx.clip();ctx.fillStyle=dk(fill);
    ctx.fillRect(x0+(x1-x0)*.64,y0,(x1-x0)*.4,y1-y0+1);ctx.fillRect(x0,y0+(y1-y0)*.8,x1-x0,(y1-y0)*.2+1);
    ctx.restore();
  };
  const collect={
    snow_claw(){ // 雪狼利爪：一支粗彎爪（尖端朝下）+ 根部皮繩
      sp('M0 -27Q-32 -8 -8 27Q-6 0 15 -27Z',K.ice,{hl:false});
      curve('M-8 -16Q-17 -2 -9 14',K.iceB,2.2);
      R(-4,-29,22,9,2.5,K.leather,{sh:true,lw:LW2+.3});
      stitch(0,-24.5,14,-24.5,K.creamD);
    },
    boar_hoof(){ // 野豬迅蹄：深褐偶蹄 + 金色風紋
      sp('M-16 -14Q-22 6 -12 22L-2 22L-1 2L-4 -14Z','#5c3c2e',{hl:.25});
      sp('M16 -14Q22 6 12 22L2 22L1 2L4 -14Z','#4c3024',{hl:.2});
      R(-14,-22,28,11,4,K.leather,{sh:true,lw:LW2+.2});
      curve('M-22 -2Q-26 6 -21 13','#ffd24a',2.1);
      curve('M22 -2Q26 6 21 13','#ffd24a',2.1);
      dot(-6,-16.5,1.5,K.cream);dot(6,-16.5,1.5,K.cream);
    },
    imp_wing(){ // 煉獄疾翼：赤紅蝠翼 + 熔金骨脈
      sp('M-22 -18Q-6 -24 22 -14Q12 -2 19 11Q5 8 1 23Q-8 10 -19 16Q-15 0 -22 -18Z','#8f2018',{hl:.25});
      curve('M-20 -16L18 -13M-16 -7L15 8M-15 3L0 19','#ff8a2a',2.1);
      dot(-20,-16,2.2,K.gold);
    },
    wraith_feather(){ // 幽影迅羽：紫青靈羽 + 幽光羽軸
      sp('M-18 22Q-18 -8 18 -24Q16 6 -18 22Z','#5e489e',{hl:.3});
      sp('M-12 16Q-10 -4 14 -18Q9 4 -12 16Z','#8c7ae6',{sh:false,lw:0});
      curve('M-20 24Q-2 2 18 -24','#9fe8ff',2.0);
      dot(9,-15,1.7,'#e8f8ff');dot(-9,8,1.5,'#c9a3ff');
    },
    golem_crystal(){ // 石像之晶：花崗岩座 + 翠青礦晶柱
      poly([[0,-27],[12,-11],[9,12],[-9,12],[-12,-11]],'#38d9a9',{hl:.35});
      poly([[0,-27],[12,-11],[0,2]],'#96f2d7',{sh:false,lw:LW2});
      poly([[-20,6],[-11,-1],[11,-1],[20,6],[16,23],[-16,23]],'#6d727d',{hl:.2});
      curve('M-9 11L-2 16L7 12','#3f444d',1.9);
      dot(-4,-15,1.7,'#fff');
    },
    pork_rind(){ // 風味豬皮：鼓起的金黃脆皮 + 毛孔 + 氣泡
      const c='#d29a5a';
      blob([[-13,3,11],[-2,-8,12],[11,-4,12],[14,9,10],[2,13,12],[-9,12,9]],c);
      for(const [x,y] of [[-10,-2],[0,2],[8,-8],[4,10],[-12,10]])dot(x,y,1.5,'#9a6538');
      for(const [x,y] of [[-6,-12],[10,2],[-1,9]])dot(x,y,2.2,lt(c));
    },
    square_pebble(){ // 稀有的方形鵝卵石：圓角方石 + 裂紋 + 金色閃光
      R(-21,-21,42,42,10,'#a9a89f',{hl:.3});
      curve('M-9 -12L-2 -3L-8 6L-1 14','#6d6c66',2);
      dot(10,8,1.9,'#7f7e77');dot(-13,13,1.6,'#7f7e77');
      poly([[13,-15],[17,-10],[13,-5],[9,-10]],K.gold,{sh:false,lw:1.5});
    },
    iron_block(){ // 鐵塊：立體鐵錠（頂面亮、正面中灰、側面深）
      poly([[-24,-8],[-12,-21],[24,-21],[12,-8]],K.steelL,{sh:false});
      poly([[12,-8],[24,-21],[24,10],[12,22]],K.steelD,{sh:false});
      R(-24,-8,36,30,2,K.steel,{hl:.3});
      rivet(-17,-1);rivet(5,15);
      L(-12,6,-2,6,K.steelL,2);
    },
    amulet(){ // 哥布林王的護身符：金色六角墜 + 綠寶石 + 皮繩
      curve('M-9 -6Q-13 -27 0 -27Q13 -27 9 -6',OUT,5.4);
      curve('M-9 -6Q-13 -27 0 -27Q13 -27 9 -6',K.leather,2.6);
      poly([[0,-13],[16,-4],[12,17],[0,26],[-12,17],[-16,-4]],K.gold,{hl:.3});
      gem(0,5,6.5,'#7be24a','diamond');
      dot(-9,0,1.5,'#b9822d');dot(9,0,1.5,'#b9822d');
    },
    ancient_bone(){ // 遠古獸骨：斜放骨頭 + 裂紋
      const P=rotP(-.62);
      poly([P(-20,-5),P(20,-5),P(20,5),P(-20,5)],K.cream,{hl:.3});
      for(const [x,y] of [[-22,-6.5],[-22,6.5],[22,-6.5],[22,6.5]]){const [a,b]=P(x,y);O(a,b,7,7,K.cream,{sh:true,lw:LW2+.4})}
      const [c1,c2]=P(-3,-1),[c3,c4]=P(3,2),[c5,c6]=P(9,-2);
      curve(`M${c1} ${c2}L${c3} ${c4}L${c5} ${c6}`,K.creamD,1.9);
    },
    frost_heart(){ // 霜狼之心：冰藍水晶心 + 冰裂紋
      sp('M0 25Q-26 8 -24 -8Q-22 -22 -10 -22Q-2 -22 0 -14Q2 -22 10 -22Q22 -22 24 -8Q26 8 0 25Z',K.iceB,{hl:.3});
      curve('M-12 -13L-5 3L3 -5L9 8',K.ice,2.2);
      dot(14,-12,1.8,'#fff');
    },
    ember_core(){ // 熔火核心：焦黑熔岩球 + 橘色裂紋 + 金色核心
      O(0,1,23,23,'#5a3a30',{sh:true});
      curve('M-19 -11L-10 -4L-5 2','#ff8a2a',2.6);
      curve('M18 -7L9 -2L5 3','#ff8a2a',2.6);
      curve('M-4 22L-1 14L2 8','#ff8a2a',2.6);
      E(0,3,6.5,6.5,K.gold,{sh:false,lw:LW2});
      dot(-11,-13,2,lt('#5a3a30'));
    },
    nether_eye(){ // 冥界之眼：蒼白杏仁眼 + 幽影紫虹膜
      sp('M-26 0Q0 -25 26 0Q0 25 -26 0Z','#dfe6f4',{hl:false});
      O(0,0,9.5,9.5,'#7a55c4',{sh:true,lw:LW2});
      E(0,0,4,6,'#241a38',{sh:false,stroke:false});
      ctx.fillStyle='#fff';ctx.fillRect(-6,-7,3.2,3.2);
    },
    goblin_coin(){ // 哥布林古幣：金幣 + 方孔 + 內圈
      const c='#e0a93f';
      O(0,0,24,24,c,{sh:true});
      ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.lineWidth=1.9;ctx.strokeStyle=dk(c);ctx.stroke();
      R(-6,-6,12,12,1.5,'#2b1d15',{sh:false,lw:1.6});
      curve('M-17 -9Q-14 -17 -6 -19',lt(c),2.2);
    },
    wolf_pelt(){ // 霜原狼皮：攤開的狼皮（四肢下垂）+ 狼頭
      poly([[-14,-6],[14,-6],[18,-2],[26,0],[26,10],[18,10],[16,18],[20,27],[8,27],[4,20],[-4,20],[-8,27],[-20,27],[-16,18],[-18,10],[-26,10],[-26,0],[-18,-2]],'#8b94a0',{hl:.3});
      E(0,10,5,8,'#c9ced6',{sh:false,stroke:false});
      poly([[-8,-16],[-9,-26],[-3,-21],[3,-21],[9,-26],[8,-16],[4,-4],[0,-2],[-4,-4]],'#c9ced6',{hl:.3,lw:LW2+.4});
      dot(-3.5,-13,1.6,OUT);dot(3.5,-13,1.6,OUT);dot(0,-5,2,OUT);
    },
    royal_feather(){ // 騎士團長羽飾：金色羽 + 羽軸 + 紅色纏帶
      sp('M-16 24Q-27 -4 2 -20Q12 -26 25 -27Q23 -11 15 3Q6 17 -16 24Z',K.gold,{hl:.3});
      L(-19,27,18,-20,'#b9822d',2.2);
      L(-8,13,0,9,'#b9822d',1.8);L(-1,3,8,-1,'#b9822d',1.8);L(7,-6,14,-10,'#b9822d',1.8);
      poly([[-17,19],[-11,24],[-14,28],[-20,23]],K.red,{sh:false,lw:LW2});
    },
    copper_compass(){ // 銅製探勘羅盤：銅殼 + 米白盤面 + 紅針
      R(-4,-28,8,9,2,K.gold,{sh:false,lw:LW2});
      O(0,4,22,22,'#c77d4c',{sh:true});
      E(0,4,15,15,K.cream,{sh:false,lw:LW2});
      poly([[0,-9],[4.5,4],[-4.5,4]],K.red,{sh:false,lw:1.5});
      poly([[0,17],[4.5,4],[-4.5,4]],K.steelD,{sh:false,lw:1.5});
      dot(0,4,1.8,K.gold);
    },
    iron_compass(){ // 鐵製航海羅盤：精鐵外殼 + 深藍海圖盤面 + 四向羅盤星針
      R(-4,-28,8,9,2,K.steel,{sh:false,lw:LW2});
      O(0,4,22,22,K.steelD,{sh:true});
      E(0,4,18,18,K.gold,{sh:false,lw:1.6});
      E(0,4,15,15,'#19354d',{sh:false,lw:LW2});
      poly([[0,-9],[3.2,4],[-3.2,4]],'#ff5e5e',{sh:false,lw:1.3});
      poly([[0,17],[3.2,4],[-3.2,4]],'#c8dce8',{sh:false,lw:1.3});
      poly([[13,4],[0,1],[0,7]],'#ffd24a',{sh:false,lw:1.2});
      poly([[-13,4],[0,1],[0,7]],'#ffd24a',{sh:false,lw:1.2});
      dot(0,4,2.2,K.gold);
    },
    guardian_scale(){ // 守護者鱗片：三片疊放的青綠鱗
      const c='#3e9c91';
      const sc=(x,y,r)=>{sp(`M${x-r} ${y-r*.7}Q${x-r} ${y+r*1.05} ${x} ${y+r*1.25}Q${x+r} ${y+r*1.05} ${x+r} ${y-r*.7}Z`,c,{hl:.3});
        curve(`M${x-r*.5} ${y-r*.05}Q${x} ${y+r*.5} ${x+r*.5} ${y-r*.05}`,lt(c),2)};
      sc(-12,6,12);sc(12,6,12);sc(0,-12,13);
    },
    grass_bundle(){ // 捆小草：草纖維束以麻繩綁緊
      for(let i=0;i<7;i++){const x=-17+i*5.5;curve(`M${x} 19Q${x-5} -2 ${x+2} -24`,i%2?'#4cc43a':'#8ee65b',3.4);curve(`M${x+1} 18Q${x-1} -2 ${x+7} -22`,'#c4ff91',1.1)}
      curve('M-18 7Q0 2 18 7M-18 12Q0 7 18 12','#c8a060',5);curve('M-17 7Q0 2 17 7M-17 12Q0 7 17 12','#f0d8a0',1.8);
    },
    stack_blocks(){ // 堆疊積木：兩塊在下、一塊在上的木積木 + 木紋 + 金色小點
      R(-22,3,20,20,3,'#d9a566',{hl:.3});
      R(2,3,20,20,3,'#b77a42',{hl:.3});
      R(-10,-18,20,20,3,'#e0b46c',{hl:.3});
      curve('M-17 10Q-12 8 -7 11M-17 17Q-12 15 -7 18','#8a5530',1.6);
      curve('M7 10Q12 8 17 11M7 17Q12 15 17 18','#7a4a24',1.6);
      curve('M-5 -9Q0 -11 5 -8M-5 -2Q0 -4 5 -1','#9a6a38',1.6);
      dot(6,-13,1.8,K.gold);
    },
    wood_carving(){ // 木工精雕：木雕小鳥 + 木紋 + 鑿痕 + 金色眼點
      sp('M-22 14Q-26 -6 -10 -14Q-6 -24 6 -22Q14 -20 12 -10Q24 -8 26 6Q20 12 8 14Q0 22 -10 20Q-18 20 -22 14Z','#c98f52',{hl:.3});
      sp('M-6 -2Q4 -10 14 -2Q10 10 -2 10Q-8 6 -6 -2Z','#e0b46c',{hl:false});
      poly([[12,-12],[24,-8],[12,-5]],'#e8c46a',{sh:false,lw:1.5});
      curve('M-18 6Q-12 3 -8 8M-16 13Q-10 11 -6 15','#8a5530',1.6);
      curve('M-2 0Q3 -3 8 0','#9a6a38',1.6);
      L(-22,-22,-12,-14,'#b8b0d8',2);L(-26,-17,-17,-10,'#b8b0d8',1.6);
      dot(4,-15,1.8,K.gold);
    },
    void_shard(){ // 虛空碎晶：暗紫晶柱 + 亮紫刻面
      poly([[-4,-27],[16,-12],[20,10],[4,27],[-16,14],[-20,-8]],'#3a2860',{hl:.3});
      poly([[-4,-27],[16,-12],[2,0]],'#7a55c4',{sh:false,lw:LW2});
      L(2,0,3,23,'#c9a3ff',1.8);
      dot(-8,-1,1.6,'#c9a3ff');
    },
    loot_orb(){const g=ctx.createRadialGradient(-4,-5,2,0,0,18);g.addColorStop(0,'#e8b8ff');g.addColorStop(.55,'#9342e8');g.addColorStop(1,'#381068');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle='#1d0b30';ctx.stroke();ctx.strokeStyle='#ffe27a';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(0,0,21,8,-.45,0,TAU);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.72)';ctx.beginPath();ctx.ellipse(-6,-6,4.5,2.5,-.5,0,TAU);ctx.fill();},
    split_statue(){ctx.fillStyle='#785232';ctx.strokeStyle='#24180e';ctx.lineWidth=2.2;ctx.beginPath();ctx.roundRect(-16,13,32,7,3);ctx.fill();ctx.stroke();for(const s of[-1,1]){ctx.fillStyle=s<0?'#6ee062':'#a6f28a';ctx.beginPath();ctx.moveTo(s*2,13);ctx.lineTo(s*14,13);ctx.lineTo(s*12,-6);ctx.lineTo(s*6,-18);ctx.lineTo(s*2,-14);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(s*7,-9,2.2,0,TAU);ctx.fill()}ctx.strokeStyle='#e8ffb8';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(0,14);ctx.stroke();},
    mini_stele(){ctx.save();rr(-14,14,28,7,3,'#6b7380','#1e222a');rr(-10,10,20,6,2,'#8a93a0','#1e222a');ctx.beginPath();ctx.moveTo(-7.5,11);ctx.lineTo(-5.5,-14);ctx.lineTo(0,-20);ctx.lineTo(5.5,-14);ctx.lineTo(7.5,11);ctx.closePath();ctx.fillStyle='#9aa3b0';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#1e222a';ctx.stroke();ctx.strokeStyle='#7eeeff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-3,4);ctx.lineTo(0,-2);ctx.lineTo(3,4);ctx.moveTo(-3,-6);ctx.lineTo(3,-6);ctx.moveTo(0,-6);ctx.lineTo(0,-12);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-28);ctx.lineTo(5,-22);ctx.lineTo(0,-16);ctx.lineTo(-5,-22);ctx.closePath();ctx.fillStyle='#9ff4ff';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#1e222a';ctx.stroke();ctx.restore();},
    golden_leaf(){ // 金葉：尖端銳利的斜向黃金葉片 + 細葉柄 + 對稱葉脈
      curve('M-21 22Q-16 17 -11 11','#8a5a10',2.4);
      sp('M-12 12Q-20 -10 22 -22Q10 20 -12 12Z',K.gold,{hl:.35});
      sp('M-9 9Q-13 -5 16 -17Q2 -7 -9 9Z','#ffe87a',{sh:false,lw:0});
      curve('M-12 12Q2 -2 18 -18','#fff4b8',1.8);
      curve('M-4 4Q-8 -3 -7 -9M2 -2Q-2 -9 1 -13M-4 4Q3 8 9 7M2 -2Q9 2 13 0','#b87a10',1.3);
      dot(11,-14,1.6,'#fff');
    },
    ancient_phoenix_totem(){ // 古老的鳳凰圖騰：雙翼黃金神像 + 烈焰羽冠 + 翠綠寶石眼
      poly([[0,-27],[-6,-16],[6,-16]],'#ff6a33',{sh:true,lw:LW2});
      poly([[-10,-10],[-30,-19],[-27,-3],[-12,3]],'#ffb020',{sh:true,lw:LW2});
      poly([[10,-10],[30,-19],[27,-3],[12,3]],'#ffb020',{sh:true,lw:LW2});
      sp('M-11 -16L11 -16L13 18L0 26L-13 18Z','#ffd45a',{hl:.3});
      R(-10,-3,20,7,2,'#d9462f',{sh:false,lw:LW2});
      dot(-5,-9,2.3,'#6dffb8');dot(5,-9,2.3,'#6dffb8');
      gem(0,10,4.2,'#ff4a3a','diamond');
    },
    default(){O(0,0,21,21,'#d6a640',{sh:true});gem(0,0,7,K.red,'diamond')}
  };

  // ---- 道具（箭矢、藥水、Tier Booster、後悔魔石、電話、石碑）-------------
  // key = POT_META 的 id；風格同紀念品與皇冠/溜冰鞋
  const ra=rotP(-Math.PI/4),RA=pts=>pts.map(p=>ra(p[0],p[1]));
  const arrowArt=(head,shaft,fl,headFn)=>{
    for(const sg of[-1,1])poly(RA([[-10,0],[-15,sg*10],[-32,sg*10],[-26,0]]),fl,{sh:false,lw:LW2});
    poly(RA([[-30,-2.5],[13,-2.5],[13,2.5],[-30,2.5]]),shaft,{sh:false,lw:LW2});
    if(headFn)headFn(head);else poly(RA([[11,-8],[33,0],[11,8]]),head,{sh:true,lw:LW2+.3});
  };
  const potionArt=col=>{
    sp('M-5 -21L5 -21L5 -10Q21 -3 19 12Q17 26 0 26Q-17 26 -19 12Q-21 -3 -5 -10Z',col,{hl:.3});
    R(-6.5,-29,13,9,2,K.leather,{sh:true,lw:LW2+.3});
    curve('M-12 9Q0 4 12 9',lt(col),2);
    ctx.fillStyle='#fff';ctx.fillRect(-12,0,3.2,3.2);
  };
  const item={
    arrow_normal(){arrowArt('#a9a89f','#cdb98b',K.cream)},
    arrow_iron(){arrowArt(K.steelL,'#cdb98b',K.steelD)},
    arrow_wood(){arrowArt('#a9794a','#cdb98b','#e8dcc0')},
    arrow_copper(){arrowArt('#d98c58','#cdb98b','#f3d2b0')},
    arrow_gold(){arrowArt('#ffd23a','#cdb98b','#fff0b0')},
    arrow_diamond(){arrowArt('#6ae8f0','#cdb98b','#dcffff')},
    arrow_frost(){arrowArt(K.iceB,'#cdb98b',K.ice)},
    arrow_split(){arrowArt('#e0c27a','#cdb98b','#e0c27a',c=>{poly(RA([[11,-11],[31,-6],[11,-1]]),c,{sh:true,lw:LW2+.2});poly(RA([[11,1],[31,6],[11,11]]),c,{sh:true,lw:LW2+.2})})},
    arrow_explosive(){arrowArt(K.red,'#cdb98b',K.red,c=>{poly(RA([[11,-8],[33,0],[11,8]]),c,{sh:true,lw:LW2+.3});poly(RA([[11,-8],[18,-5.4],[18,5.4],[11,8]]),'#ff8a2a',{sh:false,lw:LW2})})},
    hp(){potionArt(K.red)},
    mp(){potionArt('#3f6fb8')},
    tierboost(){ // Tier Booster：皮革圓章 + 雙層藍色上箭頭
      O(0,0,24,24,'#9a6238',{sh:true});
      ctx.beginPath();ctx.arc(0,0,17.5,0,TAU);ctx.lineWidth=1.9;ctx.strokeStyle=dk('#9a6238');ctx.stroke();
      curve('M-9 -3L0 -12L9 -3',OUT,5.2);curve('M-9 8L0 -1L9 8',OUT,5.2);
      curve('M-9 -3L0 -12L9 -3','#54c8ff',2.6);curve('M-9 8L0 -1L9 8','#54c8ff',2.6);
    },
    tierfragment(){ // Tier Booster 碎片：藍色碎晶 + 亮面 + 裂紋
      poly([[-16,17],[-9,-23],[18,-9],[22,14],[3,25]],'#75d9ff',{hl:.3});
      poly([[-9,-23],[18,-9],[2,1]],K.ice,{sh:false,lw:LW2});
      L(2,1,-4,19,'#2f6fb0',1.9);
    },
    regretstone(){ // 後悔魔石：暗紫寶石 + 紫色裂紋
      poly([[-19,-8],[-5,-24],[14,-18],[24,1],[11,22],[-10,17],[-24,-2]],'#2a1f45',{hl:.3});
      curve('M-17 -7L-3 -2L14 -17M-3 -2L-9 15M-3 -2L15 11','#a56ad8',2);
      dot(-11,-12,1.7,'#e6d8ff');
    },
    regretstone_plus(){ // 非常後悔魔石：亮紫寶石 + 金色裂光
      poly([[-19,-8],[-5,-24],[14,-18],[24,1],[11,22],[-10,17],[-24,-2]],'#7a55c4',{hl:.3});
      curve('M-17 -7L-3 -2L14 -17M-3 -2L-9 15M-3 -2L15 11','#2a1f45',2);
      curve('M-20 4L19 -9',K.gold,2.4);
      dot(-11,-12,1.7,'#fff');
    },
    phone(){ // 討伐電話：深藍機身 + 冰藍螢幕 + 紅色標靶
      R(-15,-26,30,52,6,'#37465f',{hl:.3});
      R(-10,-19,20,30,3,K.iceB,{sh:false,lw:LW2});
      curve('M-6 -7A6 6 0 1 0 6 -7A6 6 0 1 0 -6 -7Z',K.red,2);dot(0,-7,2,K.red);
      dot(0,18,3,K.gold);
    },
    stele(){ // 傳送石碑：灰石碑 + 底座 + 冰藍符文
      R(-20,19,40,9,2,K.steelD,{sh:false,lw:LW2+.3});
      sp('M-14 21L-14 -12Q-14 -27 0 -27Q14 -27 14 -12L14 21Z',K.steel,{hl:.3});
      poly([[0,-17],[7,-7],[0,3],[-7,-7]],K.iceB,{sh:false,lw:LW2});
      dot(0,-7,1.6,'#fff');
    }
  };

  const ART={helm,chest,glove,boots,ear,neck,ring,collect,item};
  const norm=s=>s==='ring1'||s==='ring2'?'ring':s;
  // 通用備援（未列名裝備）：依部位用「頭盔/胸甲…」基本款，並以名稱色票上色
  const DEF={helm:'頭盔',chest:'胸甲',glove:'手套',boots:'長靴',ear:'耳環',neck:'項鍊',ring:'戒指',collect:'default',item:'hp'};
  const ALIAS={'哥布林的麻布衣':'哥布林麻布衣','哥布林的草鞋':'哥布林草鞋','哥布林王之牙胸甲':'王牙胸甲','哥布林王之牙護手':'王牙護手','哥布林王之牙長靴':'王牙長靴'};
  const pick=(slot,name)=>{const s=norm(slot),t=ART[s];if(!t)return null;const an=ALIAS[name]||name,k=t[an]?an:DEF[s];return {key:s+'|'+k,fn:t[k]}};
  return {ART,norm,K,pick};
})();

/* 置中校準表：key = 部位|名稱 → [可見內容中心 dx, dy（64×64 設計座標）, 等比縮放]
   繪製時先 translate 到格子中心，再 scale(z/64)，最後 scale(s) → translate(-dx,-dy)，
   使「可見內容 bounding box 中心」對齊格子中心；位移不會被縮放比例放大。 */
const GEAR_FIT={"collect|snow_claw":[-0.38,-0.75,0.915],"collect|boar_hoof":[0,0,1.0],"collect|imp_wing":[0,0,1.0],"collect|wraith_feather":[0,0,1.0],"collect|golem_crystal":[0,0,1.0],"collect|pork_rind":[0,2.5,0.991],"collect|square_pebble":[0,0,1.187],"collect|iron_block":[0,0.5,1.049],"collect|amulet":[0,-1,0.939],"collect|ancient_bone":[0,0,0.9],"collect|frost_heart":[0,1.5,1.049],"collect|ember_core":[0,1,1.091],"collect|nether_eye":[0,0,0.973],"collect|goblin_coin":[0,0,1.049],"collect|wolf_pelt":[0,0.75,0.964],"collect|royal_feather":[2.88,0.13,0.935],"collect|copper_compass":[0,-0.63,0.952],"collect|guardian_scale":[0,0,1.049],"collect|void_shard":[0.13,0,0.939],"collect|ancient_phoenix_totem":[0,-1,0.95],"collect|golden_leaf":[0,0,1.02],"collect|stack_blocks":[0,3,1.05],"collect|wood_carving":[0,0,1.05],"item|arrow_normal":[-3.13,3.13,0.977],"item|arrow_iron":[-3.13,3.13,0.977],"item|arrow_frost":[-3.13,3.13,0.977],"item|arrow_split":[-1.75,1.75,0.931],"item|arrow_explosive":[-3.13,3.13,0.977],"item|hp":[0,-1.25,0.931],"item|mp":[0,-1.25,0.931],"item|tierboost":[0,0,1.049],"item|tierfragment":[3,1,1.049],"item|regretstone":[0,-1,1.049],"item|regretstone_plus":[0,-1,1.049],"item|phone":[0,0,0.973],"item|stele":[0,0.25,0.931],"helm|雪人圓帽":[0,-1.5,0.977],"helm|騎士鐵盔":[0,-4.19,0.971],"helm|盾騎士盔":[0,-5.19,1.007],"helm|熔岩頭盔":[0,-3,0.844],"helm|亡魂面具":[0,-0.5,0.96],"helm|亡者面具":[0,-2.75,0.995],"helm|鐵片頭盔":[0,-3,1.096],"helm|女僕髮箍":[0,-4,0.96],"helm|不死者頭盔":[0,-3,0.92],"helm|頭盔":[0,-3,1.143],"chest|哥布林麻布衣":[0,0,0.878],"chest|弓騎兵輕甲":[0,0,0.878],"chest|盾騎士板甲":[0,-0.31,0.956],"chest|裂地重甲":[0,-2.31,0.864],"chest|熔岩核心胸甲":[0,-1.31,0.893],"chest|王牙胸甲":[0,-0.31,0.844],"chest|守誓者胸甲":[0,-0.31,0.956],"chest|女僕圍裙裝":[0,0,0.88],"chest|胸甲":[0,0,0.878],"glove|哥布林皮護腕":[-2.94,-0.5,0.96],"glove|騎士鐵手套":[-2.94,-0.5,0.96],"glove|毒牙蛛絲手套":[-2.94,-0.5,0.96],"glove|野豬皮手套":[-2.31,1.63,0.893],"glove|霜狼護腕":[-1.31,0.13,0.847],"glove|王牙護手":[-2.94,1.13,0.908],"glove|鐵片護手":[-2.94,-0.5,0.96],"glove|熔心護手":[-2.94,-0.5,0.96],"glove|女僕蕾絲袖套":[-2.94,-0.5,0.96],"glove|手套":[-2.94,-0.5,0.96],"boots|哥布林草鞋":[6,6.25,1.168],"boots|野豬皮靴":[6,-0.81,1.002],"boots|巨兵鐵靴":[6,-1,0.995],"boots|霜狼皮靴":[7.31,-0.31,1.021],"boots|王牙長靴":[6,-2.5,0.943],"boots|鐵片長靴":[6,-1,0.995],"boots|霜痕護靴":[6,-2,0.96],"boots|女僕漆皮鞋":[4,-1,0.95],"boots|長靴":[6,-1,0.995],"ear|冰晶耳環":[0,-0.88,1.075],"ear|獠牙耳環":[0,-0.25,1.024],"ear|耳環":[0,-2.19,1.08],"neck|雪人圍巾":[1.5,3.5,0.927],"neck|野豬獠牙項鍊":[0,3.63,0.952],"neck|毒牙蛛毒囊吊墜":[0,1.25,1.009],"neck|幽影墜飾":[0,1.25,1.009],"neck|冥界鎖鏈":[0,-2.06,0.935],"neck|惡魔尖角項鍊":[0,2.75,0.982],"neck|哥布林王的項鍊":[0,2.13,0.995],"neck|冰晶項鍊":[0,3.25,0.964],"neck|女僕領口蝴蝶結":[0,-1,0.96],"neck|項鍊":[0,0.19,1.009],"ring|雪煤戒指":[0,1.38,1.096],"ring|寒冰戒指":[0,-0.13,1.033],"ring|騎士印章戒指":[0,2.88,1.143],"ring|寒霜符文戒":[0,1.38,1.096],"ring|幽影指環":[0,4.88,1.18],"ring|煉獄火種戒指":[0,-0.56,1.016],"ring|戒指":[0,1.94,1.122],"helm|哥布林王的王冠":[0,0,1.0],"helm|裁決者之冕":[0,-2,0.98],"helm|炎魔之角":[0,-5,0.86],"helm|岩殼頭盔":[0,-3,0.98],"chest|花崗重甲":[0,-0.31,0.94],"chest|暴君毒鱗甲":[0,-0.5,0.9],"chest|極地霜皇甲":[0,-1.5,0.9],"glove|岩拳護手":[-2.94,-0.5,0.96],"glove|雷鳴護手":[-2.94,-0.5,0.96],"glove|熔核巨掌":[-2.94,-0.5,0.96],"glove|獵人護腕":[-2.94,-0.5,0.96],"boots|溜冰鞋":[5,0,0.95],"boots|石履戰靴":[6,-1,0.98],"boots|掠奪者長靴":[6,-2,0.95],"boots|霜皇行靴":[6,-2.5,0.94],"boots|虛空行者靴":[6,-2,0.95],"ring|礦脈指環":[0,0,1.05]};

  M.GEAR_ART = GEAR_ART;
  M.GEAR_FIT = GEAR_FIT;
})();
