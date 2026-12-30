/* Shop and collection pages: filter pills, sort, chips, 12 at a time. Filters live in the address, so back and share work. */
(function (App) {
  'use strict';
  const { $, $$, fa, esc, products, CATS, DESIGNS, SHANEH, PAL, icon, filters, matchOptions, toman } = App;
  const PAGE = 12;
  const SETS = { cat: 'cat', size: 'size', shaneh: 'shaneh', design: 'design', palette: 'color' };   // filter set → address key
  const LABEL = { cat: 'دسته', size: 'اندازه', shaneh: 'شانه', design: 'طرح', palette: 'رنگ', price: 'قیمت' };
  const SORT = { pop: 'پرفروش‌ترین', cheap: 'ارزان‌ترین', costly: 'گران‌ترین', off: 'بیشترین تخفیف', rate: 'بالاترین امتیاز' };
  const TEXT = {
    farsh: ['فرش', 'از ۷۰۰ تا ۱۵۰۰ شانه، در پنج اندازه.'], kenare: ['کناره', 'عرض ۸۰، طول ۲ تا ۴ متر.'], padari: ['پادری', 'پشت ضدلغزش، در دو اندازه.'],
    rufarshi: ['روفرشی', 'مخمل کش‌دار، قابل شست‌وشو در ماشین.'], gelim: ['گلیم', 'دست‌بافت، پنبه و پشم، در سه اندازه.'],
  };
  const COL = {
    'shab-kavir': { name: 'شب کویر', title: 'کلکسیون شب کویر', text: 'سه فرش با نقش ستاره و آسمان کویر.', photo: 'desert', alt: 'فرش شب کویر زیر ستاره‌ها' },
    vintage: { name: 'وینتیج', title: 'کلکسیون وینتیج', text: 'نقش‌های کلاسیک با رنگ‌های آرام و کهنه‌نما.', photo: 'vintage', alt: 'فرش وینتیج در اتاق بتنی' },
  };
  let sort = 'pop', shown = PAGE, cols = 3;

  /* ---------------- address ⇄ filters ---------------- */
  function read(ctx) {
    Object.keys(SETS).forEach((k) => {
      filters[k].clear();
      (ctx.query[SETS[k]] || '').split(',').filter(Boolean).forEach((v) => filters[k].add(k === 'shaneh' ? +v : v));
    });
    if (ctx.params.cat) { filters.cat.clear(); filters.cat.add(ctx.params.cat); }
    filters.priceMax = Math.max(1, Math.min(60, +ctx.query.max || 60)); filters.off = ctx.query.off === '1'; filters.q = ctx.query.q || '';
    filters.collection = ctx.params.col ? COL[ctx.params.col].name : null;
    sort = SORT[ctx.query.sort] ? ctx.query.sort : 'pop';
  }
  function write(ctx) {
    const q = {}; Object.keys(SETS).forEach((k) => { if (!(k === 'cat' && ctx.params.cat) && filters[k].size) q[SETS[k]] = [...filters[k]].join(','); });
    if (filters.priceMax < 60) q.max = filters.priceMax; if (filters.off) q.off = 1; if (filters.q) q.q = filters.q; if (sort !== 'pop') q.sort = sort;
    App.setQuery(q);
  }

  /* ---------------- results ---------------- */
  function results() {
    const list = products.map((p) => ({ p, m: matchOptions(p, filters) })).filter((x) => x.m);
    const by = { pop: (a, b) => b.p.sold - a.p.sold, cheap: (a, b) => a.m.minPrice - b.m.minPrice, costly: (a, b) => b.m.minPrice - a.m.minPrice, off: (a, b) => b.p.off - a.p.off, rate: (a, b) => b.p.rating - a.p.rating };
    return list.sort(by[sort]);
  }
  const scope = (ctx) => products.filter((p) => (!ctx.params.cat || p.cat === ctx.params.cat) && (!ctx.params.col || p.collection === COL[ctx.params.col].name));
  function choices(ctx) {
    const S = scope(ctx), uniq = (a) => [...new Set(a)];
    return {
      cat: ctx.params.cat || ctx.params.col ? [] : Object.keys(CATS).map((k) => [k, CATS[k].name]),
      size: uniq(S.flatMap((p) => p.sizes.map((s) => s.label))).map((l) => [l, l]),
      shaneh: Object.keys(SHANEH).map(Number).filter((n) => S.some((p) => p.shaneh === n)).map((n) => [n, fa(n) + ' شانه']),
      design: Object.keys(DESIGNS).filter((d) => S.some((p) => p.design === d)).map((d) => [d, DESIGNS[d]]),
      palette: Object.keys(PAL).filter((c) => S.some((p) => p.colors.includes(c))).map((c) => [c, PAL[c].name]),
    };
  }
  const opts = (k, list) => `<div class="opts opts--${k}">${list.map(([v, l]) => `<button type="button" data-f="${k}" data-v="${esc(v)}" aria-pressed="${filters[k].has(v)}">${k === 'palette' ? `<i class="dot" style="background:${esc(PAL[v].field)}"></i>` : ''}${esc(l)}</button>`).join('')}</div>`;
  const price = () => `<div class="opts opts--price"><label><span>تا <b data-price-out>${filters.priceMax >= 60 ? 'هر قیمتی' : fa(filters.priceMax) + ' میلیون تومان'}</b></span><input type="range" min="1" max="60" step="1" value="${filters.priceMax}" data-price aria-label="حداکثر قیمت به میلیون تومان"></label><button type="button" data-off aria-pressed="${filters.off}">فقط تخفیف‌دار</button></div>`;

  function header(ctx) {
    if (ctx.params.col) { const c = COL[ctx.params.col]; return `<div class="wrap phead"><h1 class="t-xl">${c.title}</h1><p>${c.text}</p><div data-pat="4"></div></div><div class="banner ph">${App.photo(c.photo, c.alt, true)}</div>`; }
    if (ctx.params.cat) return `<div class="wrap phead"><h1 class="t-xl">${TEXT[ctx.params.cat][0]}</h1><p>${TEXT[ctx.params.cat][1]}</p><div data-pat="4"></div></div>`;
    if (ctx.query.q) return `<div class="wrap phead"><h1 class="t-xl">«${esc(ctx.query.q)}»</h1><div data-pat="4"></div></div>`;
    return `<div class="wrap phead"><h1 class="t-xl">${ctx.query.off === '1' ? 'حراج هفته' : 'همه محصولات'}</h1>${ctx.query.off === '1' ? '<p>تا پایان حراج <b data-countdown="campaign"></b></p>' : ''}<div data-pat="4"></div></div>`;
  }

  function def(name) {
    return {
      name, title: (ctx) => (ctx.params.col ? (COL[ctx.params.col] || {}).title : ctx.params.cat ? (TEXT[ctx.params.cat] || [])[0] : 'فروشگاه'),
      render(ctx) {
        if ((ctx.params.col && !COL[ctx.params.col]) || (ctx.params.cat && !TEXT[ctx.params.cat])) { ctx.missing = true; return '<section class="wrap blank"><h1 class="t-l">این صفحه پیدا نشد</h1><a class="btn" href="#/shop">فروشگاه</a></section>'; }
        read(ctx); shown = PAGE;
        const ch = choices(ctx); ctx.ch = ch;
        const pillKeys = ['cat', 'size', 'shaneh', 'design', 'palette'].filter((k) => ch[k].length > 1);
        return `${header(ctx)}
          <section class="wrap shop"><div class="bar" id="bar"><div class="bar__pills">${pillKeys.map((k) => `<div class="fp"><button type="button" class="fp__b" data-pop="${k}" aria-expanded="false">${LABEL[k]}<em data-n="${k}"></em>${icon('chev')}</button><div class="fp__pop" hidden>${opts(k, ch[k])}</div></div>`).join('')}
              <div class="fp"><button type="button" class="fp__b" data-pop="price" aria-expanded="false">قیمت<em data-n="price"></em>${icon('chev')}</button><div class="fp__pop" hidden>${price()}</div></div>
              <button type="button" class="fp__b fp__all" data-all-filters>${icon('filter')}همه فیلترها<em data-n="all"></em></button></div>
            <div class="bar__end"><span id="shop-n" role="status"></span><label class="sel"><span class="sr">ترتیب</span><select id="shop-sort">${Object.entries(SORT).map(([k, l]) => `<option value="${k}"${k === sort ? ' selected' : ''}>${l}</option>`).join('')}</select>${icon('chev')}</label>
              <label class="gridr">نما<input type="range" min="2" max="4" step="1" value="${6 - cols}" id="shop-cols" aria-label="تعداد ستون"></label></div></div>
            <div class="chips" id="chips"></div>
            <div class="grid" id="grid" style="--cols:${cols}"></div><div class="more" id="more"></div></section>
          <button class="btn float" type="button" data-all-filters id="float">${icon('filter')}همه فیلترها</button>`;
      },
      mount(root, ctx) {
        if (ctx.missing) return null;
        const paint = () => {
          const list = results(), grid = $('#grid');
          const sizePicked = filters.size.size || filters.priceMax < 60;
          grid.innerHTML = list.slice(0, shown).map((x) => App.card(x.p, { opt: sizePicked ? { size: x.m.size, palette: x.m.palette } : { palette: x.m.palette } })).join('') || `<div class="empty-state grid__none"><p>با این فیلترها چیزی پیدا نشد.</p><button class="btn" type="button" data-clear>پاک کردن فیلترها</button></div>`;
          $('#shop-n').textContent = fa(list.length) + ' محصول';
          $('#more').innerHTML = list.length > shown ? `<button class="btn btn--ghost" type="button" id="more-b">نمایش بیشتر</button>` : '';
          const mb = $('#more-b'); if (mb) mb.addEventListener('click', () => { const from = shown; shown += PAGE; paint(); const a = $$('.pcard__name a', grid)[from]; if (a) a.focus({ preventScroll: true }); });
          const chips = []; Object.keys(SETS).forEach((k) => { if (k === 'cat' && ctx.params.cat) return; filters[k].forEach((v) => chips.push([k, v, k === 'cat' ? CATS[v] && CATS[v].name : k === 'design' ? DESIGNS[v] : k === 'palette' ? PAL[v] && PAL[v].name : k === 'shaneh' ? fa(v) + ' شانه' : v])); });
          if (filters.priceMax < 60) chips.push(['price', '', `تا ${fa(filters.priceMax)} میلیون`]); if (filters.off) chips.push(['off', '', 'تخفیف‌دار']);
          $('#chips').innerHTML = chips.map(([k, v, l]) => `<button type="button" data-rm-f="${k}" data-v="${esc(v)}" aria-label="حذف فیلتر ${esc(l)}">${esc(l)}${icon('close')}</button>`).join('') + (chips.length ? '<button type="button" class="link" data-clear>پاک کردن همه</button>' : '');
          $$('[data-f]').forEach((b) => b.setAttribute('aria-pressed', filters[b.dataset.f].has(b.dataset.f === 'shaneh' ? +b.dataset.v : b.dataset.v)));
          $$('[data-off]').forEach((b) => b.setAttribute('aria-pressed', filters.off));
          $$('[data-price]').forEach((r) => { r.value = filters.priceMax; }); $$('[data-price-out]').forEach((o) => { o.textContent = filters.priceMax >= 60 ? 'هر قیمتی' : fa(filters.priceMax) + ' میلیون تومان'; });
          const n = { price: filters.priceMax < 60 || filters.off ? 1 : 0 }; Object.keys(SETS).forEach((k) => { n[k] = k === 'cat' && ctx.params.cat ? 0 : filters[k].size; }); n.all = Object.values(n).reduce((a, b) => a + b, 0);
          $$('[data-n]').forEach((e) => { e.textContent = n[e.dataset.n] ? fa(n[e.dataset.n]) : ''; });
          const ok = $('#filters-ok'); if (ok) ok.textContent = `نمایش ${fa(list.length)} محصول`;
        };
        const change = () => { shown = PAGE; write(ctx); paint(); };
        const closePops = (but) => $$('.fp__b[data-pop]', root).forEach((b) => { if (b !== but) { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; } });
        const onClick = (e) => {
          const t = e.target.closest('button'); if (!t) { if (!e.target.closest('.fp')) closePops(); return; }
          if (!t.closest('.fp')) closePops();
          if (t.dataset.pop) { const p = t.nextElementSibling, open = p.hidden; closePops(t); p.hidden = !open; t.setAttribute('aria-expanded', open); }
          else if (t.dataset.f) { const k = t.dataset.f, v = k === 'shaneh' ? +t.dataset.v : t.dataset.v; if (filters[k].has(v)) filters[k].delete(v); else filters[k].add(v); change(); }
          else if (t.hasAttribute('data-off')) { filters.off = !filters.off; change(); }
          else if (t.dataset.rmF) { const k = t.dataset.rmF; if (k === 'price') filters.priceMax = 60; else if (k === 'off') filters.off = false; else filters[k].delete(k === 'shaneh' ? +t.dataset.v : t.dataset.v); change(); }
          else if (t.hasAttribute('data-clear')) { Object.keys(SETS).forEach((k) => { if (!(k === 'cat' && ctx.params.cat)) filters[k].clear(); }); filters.priceMax = 60; filters.off = false; if (filters.q) { App.go('/shop'); return; } change(); }
          else if (t.hasAttribute('data-all-filters')) sheet(t);
        };
        const onInput = (e) => { if (e.target.matches('[data-price]')) { filters.priceMax = +e.target.value; change(); } };
        const onKey = (e) => { if (e.key === 'Escape') closePops(); };
        function sheet(from) {
          $('#filters').innerHTML = `<div class="drawer__head"><h2>فیلترها</h2><button class="icon-btn" type="button" data-close aria-label="بستن">${icon('close')}</button></div><div class="drawer__body fsheet">${['cat', 'size', 'shaneh', 'design', 'palette'].filter((k) => ctx.ch[k].length > 1).map((k) => `<section><h3>${LABEL[k]}</h3>${opts(k, ctx.ch[k])}</section>`).join('')}<section><h3>قیمت</h3>${price()}</section></div><div class="drawer__foot fsheet__foot"><button class="btn btn--ghost" type="button" data-clear>پاک کردن</button><button class="btn" type="button" data-close id="filters-ok"></button></div>`;
          paint(); App.open('filters', { returnTo: from });
        }
        document.addEventListener('click', onClick); document.addEventListener('input', onInput); document.addEventListener('keydown', onKey);
        $('#shop-sort').addEventListener('change', (e) => { sort = e.target.value; change(); });
        $('#shop-cols').addEventListener('input', (e) => { cols = 6 - +e.target.value; $('#grid').style.setProperty('--cols', cols); });
        const fl = $('#float'), io = new IntersectionObserver(([e]) => { fl.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0); }); io.observe($('#bar'));
        paint();
        return () => { document.removeEventListener('click', onClick); document.removeEventListener('input', onInput); document.removeEventListener('keydown', onKey); io.disconnect(); filters.collection = null; };
      },
    };
  }
  App.view('/shop', def('shop'));
  App.view('/shop/:cat', def('shop'));
  App.view('/collection/:col', def('collection'));
})(window.App);
