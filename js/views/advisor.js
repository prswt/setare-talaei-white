/* Advisor page: the chat, and a lens that shows the same 10 cm of rug at each knot density. */
(function (App) {
  'use strict';
  const { $, fa, SHANEH, DPR } = App;
  const LEVELS = [700, 1000, 1200, 1500];
  App.view('/advisor', {
    name: 'advisor', title: 'مشاور',
    render: () => `<section class="adv"><div class="adv__chat"><h1 class="t-l">مشاور</h1><div class="chat" id="chat-inline"></div></div><div class="ph">${App.photo('farsh', 'فرش کرم در پذیرایی روشن', true)}</div></section>
      <section class="den"><div class="den__cv"><canvas id="den" aria-hidden="true"></canvas></div><div class="den__tx"><h2 class="t-xl">شانه</h2><p>ده سانتی‌متر از یک فرش، در چهار تراکم.</p>
        <dl><div><dt>شانه</dt><dd id="den-s"></dd></div><div><dt>تراکم</dt><dd id="den-t"></dd></div><div><dt>گره در ۱۰ سانت</dt><dd id="den-k"></dd></div></dl>
        <div class="den__r"><input type="range" min="0" max="3" step="1" value="2" id="den-r" aria-label="شانه"><div aria-hidden="true">${LEVELS.map((n) => `<span>${fa(n)}</span>`).join('')}</div></div><a class="btn" id="den-a"></a></div></section>`,
    mount() {
      App.mountInline($('#chat-inline'));
      const c = $('#den'), maps = {}, p = App.byId.st100; let level = 2;
      const map = (sh) => maps[sh] || (maps[sh] = new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok({ id: 'density-' + sh, w: i.naturalWidth, h: i.naturalHeight, src: i }); i.onerror = () => no(new Error('density map')); i.src = `img/maps/density-${sh}.png`; }));
      function draw() {
        const sh = LEVELS[level], n = Math.round(sh / 35), w = Math.min(1500, Math.round(c.clientWidth * DPR)), h = Math.round(w * c.clientHeight / c.clientWidth); if (!w || !h) return;
        $('#den-s').textContent = fa(sh); $('#den-t').textContent = fa(SHANEH[sh]); $('#den-k').textContent = fa(n); $('#den-r').setAttribute('aria-valuetext', fa(sh) + ' شانه');
        const a = $('#den-a'); a.textContent = `فرش‌های ${fa(sh)} شانه`; a.href = App.link('/shop/farsh', { shaneh: sh });
        map(sh).then((m) => { if (LEVELS[level] !== sh || !c.isConnected) return; c.width = w; c.height = h; const rw = n / m.w, rh = rw * (h / w) * m.w / m.h; window.Weaver.draw(c, m, { yarns: window.ST_YARN.laki, vintage: 0, flat: false, seed: p.seed, rect: [0.5 - rw / 2, 0.355 - rh / 2, 0.5 + rw / 2, 0.355 + rh / 2], fringe: 0, hem: false }); }).catch((e) => console.warn('[density]', e.message));
      }
      $('#den-r').addEventListener('input', (e) => { level = +e.target.value; draw(); });
      const ro = new ResizeObserver(draw); ro.observe(c.parentElement); draw();
      return () => ro.disconnect();
    },
  });
})(window.App);
