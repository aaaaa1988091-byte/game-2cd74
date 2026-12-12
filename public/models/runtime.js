/* 弓手求生 — 模型與材質載入橋接器 (GitHub Pages 部署用) */
window.ARCHER_MODELS = (() => {
  const M = {
    _ctx: null,
    _T: 0,
    _P: null,
    _env: {},
    _ctxListeners: [],
    _frameListeners: [],
    _envListeners: [],
    onCtx(fn) {
      M._ctxListeners.push(fn);
      if (M._ctx) fn(M._ctx);
    },
    onFrame(fn) {
      M._frameListeners.push(fn);
      fn(M._T, M._P);
    },
    onEnv(fn) {
      M._envListeners.push(fn);
      if (Object.keys(M._env).length) fn(M._env);
    },
    setCtx(c) {
      if (!c || M._ctx === c) return;
      M._ctx = c;
      for (let i = 0; i < M._ctxListeners.length; i++) M._ctxListeners[i](c);
    },
    syncFrame(t, p) {
      M._T = t;
      M._P = p;
      for (let i = 0; i < M._frameListeners.length; i++) M._frameListeners[i](t, p);
    },
    bindEnv(env) {
      Object.assign(M._env, env);
      for (let i = 0; i < M._envListeners.length; i++) M._envListeners[i](M._env);
    },
    verify() {
      const required = [
        'GEAR_ART', 'GEAR_FIT',
        'heroArmorStyle', 'drawHeroChest', 'drawHeroBoots', 'drawHeroGlove', 'drawHeroNeck', 'drawHeroMask', 'drawHeroHelm',
        'bowLook', 'drawBow',
        'drawItemArt', 'gicon', 'ITEM_ART',
        'matIcon'
      ];
      return required.filter(k => !M[k]);
    }
  };
  return M;
})();
