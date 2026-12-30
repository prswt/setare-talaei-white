/* Rug pictures. Card pictures are ready-made (img/rugs); close-ups are woven live from the knot maps by Weaver.
   Keeps the small `Loom` interface the store code expects: PALETTES and rugURL(). */
(function (global) {
  'use strict';
  const Y = global.ST_YARN;
  const NAMES = { laki: 'لاکی', sormei: 'سرمه‌ای', kerem: 'کرم', fili: 'فیلی', yashmi: 'یشمی', gerdooi: 'گردویی', abi: 'آبی', toosi: 'طوسی' };
  const PALETTES = {};
  Object.keys(NAMES).forEach((k) => { PALETTES[k] = { name: NAMES[k], field: Y[k][0] }; });
  const url = (id, pal) => `img/rugs/${id}-${pal}.webp`;
  global.Loom = { PALETTES, rugURL: (o) => url(o.id, o.palette) };

  const maps = new Map();
  function map(id) {
    if (!maps.has(id)) {
      maps.set(id, new Promise((ok, no) => {
        const im = new Image(); im.crossOrigin = 'anonymous';   // it goes into WebGL, also when a mirror serves the files from another origin
        im.onload = () => ok({ id, w: im.naturalWidth, h: im.naturalHeight, src: im });
        im.onerror = () => { maps.delete(id); no(new Error('knot map ' + id + ' did not load')); };
        im.src = `img/maps/${id}.png`;
      }));
    }
    return maps.get(id);
  }
  const FRINGE = { farsh: 0.018, kenare: 0.0072, gelim: 0.03 };
  // draw a rug, or part of one, into a canvas at knot detail; rect = [x0, y0, x1, y1] of the rug, 0..1
  function weave(canvas, p, pal, rect, o) {
    return map(p.id).then((m) => global.Weaver.draw(canvas, m, Object.assign({
      yarns: Y[pal], vintage: p.vintage, flat: p.design === 'kilim', seed: p.seed,
      rect: rect || [0, 0, 1, 1], fringe: rect ? 0 : (FRINGE[p.cat] || 0), hem: true,
    }, o || {})));
  }
  global.RugImages = { url, map, weave };
})(window);
