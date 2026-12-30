/* The brand pattern (brand book, page 12): rows of circles, a few of them filled with the five-petal star.
   data-pat="4"            exactly four cells across the element
   data-pat="band"         a full-bleed band whose cells sit on the page's columns; data-rows sets the number of rows
   data-pat="fill"         fills the element; every cell can turn into a star, and data-on="0" to "4" chooses which fifth of them do
   Motion: the cells open once when they come into view, then each star turns one petal at a time. */
(function (App) {
  'use strict';
  const { $$, reduced } = App;

  function cell(order, star) {
    return `<svg viewBox="0 0 100 100" style="--i:${order};--k:${order % 7}"${star ? ` class="is-star is-${star}"` : ''}>${star ? '<use href="#i-petals"/>' : ''}<use href="#i-cell"/></svg>`;
  }
  const mod = (a, b) => ((a % b) + b) % b;

  function fillAll(el) {
    const w = el.clientWidth; if (!w) return;
    const n = Math.max(4, Math.round(w / 104)), rows = Math.ceil(el.clientHeight / (w / n)), key = n + ':' + rows;
    if (el.dataset.drawn === key) return;
    el.dataset.drawn = key;
    let cells = '';
    // knight's moves: the stars of one set are never neighbours
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) cells += `<svg viewBox="0 0 100 100" style="--i:${((r + c) * 0.7).toFixed(1)}" class="s${mod(c + 2 * r, 5)}${(r + c) % 2 ? ' is-b' : ' is-a'}"><g><use href="#i-petals"/></g><use href="#i-cell"/></svg>`;
    el.lastElementChild.style.cssText = `--n:${n}`;
    el.lastElementChild.innerHTML = cells;
  }

  function fill(el) {
    if (el.dataset.pat === 'fill') { fillAll(el); return; }
    const band = el.dataset.pat === 'band', rows = +el.dataset.rows || 1;
    let n = +el.dataset.pat, before = 0;
    if (band) {
      // the probe is as wide as the space before the first column, and as tall as one cell
      const p = el.firstElementChild.getBoundingClientRect();
      if (!p.height) return;
      before = Math.ceil(p.width / p.height); n = before + Math.ceil((el.clientWidth - p.width) / p.height);
    }
    const key = n + ':' + before;
    if (el.dataset.drawn === key) return;
    el.dataset.drawn = key;
    let cells = '';
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < n; i++) {
        const k = i - before - r - 1;
        const star = band ? (mod(k, 3) ? '' : mod(k / 3, 2) ? 'b' : 'a') : i === n - 2 ? 'a' : '';
        cells += cell(i + r * 2, star);
      }
    }
    el.lastElementChild.style.cssText = `--n:${n};--before:${before}`;
    el.lastElementChild.innerHTML = cells;
  }

  const sized = new ResizeObserver((list) => list.forEach((e) => fill(e.target)));
  // open on first sight; hold still while out of view
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('is-in');
    e.target.classList.toggle('is-still', !e.isIntersecting);
  }), { threshold: 0.2 });

  App.patterns = (root) => $$('[data-pat]:not(.pat)', root).forEach((el) => {
    el.classList.add('pat');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i class="pat__probe"></i><div class="pat__in"></div>';
    fill(el);
    sized.observe(el);
    if (reduced) el.classList.add('is-in', 'is-still'); else seen.observe(el);
  });
  App.init('pattern', () => { App.patterns(document); App.on('page', () => App.patterns(document)); });
})(window.App);
