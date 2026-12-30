/* Hash router: #/path?query → a view. Each view is { title, over, render(ctx) → html, mount(root, ctx) → cleanup }.
   `over: true` lets the navigation sit on top of the first photo. Opening another page closes every open layer. */
(function (App) {
  'use strict';
  const { $, $$, reduced } = App;
  const routes = [];
  let cleanup = null, currentPath = null, current = null;
  const positions = {};

  function view(pattern, def) { routes.push({ re: new RegExp('^(?:' + pattern.replace(/:(\w+)/g, '(?<$1>[\\w-]+)') + ')$'), def }); }
  function parse(hash) {
    const raw = (hash || '').replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qs || '')) };
  }
  function link(path, query) {
    const q = new URLSearchParams(); Object.entries(query || {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.set(k, v); });
    const s = q.toString(); return '#' + path + (s ? '?' + s : '');
  }
  function go(path, query) { const h = link(path, query); if (location.hash === h) render(); else location.hash = h; }
  // change the address without leaving the page (filters, colour, size)
  function setQuery(query) { history.replaceState(history.state, '', link(parse(location.hash).path, query)); }

  function closeLayers() { App.stack.slice().reverse().forEach((id) => App.close(id)); }
  function render(back) {
    if (!location.hash.startsWith('#/') && location.hash !== '' && location.hash !== '#') return;   // plain in-page anchors
    const { path, query } = parse(location.hash);
    let hit = null; for (const r of routes) { const m = path.match(r.re); if (m) { hit = { def: r.def, params: Object.assign({}, m.groups) }; break; } }
    if (!hit) hit = { def: routes.find((r) => r.def.name === 'missing').def, params: {} };
    closeLayers();
    if (cleanup) { cleanup(); cleanup = null; }
    const ctx = { path, query, params: hit.params };
    const html = hit.def.render(ctx);
    const main = $('#main');
    main.innerHTML = html;
    main.dataset.view = hit.def.name;
    document.body.classList.toggle('is-over', !!hit.def.over);
    document.title = (typeof hit.def.title === 'function' ? hit.def.title(ctx) : hit.def.title || '') + (hit.def.name === 'home' ? '' : '، فرش ستاره طلایی');
    cleanup = (hit.def.mount && hit.def.mount(main, ctx)) || null;
    current = hit.def;
    markNav(path); reveal(main); App.syncBadges(); App.tick();
    window.scrollTo(0, back === true ? (positions[path] || 0) : 0);
    if (currentPath !== null && currentPath !== path && back !== true) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
    currentPath = path;
    if (query.to) { const t = document.getElementById(query.to); if (t) t.scrollIntoView(); }
    App.emit('page', ctx);
  }
  function markNav(path) {
    $$('.nav__links a, .nav__about, .tabbar a, .menu a').forEach((a) => {
      const h = a.getAttribute('href').slice(1).split('?')[0];
      const on = h === '/' ? path === '/' : h === '/shop' ? path.startsWith('/shop') || path.startsWith('/collection') || path.startsWith('/product') : h.startsWith('/collection') && !a.closest('.menu') ? path.startsWith('/collection') : path === h;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $$('.tabbar [data-open=chat]').forEach((b) => (path === '/advisor' ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  function reveal(root) { $$('.rv:not(.is-in)', root).forEach((el) => (reduced ? el.classList.add('is-in') : io.observe(el))); }

  Object.assign(App, { view, go, link, setQuery, reveal, rerender: () => render(true), route: () => parse(location.hash), currentView: () => current });
  App.init('router', () => {
    history.scrollRestoration = 'manual';
    // back/forward return to where the page was left; following a link starts at the top
    let lastPress = 0; ['click', 'keydown'].forEach((n) => document.addEventListener(n, (e) => { if (!e.altKey && !e.metaKey) lastPress = performance.now(); }, true));
    addEventListener('scroll', () => { if (currentPath !== null) positions[currentPath] = scrollY; }, { passive: true });
    addEventListener('hashchange', () => render(performance.now() - lastPress > 700));
    render();
  });
})(window.App);
