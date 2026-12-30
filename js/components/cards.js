/* Product card, rails, the wishlist toggle, and click handling for every card on the page. */
(function (App) {
  'use strict';
  const { $, $$, fa, esc, toman, CATS, DESIGNS, PAL, byId, icon, state, save, bump, toast, rugURL, minPrice } = App;

  const COLLECTIONS = { 'شب کویر': 'shab-kavir', 'وینتیج': 'vintage' };
  const productHref = (id, size, pal) => App.link('/product/' + id, { size, color: pal });

  // o.opt = { size, palette }: the option to show (e.g. the one that matched the shop filters); o.pill adds the "details" button
  function card(p, o) {
    o = o || {};
    const fixed = o.opt && Number.isInteger(o.opt.size);
    const size = fixed && p.sizes[o.opt.size] ? o.opt.size : p.defaultSize;
    const pal = o.opt && p.colors.includes(o.opt.palette) ? o.opt.palette : p.palette;
    const wish = state.wish.includes(p.id);
    const sub = p.collection ? `<a href="#/collection/${COLLECTIONS[p.collection]}">کلکسیون ${esc(p.collection)}</a>` : [p.shaneh ? fa(p.shaneh) + ' شانه' : esc(CATS[p.cat].name), esc(DESIGNS[p.design])].join('، ');
    const cheapest = p.sizes.reduce((a, s, i) => (s.available !== false && p.finalPrice(i) < p.finalPrice(a) ? i : a), 0);
    const showSize = fixed ? size : cheapest;
    return `<article class="pcard" data-pid="${esc(p.id)}" data-size="${size}" data-pal="${esc(pal)}">
      <a class="pcard__img" href="${productHref(p.id, size, pal)}" tabindex="-1" aria-hidden="true"><img alt="" src="${esc(rugURL(p, pal))}" loading="lazy" decoding="async"></a>
      <div class="pcard__tags">${p.off ? `<span class="tag">${fa(p.off)}٪ تخفیف</span>` : ''}${p.isNew ? '<span class="tag">تازه</span>' : ''}</div>
      <button class="pcard__wish${wish ? ' is-on' : ''}" type="button" data-act="wish" aria-label="نشان کردن ${esc(p.title)}" aria-pressed="${wish}">${icon(wish ? 'heart-fill' : 'heart')}</button>
      <h3 class="pcard__name"><a href="${productHref(p.id, size, pal)}">${esc(p.title)}</a></h3>
      <p class="pcard__sub">${sub}</p>
      <div class="pcard__dots">${p.colors.map((c) => `<button type="button" data-act="dot" data-c="${esc(c)}" class="${c === pal ? 'is-on' : ''}" aria-label="رنگ ${esc(PAL[c].name)}"><i class="dot" style="background:${esc(PAL[c].field)}"></i></button>`).join('')}</div>
      <p class="pcard__price">${fixed ? `<small>${esc(p.sizes[size].label)}</small>` : '<small>از</small>'}<b>${toman(p.finalPrice(showSize))} <small>تومان</small></b>${p.off ? `<s>${toman(p.price(showSize))}</s>` : ''}</p>
      ${o.pill ? `<a class="btn btn--soft btn--small" href="${productHref(p.id, size, pal)}">مشاهده</a>` : ''}
    </article>`;
  }

  /* ---------------- rails ---------------- */
  function rail(items, o) { return `<div class="rail-box"><div class="rail" tabindex="0" role="group" aria-label="${esc(o && o.label || 'فرش‌ها')}">${items.map((p) => card(p, { pill: true })).join('')}</div><div class="rail-nav"><button class="round" type="button" data-rail="-1" aria-label="قبلی">${icon('chev', 'flip')}</button><button class="round" type="button" data-rail="1" aria-label="بعدی">${icon('chev')}</button></div></div>`; }
  function mountRails(root) {
    $$('.rail-box', root).forEach((box) => {
      const r = $('.rail', box), [prev, next] = $$('[data-rail]', box);
      const sync = () => { const max = r.scrollWidth - r.clientWidth, x = Math.abs(r.scrollLeft); prev.disabled = x < 4; next.disabled = x > max - 4; box.querySelector('.rail-nav').hidden = max < 8; };
      const step = () => { const c = r.firstElementChild; if (!c) return 0; const w = c.offsetWidth + parseFloat(getComputedStyle(r).columnGap); return w * Math.max(1, Math.round(r.clientWidth / w) - 1); };
      prev.addEventListener('click', () => r.scrollBy({ left: step(), behavior: 'smooth' })); next.addEventListener('click', () => r.scrollBy({ left: -step(), behavior: 'smooth' }));   // right-to-left: forward is negative
      r.addEventListener('scroll', sync, { passive: true }); new ResizeObserver(sync).observe(r); sync();
    });
  }

  /* ---------------- wishlist ---------------- */
  function syncHearts() {
    const set = (b, on) => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.innerHTML = icon(on ? 'heart-fill' : 'heart'); };
    $$('.pcard').forEach((h) => set($('.pcard__wish', h), state.wish.includes(h.dataset.pid)));
    $$('[data-wish-btn]').forEach((b) => set(b, state.wish.includes(b.dataset.wishBtn)));
  }
  function toggleWish(id) {
    if (!byId[id]) return;
    const i = state.wish.indexOf(id);
    if (i >= 0) state.wish.splice(i, 1); else state.wish.push(id);
    save(); bump('wish'); syncHearts();
    toast(i < 0 ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد', 'heart');
    if (!$('#wish').hidden) App.renderWish();
  }
  // every "open this rug" in the store code ends here
  function openProduct(id, o) { o = o || {}; if (byId[id]) App.go('/product/' + id, { size: Number.isInteger(o.size) ? o.size : undefined, color: o.palette }); }

  Object.assign(App, { card, rail, mountRails, toggleWish, syncHearts, openProduct, COLLECTIONS, productHref });
  App.init('cards', () => {
    document.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]'); if (!act) return;
      const host = act.closest('.pcard'), p = host && byId[host.dataset.pid]; if (!p) return;
      if (act.dataset.act === 'wish') toggleWish(p.id);
      if (act.dataset.act === 'dot') {
        host.dataset.pal = act.dataset.c;
        $$('[data-act=dot]', host).forEach((b) => b.classList.toggle('is-on', b === act));
        $('.pcard__img img', host).src = rugURL(p, act.dataset.c);
        $$(`a[href^="#/product/"]`, host).forEach((a) => { a.href = productHref(p.id, +host.dataset.size, act.dataset.c); });
      }
    });
    App.on('account', syncHearts);
  });
})(window.App);
