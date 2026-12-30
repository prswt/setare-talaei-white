/* Size guide: the visitor gives the room's length and width, and a floor plan shows the rug size that fits. */
(function (App) {
  'use strict';
  const { $, fa, esc, toEn, byId, rugURL, recommend } = App;
  const TYPES = [['living', 'پذیرایی'], ['bed', 'اتاق خواب'], ['dining', 'ناهارخوری'], ['hall', 'راهرو']];
  const NOTE = { living: 'دور فرش حدود ۴۰ سانت تا دیوار می‌ماند.', bed: 'دو سوم پایینی تخت روی فرش می‌نشیند.', dining: 'صندلی‌ها با عقب کشیدن هم روی فرش می‌مانند.', hall: 'دو سر کناره حدود ۳۰ سانت جا می‌ماند.' };
  const st = { L: 5, W: 4, type: 'living' };   // kept while moving between pages

  App.view('/size', {
    name: 'size', title: 'راهنمای اندازه',
    render: () => `<section class="rm"><div class="rm__view"><svg id="plan" role="img" aria-label="نقشه اتاق و فرش"></svg></div>
      <div class="rm__side"><h1 class="t-xl">راهنمای اندازه</h1>
        <form class="rm__form" id="rm-form" novalidate><label class="field full">فضا<select name="type">${TYPES.map(([k, l]) => `<option value="${k}"${k === st.type ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label class="field">طول (متر)<input name="L" inputmode="decimal" class="ltr-input" value="${fa(st.L)}"><small></small></label><label class="field">عرض (متر)<input name="W" inputmode="decimal" class="ltr-input" value="${fa(st.W)}"><small></small></label></form>
        <div class="rm__out" id="rm-out" aria-live="polite"></div></div></section>`,
    mount() {
      const sv = $('#plan'), f = $('#rm-form');
      function plan() {
        const r = recommend(st.L, st.W, st.type), long = Math.max(st.L, st.W), short = Math.min(st.L, st.W);
        const cw = sv.clientWidth || 1000, H = Math.max(520, Math.min(1100, 1000 * (sv.clientHeight || 700) / cw)), fs = Math.max(18, 13500 / cw);   // drawing units per label, so text stays readable on phones
        const k = Math.min((1000 - fs * 7) / long, (H - fs * 6) / short, 720 / long), w = long * k, h = short * k, x = (1000 - w) / 2, y = (H - h) / 2, rl = r.l * k, rw = r.w * k, cx = x + w / 2, cy = y + h / 2;
        const box = (a, b, c, d, rr, t) => `<rect x="${a}" y="${b}" width="${c}" height="${d}" rx="${rr}" fill="#fff" stroke="#1d386a"/><text x="${a + c / 2}" y="${b + d / 2 + fs * 0.35}" text-anchor="middle" font-size="${fs * 0.92}" fill="#1d386a">${t}</text>`;
        const furn = st.type === 'living' ? box(cx - 1.1 * k, y + 0.12 * k, 2.2 * k, 0.8 * k, 10, 'مبل') : st.type === 'bed' ? box(x + 0.1 * k, cy - 0.8 * k, 2 * k, 1.6 * k, 8, 'تخت') : st.type === 'dining' ? box(cx - 0.8 * k, cy - 0.45 * k, 1.6 * k, 0.9 * k, 8, 'میز') : '';
        const runner = r.kind === 'kenare', full = rl / (1 - 2 * (runner ? 0.0072 : 0.018));
        sv.setAttribute('viewBox', `0 0 1000 ${H}`);
        sv.innerHTML = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#1d386a" stroke-width="2"/><image href="${rugURL(byId[runner ? 'st116' : 'st100'])}" width="${rw}" height="${full}" transform="translate(${cx} ${cy}) rotate(90) translate(${-rw / 2} ${-full / 2})" preserveAspectRatio="none"/>${furn}<text x="${cx}" y="${y + h + fs * 1.9}" text-anchor="middle" font-size="${fs}" fill="#545d72">${fa(long)} متر</text><text transform="translate(${x - fs * 1.2} ${cy}) rotate(-90)" text-anchor="middle" font-size="${fs}" fill="#545d72">${fa(short)} متر</text>`;
        $('#rm-out').innerHTML = `<b class="t-m">${esc(r.nick)}، ${esc(r.label)}</b><p>${NOTE[st.type]}</p><a class="btn btn--small" href="${App.link('/shop/' + r.kind, { size: runner ? `۸۰×${fa(r.l * 100)}` : r.label })}">${runner ? 'کناره‌های' : 'فرش‌های'} این اندازه</a>`;
      }
      f.addEventListener('submit', (e) => e.preventDefault());
      f.addEventListener('input', () => {
        st.type = f.type.value;
        let ok = true;
        ['L', 'W'].forEach((n) => {
          const v = parseFloat(toEn(f[n].value).replace(/[٫,/]/g, '.')), good = v >= 1 && v <= 15;
          f[n].nextElementSibling.textContent = good ? '' : 'عددی بین ۱ تا ۱۵';
          f[n].setAttribute('aria-invalid', !good);
          if (good) st[n] = v; else ok = false;
        });
        if (ok) plan();
      });
      const ro = new ResizeObserver(plan);
      ro.observe(sv.parentElement);
      plan();
      return () => ro.disconnect();
    },
  });
})(window.App);
