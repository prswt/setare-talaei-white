/* Home: hero, categories, your-home teaser, rail (best sellers / new / today's deals), designs, collections, services, club, SMS news. */
(function (App) {
  'use strict';
  const { $, $$, products, DESIGNS, icon, seg, toast, normMobile, isMobile } = App;
  const ph = (n, alt, eager) => `<img src="img/photos/${n}.jpg" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  App.photo = ph;

  const CAT = [
    ['farsh', 'فرش', '۷۰۰ تا ۱۵۰۰ شانه، بافت کاشان', 'فرش کرم در پذیرایی روشن'],
    ['kenare', 'کناره', 'برای راهرو و آشپزخانه', 'کناره در راهروی طاق‌دار'],
    ['gelim', 'گلیم', 'دست‌بافت، پنبه و پشم', 'گلیم سرمه‌ای روی دیوار'],
    ['padari', 'پادری', 'پشت ضدلغزش', 'پادری جلوی در آبی'],
    ['rufarshi', 'روفرشی', 'مخمل قابل شست‌وشو', 'روفرشی خشتی در اتاق نشیمن'],
  ];
  const catCard = ([k, name, line, alt]) => `<a class="cat cat--${k} rv" href="#/shop/${k}"><div class="ph">${ph(k, alt)}</div><h3 class="t-m">${name}</h3><p>${line}</p><span class="btn">مشاهده</span></a>`;

  // one rug per design: design, rug, colour and how much of its width the picture shows
  const SIX = [['toranj', 'st100', 'laki', 0.8], ['afshan', 'st103', 'sormei', 0.62], ['mahi', 'st104', 'kerem', 0.42], ['khesti', 'st105', 'abi', 0.68], ['moharramat', 'st111', 'yashmi', 0.5], ['kilim', 'st130', 'laki', 0.86]];
  const TABS = {
    best: ['پرفروش‌ها', () => products.slice().sort((a, b) => b.sold - a.sold).slice(0, 10)],
    fresh: ['تازه‌ها', () => { const n = products.filter((p) => p.isNew || p.collection); return n.concat(products.filter((p) => !n.includes(p)).sort((a, b) => b.rating - a.rating)).slice(0, 10); }],
    deals: ['تخفیف امروز', () => products.filter((p) => p.off).sort((a, b) => b.off - a.off)],
  };
  const split = (o) => `<section class="split split--${o.tone}${o.flip ? ' split--flip' : ''}${o.pat ? ' split--pat' : ''}"><div class="split__ph ph">${ph(o.photo, o.alt)}</div><div class="split__tx"><div class="rv"><h2 class="t-xl">${o.title}</h2><p>${o.text}</p>${o.extra || ''}<div class="pills">${o.pills}</div></div>${o.pat ? '<div data-pat="band"></div>' : ''}</div></section>`;

  App.split = split;
  App.view('/|/service', {
    name: 'home', over: true, title: 'فرش ستاره طلایی',
    render: () => `
      <section class="hero"><div class="hero__ph ph">${ph('hero', 'فرش شب کویر در اتاقی با پنجره گره‌چینی', true)}</div>
        <div class="hero__tx"><h1 class="t-hero">شب کویر</h1><p>۱۵۰۰ شانه، بافت کاشان</p><div class="pills"><a class="btn" href="#/product/st101">مشاهده فرش</a><a class="btn" href="#/collection/shab-kavir">کلکسیون</a></div></div></section>

      <section class="wrap sec cats"><div class="head rv"><h2 class="t-l">محصولات</h2></div>
        <div class="g12 cats__grid">${CAT.map(catCard).join('')}</div></section>

      <section class="night"><div class="night__ph ph">${ph('night', 'اتاق نشیمن در شب با فرش کرم')}</div>
        <div class="wrap night__tx rv"><h2 class="t-xl">راهنمای اندازه</h2><p>طول و عرض اتاق را وارد کنید تا اندازه مناسب فرش مشخص شود.</p>
          <div class="pills"><a class="btn btn--white" href="#/size">شروع</a></div></div></section>

      <section class="sec sec--rail"><div class="head rv"><div class="tabs" role="tablist" aria-label="فهرست فرش‌ها" id="home-tabs">${Object.entries(TABS).map(([k, t], i) => `<button type="button" role="tab" data-t="${k}" class="${i ? '' : 'is-active'}">${t[0]}</button>`).join('')}</div><p class="clock" id="home-clock" hidden>تا پایان تخفیف <b data-countdown="day"></b></p></div><div id="home-rail"></div></section>

      <section class="wrap sec" aria-labelledby="six-h"><div class="head rv"><h2 class="t-l" id="six-h">شش طرح</h2><a class="btn" href="#/shop">همه فرش‌ها</a></div>
        <div class="six">${SIX.map(([d]) => `<a class="six__a rv" href="#/shop?design=${d}"><span class="six__ph"><canvas data-d="${d}"></canvas></span><h3 class="t-m">${DESIGNS[d]}</h3></a>`).join('')}</div></section>

      ${split({ tone: 'navy', pat: true, photo: 'desert', alt: 'فرش شب کویر روی تپه‌های شنی زیر ستاره‌ها', title: 'کلکسیون شب کویر', text: 'سه فرش با نقش ستاره و آسمان کویر.', pills: '<a class="btn btn--white" href="#/collection/shab-kavir">مشاهده کلکسیون</a>' })}
      ${split({ tone: 'ivory', flip: true, photo: 'vintage', alt: 'فرش وینتیج فیلی در اتاق بتنی', title: 'کلکسیون وینتیج', text: 'نقش‌های کلاسیک با رنگ‌های آرام و کهنه‌نما.', pills: '<a class="btn" href="#/collection/vintage">مشاهده کلکسیون</a>' })}

      <section class="wrap sec g12 serv" id="service"><h2 class="sr">خدمات</h2>
        <div class="rv">${icon('truck')}<h3 class="t-m">ارسال</h3><p>تهران و کرج فردا. شهرهای دیگر ۲ تا ۴ روز کاری. بالای ۵ میلیون تومان رایگان.</p></div>
        <div class="rv">${icon('card')}<h3 class="t-m">پرداخت</h3><p>درگاه بانکی، کیف پول یا چهار قسط با اسنپ‌پی و دی‌جی‌پی.</p></div>
        <div class="rv">${icon('return')}<h3 class="t-m">بازگشت</h3><p>هفت روز پس از تحویل. مبلغ به کیف پول برمی‌گردد.</p></div></section>

      ${split({ tone: 'gold', pat: true, photo: 'club', alt: 'فرش‌های تاشده و نشان ستاره طلایی', title: 'باشگاه ستاره طلایی', text: 'هر صد هزار تومان خرید، یک ستاره.', extra: '<ol class="tiers"><li><b>سهیل</b><span>از شروع</span></li><li><b>پروین</b><span>۲۰۰ ستاره</span></li><li><b>ستاره طلایی</b><span>۸۰۰ ستاره</span></li></ol>', pills: '<button class="btn" type="button" data-open="account" data-tab="club">ورود به باشگاه</button>' })}

      <section class="news"><div class="news__ph ph">${ph('rolls', 'فرش‌های لوله‌شده روی سکو')}</div>
        <div class="news__tx rv"><h2 class="t-l">خبر حراج‌ها با پیامک</h2><form id="news-form" novalidate><label class="field"><span class="sr">شماره موبایل</span><input name="m" inputmode="numeric" autocomplete="tel" class="ltr-input" placeholder="شماره موبایل"><small role="alert"></small></label><button class="btn" type="submit">عضویت</button></form></div></section>`,

    mount(root, ctx) {
      const box = $('#home-rail'), clock = $('#home-clock');
      const show = (k) => { clock.hidden = k !== 'deals'; box.innerHTML = App.rail(TABS[k][1](), { label: TABS[k][0] }); App.mountRails(box); App.tick(); };
      show('best');
      seg($('#home-tabs'), (b) => show(b.dataset.t));
      const stopSix = mountSix(root);
      $('#news-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.currentTarget, m = normMobile(f.m.value), small = $('small', f);
        if (!isMobile(m)) { small.textContent = 'شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود.'; f.m.focus(); return; }
        small.textContent = ''; f.m.value = ''; toast('عضویت ثبت شد (نمایشی)');
      });
      if (ctx.path === '/service') requestAnimationFrame(() => $('#service').scrollIntoView({ block: 'center' }));
      const heroImg = $('.hero__ph img', root);
      const onScroll = () => { if (scrollY < innerHeight * 1.2 && !App.reduced) heroImg.style.transform = `translate3d(0,${scrollY * 0.12}px,0)`; };
      addEventListener('scroll', onScroll, { passive: true });
      return () => { stopSix(); removeEventListener('scroll', onScroll); };
    },
  });

  /* Six lengths of rug, one per design, drawn knot by knot once they are near the screen and again if their size changes. */
  function mountSix(root) {
    const box = $('.six', root); let near = false, wait = 0;
    const draw = () => $$('canvas', box).forEach((c) => {
      const [, id, pal, w] = SIX.find((x) => x[0] === c.dataset.d), p = App.byId[id], h = Math.max(1100, Math.round(c.clientHeight * App.DPR));
      if (c.height === h) return;
      c.height = h; c.width = Math.round(h * c.clientWidth / c.clientHeight);
      const half = Math.min(0.5, (w * (p.sizes[0].w / p.sizes[0].l) * c.height / c.width) / 2);
      window.RugImages.weave(c, p, pal, [0.5 - w / 2, 0.5 - half, 0.5 + w / 2, 0.5 + half]).catch((e) => console.warn('[six]', e.message));
    });
    const size = new ResizeObserver(() => { clearTimeout(wait); if (near) wait = setTimeout(draw, 160); });
    const seen = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { seen.disconnect(); near = true; draw(); } }, { rootMargin: '500px' });
    seen.observe(box); size.observe(box);
    return () => { seen.disconnect(); size.disconnect(); clearTimeout(wait); };
  }

  App.view('/404', { name: 'missing', title: 'پیدا نشد', render: () => '<section class="wrap blank"><h1 class="t-l">این صفحه پیدا نشد</h1><a class="btn" href="#/">صفحه اصلی</a></section>' });
})(window.App);
