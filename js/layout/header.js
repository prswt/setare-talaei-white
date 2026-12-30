/* Navigation: sits over the first photo, then returns as a slim white bar when scrolling up. Also the phone menu. */
(function (App) {
  'use strict';
  const { $, icon } = App;
  App.init('header', () => {
    const nav = $('#nav'), gap = document.createElement('div'); gap.className = 'nav-gap'; nav.after(gap);
    let last = 0, pinned = false;
    function onScroll() {
      const y = scrollY, past = y > 420 || (pinned && y > 60);
      if (!past) { pinned = false; nav.classList.remove('is-fixed', 'is-shown'); }
      else {
        nav.classList.add('is-fixed');
        if (Math.abs(y - last) > 6) nav.classList.toggle('is-shown', y < last);
      }
      last = y;
    }
    addEventListener('scroll', onScroll, { passive: true });
    // bring the bar back when something lands in the cart, so the bag is there to be seen
    App.showNav = () => { if (scrollY > 60) { pinned = true; nav.classList.add('is-fixed'); requestAnimationFrame(() => nav.classList.add('is-shown')); } };
    App.on('page', () => { last = 0; pinned = false; nav.classList.remove('is-fixed', 'is-shown'); });

    const menu = $('#menu'), btn = $('#menu-open');
    const CATS = [['farsh', 'فرش'], ['kenare', 'کناره'], ['padari', 'پادری'], ['rufarshi', 'روفرشی'], ['gelim', 'گلیم']];
    const SUB = [['/collection/shab-kavir', 'شب کویر'], ['/collection/vintage', 'وینتیج'], ['/size', 'راهنمای اندازه'], ['/advisor', 'مشاور'], ['/service', 'ارسال و بازگشت'], ['/about', 'درباره ما']];
    menu.innerHTML = `<div class="menu__main"><div class="menu__head"><button class="icon-btn" type="button" id="menu-x" aria-label="بستن">${icon('close')}</button></div>
      <nav class="menu__list" aria-label="منو">${CATS.map(([k, t], n) => `<a href="#/shop/${k}" data-turn="${n}" style="--n:${n}"><span>${t}</span><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#i-petals"/></svg></a>`).join('')}</nav>
      <nav class="menu__sub" aria-label="بخش‌ها">${SUB.map(([u, t]) => `<a href="#${u}">${t}</a>`).join('')}</nav></div><div class="menu__art" data-pat="fill"></div>`;
    // each category lights its own stars in the pattern; where there is no pointer they take turns
    const art = $('.menu__art', menu), light = (n) => { art.dataset.on = n; };
    const rest = () => { const a = $('.menu__list [aria-current]', menu); light(a ? a.dataset.turn : 0); };
    const point = (e) => { const a = e.target.closest('.menu__list a'); if (a) light(a.dataset.turn); };
    ['pointerover', 'focusin', 'pointerdown'].forEach((t) => menu.addEventListener(t, point));
    $('.menu__list', menu).addEventListener('pointerleave', rest);
    const touch = matchMedia('(hover: none)'); let turns = 0;
    btn.addEventListener('click', () => {
      rest(); App.open('menu', { returnTo: btn }); btn.setAttribute('aria-expanded', 'true');
      if (touch.matches && !App.reduced) turns = setInterval(() => light((+art.dataset.on + 1) % CATS.length), 4000);
    });
    $('#menu-x').addEventListener('click', () => App.close('menu'));
    new MutationObserver(() => { if (menu.hidden) { btn.setAttribute('aria-expanded', 'false'); clearInterval(turns); art.classList.remove('is-in'); } }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
  });
})(window.App);
