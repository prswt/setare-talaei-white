/* Search panel with live suggestions. Suggestions and the results page use the same matching (App.matchesQuery). */
(function (App) {
  'use strict';
  const { $, $$, products, esc, rugURL, toman, minPrice, matchesQuery, namedColor } = App;
  const IDEAS = ['شب کویر', 'فرش ۱۲۰۰ شانه', 'افشان', 'سرمه‌ای', 'کناره', 'گلیم'];

  App.init('search', () => {
    const input = $('#search'), pop = $('#search-pop'), opener = $('#search-open');
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', 'search-pop'); input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-autocomplete', 'list');
    let hot = -1, results = [];
    const all = (q) => { App.close('finder'); App.go('/shop', { q: (q || input.value).trim() }); };
    const pick = (p) => App.openProduct(p.id, { palette: namedColor(p, input.value) });
    function render() {
      const q = input.value.trim();
      if (!q) {
        results = []; pop.innerHTML = `<div class="finder__ideas">${IDEAS.map((t) => `<button class="btn btn--ghost btn--small" type="button" data-idea>${t}</button>`).join('')}</div>`;
        input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); return;
      }
      results = products.filter((p) => matchesQuery(p, q)).slice(0, 6);
      if (!results.length) { pop.innerHTML = '<p class="finder__none"></p>'; pop.firstChild.textContent = `برای «${q}» چیزی پیدا نشد.`; input.setAttribute('aria-expanded', 'false'); return; }
      pop.innerHTML = `<div class="finder__grid">${results.map((p, i) => `<button type="button" role="option" id="sr-${i}" data-i="${i}" aria-selected="${i === hot}" class="${i === hot ? 'is-hot' : ''}"><span><img alt="" src="${esc(rugURL(p, namedColor(p, q)))}"></span><b>${esc(p.title)}</b><small>از ${toman(minPrice(p))} تومان</small></button>`).join('')}</div><button class="btn finder__all" type="button" data-all>همه نتایج</button>`;
      input.setAttribute('aria-expanded', 'true');
      if (hot >= 0) input.setAttribute('aria-activedescendant', 'sr-' + hot); else input.removeAttribute('aria-activedescendant');
    }
    opener.addEventListener('click', () => { input.value = ''; hot = -1; render(); App.open('finder', { returnTo: opener }); });
    $('#search-close').addEventListener('click', () => App.close('finder'));
    input.addEventListener('input', () => { hot = -1; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { hot = Math.min(results.length - 1, hot + 1); render(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { hot = Math.max(-1, hot - 1); render(); e.preventDefault(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (hot >= 0 && results[hot]) pick(results[hot]); else if (input.value.trim()) all(); }
    });
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-idea')) { input.value = b.textContent; hot = -1; render(); input.focus(); }
      else if (b.hasAttribute('data-all')) all();
      else pick(results[+b.dataset.i]);
    });
  });
})(window.App);
