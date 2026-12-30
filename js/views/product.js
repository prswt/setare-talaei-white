/* Product page: live-woven rug with a knot loupe, close-ups, colour and size, buying, details, reviews, similar rugs. */
(function (App) {
  'use strict';
  const { $, $$, fa, esc, toman, CATS, DESIGNS, PAL, byId, products, icon, T, state, rugURL, DPR } = App;
  const REVIEWS = [
    ['مریم، شیراز', 'رنگش دقیقاً همانی بود که در عکس دیدم. پرزها نرم است.'],
    ['حمید، تبریز', 'سه‌روزه رسید و بسته‌بندی محکم بود. اندازه را قبلش در سایت امتحان کردیم و درست درآمد.'],
    ['نرگس، تهران', 'برای پذیرایی گرفتم. کنار مبل طوسی خیلی خوب نشسته.'],
  ];
  const CARE = {
    rufarshi: 'در ماشین لباسشویی با آب سرد. خشک‌کن لازم نیست.',
    gelim: 'هفته‌ای یک بار جاروبرقی. لکه را با دستمال سفید و آب ولرم فشار دهید، نمالید.',
    _: 'هفته‌ای یک بار جاروبرقی در جهت خواب پرز. لکه را با دستمال سفید و آب ولرم فشار دهید، نمالید. سالی یک بار شست‌وشوی کارگاهی.',
  };
  let pd = null;

  App.view('/product/:id', {
    name: 'product', title: (ctx) => (byId[ctx.params.id] || { title: 'پیدا نشد' }).title,
    render(ctx) {
      const p = byId[ctx.params.id];
      if (!p) return '<section class="wrap blank"><h1 class="t-l">این فرش پیدا نشد</h1><a class="btn" href="#/shop">فروشگاه</a></section>';
      const size = Number.isInteger(+ctx.query.size) && ctx.query.size !== undefined && p.sizes[+ctx.query.size] ? +ctx.query.size : p.defaultSize;
      pd = { p, size, pal: p.colors.includes(ctx.query.color) ? ctx.query.color : p.palette, qty: 1, tab: 'rug' };
      const same = products.filter((x) => x !== p && x.cat === p.cat).sort((a, b) => (b.design === p.design) - (a.design === p.design) || b.sold - a.sold).slice(0, 8);
      const line = `${p.title}${p.shaneh ? `، ${fa(p.shaneh)} شانه` : ''} با طرح ${DESIGNS[p.design]}، بافت کاشان.`;
      return `<div class="back"><div class="wrap"><a href="#/shop/${p.cat}">${icon('chev', 'flip')}${CATS[p.cat].name}</a></div></div>
        <section class="wrap g12 pd"><div class="pd__media"><div class="stage" id="stage"></div><div class="thumbs" id="thumbs" role="group" aria-label="تصویرها"></div></div><div class="pd__info" id="pd-info"></div></section>
        <section class="about"><div class="wrap g12 about__in"><div class="rv"><h2 class="t-l">${esc(line)}</h2><div data-pat="4"></div></div>
          <div class="rv"><dl class="specs">${p.shaneh ? `<div><dt>شانه</dt><dd>${fa(p.shaneh)}</dd></div><div><dt>تراکم</dt><dd>${fa(p.density)}</dd></div>` : ''}<div><dt>طرح</dt><dd>${esc(DESIGNS[p.design])}</dd></div><div><dt>جنس</dt><dd>${esc(p.material)}</dd></div>${p.cat === 'farsh' || p.cat === 'kenare' ? '<div><dt>ارتفاع پرز</dt><dd>۱۰ میلی‌متر</dd></div><div><dt>پشت فرش</dt><dd>ضدحساسیت</dd></div>' : ''}<div><dt>محل تولید</dt><dd>کاشان</dd></div></dl></div></div></section>
        ${App.split({ tone: 'light', photo: p.collection === 'شب کویر' ? 'desert' : p.collection ? 'vintage' : p.cat, alt: CATS[p.cat].name + ' در خانه', title: 'نگهداری', text: CARE[p.cat] || CARE._, pills: '<button class="btn" type="button" data-open="chat">پرسش از مشاور</button>' })}
        <section class="wrap sec"><div class="head rv"><h2 class="t-l">نظر خریداران</h2><span class="pill">نمونه</span></div><div class="g12 rev">${REVIEWS.map((r) => `<article class="rv"><p>${esc(r[1])}</p><footer><span>${esc(r[0])}</span><span class="rating">${icon('star')}${fa(5)}</span></footer></article>`).join('')}</div>
        </section>${same.length ? `<section class="sec--related sec--rail"><div class="head rv"><h2 class="t-l">مشابه</h2></div>${App.rail(same, { label: 'محصولات مشابه' })}</section>` : ''}`;
    },
    mount(root) {
      if (!$('#pd-info')) return null;
      const { p } = pd;
      const url = () => App.setQuery({ size: pd.size === p.defaultSize ? '' : pd.size, color: pd.pal === p.palette ? '' : pd.pal });
      const asp = p.sizes[p.defaultSize].w / p.sizes[p.defaultSize].l;
      const crop = (cx, cy, w, box) => { const h = w * asp / box; return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; };

      const corner = (w, box) => crop(w / 2, w * asp / box / 2, w, box);

      /* ---------- media ---------- */
      const TABS = [['rug', 'فرش'], ['knot', 'گره‌ها'], ['edge', 'حاشیه']];
      function thumbs() {
        $('#thumbs').innerHTML = TABS.map(([k, l]) => `<button type="button" data-tab="${k}" aria-pressed="${pd.tab === k}"><span>${k === 'rug' ? `<img alt="" src="${rugURL(p, pd.pal)}">` : `<canvas width="170" height="170" data-c="${k}"></canvas>`}</span><small>${l}</small></button>`).join('');
        $$('#thumbs canvas').forEach((c) => window.RugImages.weave(c, p, pd.pal, c.dataset.c === 'knot' ? crop(0.5, 0.5, 0.12, 1) : corner(0.32, 1)).catch(warn));
        $$('#thumbs button').forEach((b) => b.addEventListener('click', () => { pd.tab = b.dataset.tab; $$('#thumbs button').forEach((x) => x.setAttribute('aria-pressed', x === b)); stage(); }));
      }
      const warn = (e) => console.warn('[product]', e.message);
      function stage() {
        const st = $('#stage');
        if (pd.tab === 'rug') {
          st.innerHTML = `<img class="stage__rug" alt="${esc(p.title)}، ${esc(PAL[pd.pal].name)}" src="${rugURL(p, pd.pal)}"><div class="loupe" id="loupe" aria-hidden="true"><canvas width="${230 * DPR}" height="${230 * DPR}"></canvas></div>`;
          sharpen($('.stage__rug', st)); loupe(st); return;
        }
        st.innerHTML = '<canvas class="stage__close"></canvas>';
        const c = $('canvas', st), b = c.getBoundingClientRect(); c.width = Math.min(1700, b.width * DPR); c.height = Math.round(c.width * b.height / b.width);
        window.RugImages.weave(c, p, pd.pal, pd.tab === 'knot' ? crop(0.5, 0.5, 0.2, b.width / b.height) : corner(0.52, b.width / b.height)).catch(warn);
      }
      // swap the ready-made picture for one woven at the screen's own resolution
      function sharpen(img) {
        const want = Math.round(Math.min($('#stage').clientHeight, 900) * DPR); if (want < 900) return;
        const key = pd.pal; window.RugImages.map(p.id).then((m) => {
          const fr = { farsh: 0.018, kenare: 0.0072, gelim: 0.03 }[p.cat] || 0, c = document.createElement('canvas'); c.height = want; c.width = Math.round(want * m.w / m.h * (1 - 2 * fr));
          return window.RugImages.weave(c, p, key).then(() => c.toBlob((b) => { if (!b || !img.isConnected || pd.pal !== key) return; const u = URL.createObjectURL(b); img.onload = () => URL.revokeObjectURL(u); img.src = u; }, 'image/webp', 0.92));
        }).catch(warn);
      }
      function loupe(st) {
        const img = $('.stage__rug', st), lp = $('#loupe'), c = $('canvas', lp); let q = 0;
        const hide = () => { lp.style.display = 'none'; };
        img.addEventListener('pointermove', (e) => {
          const b = img.getBoundingClientRect(), s = st.getBoundingClientRect(), k = Math.min(b.width / img.naturalWidth, b.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, x = (e.clientX - b.left - (b.width - w) / 2) / w, y = (e.clientY - b.top - (b.height - h) / 2) / h;
          if (x < 0.01 || y < 0.02 || x > 0.99 || y > 0.98) return hide();
          lp.style.display = 'block'; lp.style.left = (e.clientX - s.left) + 'px'; lp.style.top = (e.clientY - s.top) + 'px';
          cancelAnimationFrame(q); q = requestAnimationFrame(() => window.RugImages.weave(c, p, pd.pal, crop(Math.min(0.94, Math.max(0.06, x)), Math.min(0.96, Math.max(0.04, y)), 0.17, 1)).catch(warn));
        });
        img.addEventListener('pointerleave', hide);
      }

      /* ---------- choices ---------- */
      function info() {
        const el = $('#pd-info'), s = p.sizes[pd.size], fin = p.finalPrice(pd.size), wish = state.wish.includes(p.id), cmp = state.compare.includes(p.id), out = s.available === false;
        const keep = el.contains(document.activeElement) ? document.activeElement.dataset.k : null;
        el.innerHTML = `${p.off || p.isNew ? `<div class="pd__tags">${p.off ? `<span class="tag">${fa(p.off)}٪ تخفیف</span>` : ''}${p.isNew ? '<span class="tag">تازه</span>' : ''}</div>` : ''}
          <h1>${esc(p.title)}</h1>${p.collection ? `<a class="pd__col" href="#/collection/${App.COLLECTIONS[p.collection]}">کلکسیون ${esc(p.collection)}</a>` : ''}
          <p class="pd__rate"><span class="rating">${icon('star')}${fa(p.rating)} از ${fa(p.reviews)} نظر</span><span>${toman(p.sold)} خرید</span></p>
          <div class="box"><div><p>رنگ<b>${esc(PAL[pd.pal].name)}</b></p><div class="sw">${p.colors.map((c) => `<button type="button" data-k="c-${c}" data-pal="${esc(c)}" aria-pressed="${c === pd.pal}" aria-label="رنگ ${esc(PAL[c].name)}"><img alt="" src="${rugURL(p, c)}"></button>`).join('')}</div></div>
            <div><p>اندازه<b>${esc(s.label)}</b></p><div class="sizes">${p.sizes.map((z, i) => `<button type="button" data-k="s-${i}" data-size="${i}" aria-pressed="${i === pd.size}"${z.available === false ? ' disabled' : ''}><span><i></i><bdi dir="rtl">${esc(z.label)}</bdi>${z.nick ? `<small><bdi dir="rtl">${esc(z.nick)}</bdi></small>` : ''}</span><small>${z.available === false ? 'ناموجود' : toman(p.finalPrice(i))}</small></button>`).join('')}</div></div></div>
          <div class="pd__price"><b>${T(fin)}</b>${p.off ? `<s>${toman(p.price(pd.size))}</s>` : ''}</div><p class="pd__inst">یا ۴ قسط ${toman(Math.ceil(fin / 4 / 1000) * 1000)} تومانی، بدون ضامن</p>
          <div class="pd__buy"><div class="stepper"><button type="button" data-k="q+" data-q="1" aria-label="یکی بیشتر">${icon('plus')}</button><span id="pd-qty" aria-live="polite">${fa(pd.qty)}</span><button type="button" data-k="q-" data-q="-1" aria-label="یکی کمتر">${icon('minus')}</button></div><button class="btn" type="button" id="pd-add" data-k="add"${out ? ' disabled' : ''}>${out ? 'ناموجود' : 'افزودن به سبد'}</button></div>
          <div class="pd__more"><button class="btn btn--ghost" type="button" id="pd-buy" data-k="buy"${out ? ' disabled' : ''}>خرید فوری</button><button class="icon-btn${wish ? ' is-on' : ''}" type="button" data-k="wish" data-wish-btn="${esc(p.id)}" aria-label="نشان کردن" aria-pressed="${wish}">${icon(wish ? 'heart-fill' : 'heart')}</button><button class="icon-btn${cmp ? ' is-on' : ''}" type="button" id="pd-cmp" data-k="cmp" aria-label="مقایسه" aria-pressed="${cmp}">${icon('compare')}</button></div>
          <p class="pd__ship">${icon('truck')}${fin >= 5e6 ? 'ارسال رایگان' : 'پست پیشتاز'}، تهران فردا، شهرهای دیگر ۲ تا ۴ روز کاری</p><p class="pd__ship" style="margin-top:8px">${icon('return')}هفت روز فرصت بازگشت</p>`;
        $$('[data-pal]', el).forEach((b) => b.addEventListener('click', () => { pd.pal = b.dataset.pal; url(); info(); thumbs(); stage(); }));
        $$('[data-size]', el).forEach((b) => b.addEventListener('click', () => { pd.size = +b.dataset.size; url(); info(); }));
        $$('[data-q]', el).forEach((b) => b.addEventListener('click', () => { pd.qty = Math.max(1, Math.min(9, pd.qty + +b.dataset.q)); $('#pd-qty').textContent = fa(pd.qty); }));
        $('[data-wish-btn]', el).addEventListener('click', () => App.toggleWish(p.id));
        $('#pd-cmp', el).addEventListener('click', () => App.toggleCompare(p.id));
        $('#pd-add', el).addEventListener('click', () => App.addToCart(p.id, pd.size, pd.pal, pd.qty, $(`.sw [data-pal="${pd.pal}"] img`, el)));
        $('#pd-buy', el).addEventListener('click', (e) => { if (App.addToCart(p.id, pd.size, pd.pal, pd.qty, null, true)) App.startCheckout(e.currentTarget); });
        if (keep) { const k = $(`[data-k="${keep}"]`, el); if (k) k.focus({ preventScroll: true }); }
      }
      info(); thumbs(); stage(); App.mountRails(root);
      return () => { pd = null; };
    },
  });
  // the product open right now, for components (compare) that refresh its buttons
  App.currentProduct = () => (pd && $('#pd-info') ? { id: pd.p.id, size: pd.size, palette: pd.pal } : null);
})(window.App);
