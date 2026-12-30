/* About us: one star carried through eight chapters by the scroll.
   Night sky -> the symbol's construction -> the star -> the pattern -> a rug woven row by row -> the logo of 1405 -> the sky again.
   The story and its wording come from the brand book (pages 3, 4, 12 and 22). Everything is drawn on one pinned canvas;
   `u` is the scroll position in screens, and every chapter is a function of it. */
(function (App) {
  'use strict';
  const { $, $$, reduced, DPR } = App;
  const NAVY = '#1d386a', GOLD = '#c3a464', IVORY = '#ebe7d7', TAU = Math.PI * 2;
  // at: where the chapter's marker leads; on, off: when its caption shows
  const CH = [
    { name: 'آغاز', at: 0, on: -1, off: 0.5 }, { name: 'دهه شصت', at: 1.4, on: 0.95, off: 1.8 }, { name: 'ستاره', at: 2.6, on: 2.1, off: 3.0 }, { name: 'نقش', at: 4.15, on: 3.45, off: 4.65 },
    { name: 'نسل‌ها', at: 5.8, on: 5.1, off: 6.15 }, { name: 'فرش ماشینی', at: 6.95, on: 6.4, off: 7.35 }, { name: '۱۴۰۵', at: 8.4, on: 7.85, off: 8.85 }, { name: 'درخشیدن', at: 10, on: 9.5, off: 99 },
  ];
  const THEMES = {
    navy: { name: 'سرمه‌ای', bg: NAVY, ring: '#ffffff', star: GOLD, dark: true }, gold: { name: 'طلایی', bg: GOLD, ring: NAVY, star: IVORY },
    ivory: { name: 'عاج', bg: IVORY, ring: NAVY, star: GOLD }, white: { name: 'سفید', bg: '#ffffff', ring: NAVY, star: GOLD },
  };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const lin = (a, b, x) => clamp((x - a) / (b - a)), ss = (a, b, x) => { const k = lin(a, b, x); return k * k * (3 - 2 * k); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], k))).join(',')})`; };
  const polar = (r, deg) => [r * Math.cos(deg * TAU / 360), r * Math.sin(deg * TAU / 360)];

  const panel = (n, h, p, more) => `<div class="st__p" data-ch="${n}"><h${n ? 2 : 1} class="${n ? 't-xl' : 't-hero'}"><span>${h}</span></h${n ? 2 : 1}><p>${p}</p>${more || ''}</div>`;

  App.view('/about', {
    name: 'about', over: true, title: 'درباره ما',
    render: () => `<section class="st" id="story" aria-label="داستان فرش ستاره طلایی"><div class="st__stage" data-tone="dark"><canvas aria-hidden="true"></canvas>
      <div class="st__txt">
        ${panel(0, 'از دیروز تا امروز', 'داستان فرش ستاره طلایی', '<i class="st__cue" aria-hidden="true"></i>')}
        ${panel(1, 'دهه شصت', 'داستان با کسی آغاز شد که جای فرش را نه تنها بر زمین، که در آسمان می‌جست.')}
        ${panel(2, 'ستاره', 'او ستاره‌ای بنا نهاد؛ نمادی از اصالت، تلاش و درخشش.')}
        ${panel(3, 'نقش', 'ستاره با زبان نقش‌ونگار فرش شکل گرفت و تکرار آن، نقش ما شد.', `<p class="st__hint">${matchMedia('(hover: hover)').matches ? 'روی دایره‌ها حرکت کنید.' : 'دایره‌ها را لمس کنید.'}</p>`)}
        ${panel(4, 'فرزندان و نوادگان', 'میراث او زنده است و به همت فرزندان و نوادگانش ادامه دارد.')}
        ${panel(5, 'فرش ماشینی', 'تجربه نسل‌ها، همراه با افق‌های تازه صنعت فرش ماشینی.')}
        ${panel(6, '۱۴۰۵', 'لباسی نو بر تن، بی‌آنکه ریشه‌های اصیل فراموش شود.', `<div class="st__sw" role="group" aria-label="رنگ‌های برند">${Object.entries(THEMES).map(([k, t]) => `<button type="button" data-th="${k}" aria-pressed="${k === 'gold'}"><i style="background:${t.bg}"></i>${t.name}</button>`).join('')}</div>`)}
        ${panel(7, 'درخشیدن', 'نه فقط در آسمان خاطرات یک نسل، بلکه در آسمان صنعت فرش ماشینی ایران و جهان.', '<div class="pills"><a class="btn btn--white" href="#/shop">مشاهده فرش‌ها</a></div>')}
      </div>
      <nav class="st__nav" aria-label="فصل‌ها"><i class="st__line"></i>${CH.map((c, n) => `<button type="button" data-go-ch="${n}" aria-label="${c.name}"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#i-petals"/></svg><span>${c.name}</span></button>`).join('')}</nav>
    </div></section>`,

    mount(root) {
      const story = $('#story'), stage = $('.st__stage'), cv = $('canvas', stage), ctx = cv.getContext('2d'), nav = $('.st__nav');
      const panels = $$('.st__p', stage), marks = $$('[data-go-ch]', stage);

      /* ---- shapes, read from the page's own symbols */
      const d = (id) => [...document.querySelectorAll(`#${id} path`)].map((p) => p.getAttribute('d'));
      const [goldD, navyD, typeD] = d('i-logo-v'), CELL = new Path2D(d('i-cell')[0]), FLOWER = new Path2D(d('i-petals')[0]);
      const LX = 182.15, LY = 54.7;                          // centre of the symbol inside the stacked logo
      const GOLDEN = new Path2D(goldD), TYPE = new Path2D(typeD);
      const ring = [], leaves = [];                          // the five small leaves around the star come loose; the rest stays one shape
      navyD.split(/(?=M)/).forEach((s) => {
        const n = s.match(/-?\d+\.?\d*/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2);
        const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(x - LX, y - LY);
        if (r > 46 && Math.max(...xs) - Math.min(...xs) < 34) leaves.push({ path: new Path2D(s), x, y, a: (Math.atan2(y - LY, x - LX) + TAU) % TAU }); else ring.push(s);
      });
      leaves.sort((a, b) => a.a - b.a);
      const RING = new Path2D(ring.join(' '));

      /* ---- the sky */
      const rnd = ((s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(1360);
      const node = [];                                       // star points, leaves, inner corners, and the ends of the rays
      for (let i = 0; i < 5; i++) node.push(polar(54.7, -90 + 72 * i), polar(61.7, -54 + 72 * i), polar(20.5, -54 + 72 * i), polar(74, -90 + 72 * i));
      const DOTS = Array.from({ length: innerWidth < 760 ? 120 : 230 }, (_, i) => ({ x: rnd(), y: rnd(), r: 0.7 + rnd() * rnd() * 2.4, p: rnd() * TAU, to: node[i] }));

      /* ---- layout: captions keep to the first columns, the drawing to the others */
      let W = 0, H = 0, G = {}, cells = [], sprite = {}, rug = null, photo = null;
      function measure() {
        W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        const small = W < 760, edge = parseFloat(getComputedStyle($('.st__txt', stage)).paddingInlineStart), gap = small ? 12 : 24;
        const pitch = (W - 2 * edge + gap) / 12, cols = W < 1100 ? 5 : 4, right = small ? W : W - edge - cols * pitch;
        const cell = small ? W / 5 : pitch, room = Math.min(H * 0.62, H - 328);   // room: the height above the caption on phones, as in the css
        const cx = small ? W / 2 : right / 2 + edge * 0.3, cy = small ? room * 0.55 : H / 2;
        G = { small, edge, right, cell, cx, cy, room, words: W - edge - 5 * pitch, S: Math.min((small ? W : right) * 0.74, small ? room * 0.66 : H * 0.62) / 116 };
        // pattern: one cell per column of the page grid
        cells = []; const x0 = small ? W - cell / 2 : W - edge + gap / 2 - (cols + 0.5) * pitch;
        const hc = small ? 2 : Math.round((x0 - cx) / cell), hx = x0 - hc * cell, bottom = small ? room - 12 - cell / 2 : H + cell / 2, up = Math.ceil((cy + cell / 2) / cell), down = Math.floor((bottom - cy) / cell);
        for (let r = -up; r <= down; r++) for (let c = 0; x0 - c * cell > (small ? -cell / 2 : edge); c++) {   // the page edge stays clear for the chapter thread
          const k = c - hc, star = (((k + 2 * r) % 5) + 5) % 5 === 0;
          cells.push({ x: x0 - c * cell, y: cy + r * cell, d: Math.hypot(k, r), home: !k && !r, star, b: 0, until: 0, gold: (((c + r) % 2) + 2) % 2 === (((hc % 2) + 2) % 2) });
        }
        G.hx = hx; G.far = Math.max(...cells.map((c) => c.d));
        const stamp = (px, draw) => { const c = document.createElement('canvas'), n = Math.ceil(px * DPR); c.width = c.height = n + 4; const k = c.getContext('2d'); k.translate(2, 2); k.scale(n / 100, n / 100); draw(k); return c; };
        const petals = (fill, line) => (k) => { k.fillStyle = fill; k.fill(FLOWER); k.strokeStyle = line; k.lineWidth = 0.75; k.stroke(CELL); };
        sprite = { line: stamp(cell, (k) => { k.strokeStyle = '#c6b583'; k.lineWidth = 0.75; k.stroke(CELL); }), gold: stamp(cell, petals(GOLD, '#fff')), navy: stamp(cell, petals(NAVY, '#fff')) };
        G.sky = ctx.createLinearGradient(0, 0, 0, H); G.sky.addColorStop(0, '#13264b'); G.sky.addColorStop(0.55, NAVY); G.sky.addColorStop(1, '#2a4b86');
        const rh = Math.min(small ? room * 0.8 : H * 0.76, (small ? W * 0.62 : right * 0.72) * 1.5), rw = rh / 1.5, p = App.byId.st101, c = document.createElement('canvas');
        c.width = Math.round(rw * DPR); c.height = Math.round(rh * DPR); G.rw = rw; G.rh = rh; rug = null;
        window.RugImages.weave(c, p, 'sormei').then(() => { rug = c; wake(); }).catch((e) => console.warn('[about]', e.message));
        dirty = true;
      }

      /* ---- drawing */
      const at = (x, y, s, rot) => { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); };
      const flat = () => ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const flower = (x, y, size, color, rot) => { at(x, y, size / 100, rot); ctx.translate(-50, -50); ctx.fillStyle = color; ctx.fill(FLOWER); flat(); };
      // a new ground opens out of the star
      function open(k, x, y, paint) {
        if (k <= 0) return;
        if (k >= 1) { paint(); return; }
        const reach = Math.hypot(W, H), e = k * k, m = new DOMMatrix().translate(x, y).rotate(k * 72).scale(e * reach / 26).translate(-50, -50), path = new Path2D();
        path.addPath(FLOWER, m); const r = reach * ss(0.45, 1, k); path.moveTo(x + r, y); path.arc(x, y, r, 0, TAU);
        ctx.save(); ctx.clip(path); paint(); ctx.restore();
      }
      const ground = (color) => () => { flat(); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); };

      function sky(u, now) {
        const g = ss(0.45, 1.35, u), out = 1 - ss(2.95, 3.3, u); if (!out) return;
        const px = ptr.on ? ptr.x : G.cx + W * 0.16 * Math.sin(now / 5200), py = ptr.on ? ptr.y : G.cy + H * 0.2 * Math.cos(now / 6900), near = [], reach = G.small ? 115 : 190;
        DOTS.forEach((s) => {
          let x = s.x * W, y = s.y * H, a = 0.45 + 0.4 * Math.sin(now / 900 + s.p), r = s.r;
          if (s.to) { x = lerp(x, G.cx + s.to[0] * G.S, g); y = lerp(y, G.cy + s.to[1] * G.S, g); r = lerp(r + 0.6, 2.2, g); a = lerp(a, 0.95, g) * (1 - ss(2.0, 2.5, u)); }
          else { x += (s.x - G.cx / W) * W * 0.25 * g; y += (s.y - 0.5) * H * 0.25 * g; a *= 1 - 0.55 * g; }
          // no stars behind the words or the logo: a dot there changes a letter
          if ((G.small ? y > G.room - 8 && y < G.room + 170 : x > G.words && Math.abs(y - H / 2) < 130) || (y < 110 && Math.abs(x - W / 2) < 95)) a *= s.to ? g : 0;
          if (!a) return; ctx.globalAlpha = a * out; ctx.fillStyle = IVORY; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
          const q = Math.hypot(x - px, y - py); if (q < reach) near.push([x, y, 1 - q / reach]);
        });
        const la = (1 - g) * out; if (la > 0.02) {
          ctx.strokeStyle = GOLD; ctx.lineWidth = 0.8;
          near.forEach((a, i) => { for (let j = i + 1; j < near.length; j++) { const b = near[j], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (q < reach * 0.72) { ctx.globalAlpha = Math.min(a[2], b[2]) * (1 - q / (reach * 0.72)) * 2.4 * la; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } });
        }
        ctx.globalAlpha = 1;
      }

      // the drawing on page 4 of the brand book: rays, circle, pentagon, star
      function construction(u) {
        const k = lin(0.75, 1.55, u), a = (1 - ss(2.2, 2.75, u)) * 0.6; if (k <= 0 || a <= 0) return;
        at(G.cx, G.cy, G.S); ctx.strokeStyle = IVORY; ctx.lineWidth = 0.9 / G.S; ctx.globalAlpha = a;
        const seg = (p, q, t) => { if (t > 0) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(lerp(p[0], q[0], t), lerp(p[1], q[1], t)); ctx.stroke(); } };
        for (let i = 0; i < 10; i++) seg([0, 0], polar(80, -90 + 36 * i), ss(0.02 * i, 0.35 + 0.02 * i, k));
        ctx.beginPath(); ctx.arc(0, 0, 61.7, -TAU / 4, -TAU / 4 + TAU * ss(0.2, 0.7, k)); if (k > 0.2) ctx.stroke();
        for (let i = 0; i < 5; i++) { const t = (v) => ss(v + 0.05 * i, v + 0.05 * i + 0.25, k); seg(polar(74, -90 + 72 * i), polar(74, -18 + 72 * i), t(0.35)); seg(polar(54.7, -90 + 72 * i), polar(54.7, 54 + 72 * i), t(0.45)); }
        ctx.globalAlpha = 1; flat();
      }

      // gold: the five arms turn in one by one; then the outline; then the leaves
      function symbol(x, y, s, k, colors, alpha, turn) {
        if (k <= 0 || alpha <= 0) return;
        const arm = (path, color, from) => {
          ctx.fillStyle = color;
          for (let i = 0; i < 5; i++) {
            const t = ss(from + i * 0.07, from + 0.16 + i * 0.07, k), mid = -90 + 72 * i; if (t <= 0) continue;
            ctx.save(); ctx.beginPath(); ctx.moveTo(LX, LY); ctx.arc(LX, LY, 90 * t, (mid - 36.3) * TAU / 360, (mid + 36.3) * TAU / 360); ctx.closePath(); ctx.clip(); ctx.fill(path); ctx.restore();
          }
        };
        at(x, y, s, turn); ctx.translate(-LX, -LY); ctx.globalAlpha = alpha;
        if (k >= 1) { ctx.fillStyle = colors.star; ctx.fill(GOLDEN); ctx.fillStyle = colors.ring; ctx.fill(RING); leaves.forEach((l) => ctx.fill(l.path)); }
        else {
          arm(GOLDEN, colors.star, 0); arm(RING, colors.ring, 0.25); ctx.fillStyle = colors.ring;
          leaves.forEach((l, i) => { const t = ss(0.66 + i * 0.05, 0.8 + i * 0.05, k); if (t > 0) { ctx.save(); ctx.translate(l.x, l.y); ctx.scale(t, t); ctx.translate(-l.x, -l.y); ctx.fill(l.path); ctx.restore(); } });
        }
        ctx.globalAlpha = 1; flat();
      }

      function pattern(u, now) {
        const s = lin(3.15, 4.0, u) * (G.far + 3), out = lin(4.65, 5.05, u), ow = out * (G.far + 3); if (s <= 0 || out >= 1) return false;
        let moving = false; const c2 = G.cell / 2 + 2 / DPR, size = G.cell + 4 / DPR;
        cells.forEach((c) => {
          const o = ss(0, 1, (s - c.d) / 2.6) * (1 - ss(0, 1, (ow - (G.far - c.d)) / 2.6)), want = (c.until > now ? !c.star : c.star) ? 1 : 0;
          if (Math.abs(c.b - want) > 0.004) { c.b += (want - c.b) * 0.14; moving = true; } else c.b = want;
          if (c.until > now) moving = true;
          if (o <= 0.01 || (c.home && u > 4.65)) return;
          at(c.x, c.y, 0.6 + 0.4 * o, (1 - o) * -0.63); ctx.globalAlpha = o; if (!(c.home && u < 3.5)) ctx.drawImage(sprite.line, -c2, -c2, size, size);
          const b = c.home ? 1 : c.b * ss(0.5, 1, o);
          if (b > 0.01) { ctx.globalAlpha = Math.min(1, b * 1.6) * (c.home ? ss(3.2, 3.45, u) : 1); ctx.rotate((1 - b) * -1.256); ctx.scale(b, b); ctx.drawImage(c.gold ? sprite.gold : sprite.navy, -c2, -c2, size, size); }
        });
        ctx.globalAlpha = 1; flat(); return moving;
      }

      function loom(u) {
        const th = ss(4.75, 5.25, u), up = ss(7.25, 7.5, u), w = lin(5.15, 7.2, u), drop = ss(7.4, 7.95, u); if (u <= 4.65 || drop >= 1) return;   // 4.65: the pattern hands its star over
        const x = G.cx - G.rw / 2, top = G.cy - G.rh / 2 + drop * H * 1.05, edge = top + G.rh * (1 - w), n = 46;
        flat(); ctx.strokeStyle = '#c9ba90'; ctx.lineWidth = 0.8;
        if (up < 1) for (let i = 0; i <= n; i++) { const tx = x + 2 + (G.rw - 4) * i / n, k = clamp(th * 1.5 - (i % 7) * 0.07), y1 = lerp(0, Math.min(edge, top + G.rh), k) * (1 - up); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(tx, 0); ctx.lineTo(tx, y1); ctx.stroke(); if (!w && k === 1) { ctx.beginPath(); ctx.moveTo(tx, y1); ctx.lineTo(tx, y1 + 10); ctx.stroke(); } }
        ctx.globalAlpha = 1;
        // the star waits on the threads until the rug reaches it
        const move = ss(4.65, 5.1, u), wait = 1 - ss(0.44, 0.52, w); if (wait > 0) { ctx.globalAlpha = wait; flower(lerp(G.hx, G.cx, move), G.cy, lerp(G.cell, G.rw * 0.24, move), GOLD, move * 1.2566); ctx.globalAlpha = 1; }
        if (rug && w > 0) { const sh = Math.max(1, Math.round(rug.height * w)); ctx.drawImage(rug, 0, rug.height - sh, rug.width, sh, x, edge, G.rw, G.rh * w); }
        if (w > 0 && w < 1) {                                // the weft: a gold thread carried across, one pass after another
          const pass = w * 34, f = pass % 1, back = Math.floor(pass) % 2, sx = back ? x + G.rw * (1 - f) : x + G.rw * f;
          ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(back ? x + G.rw : x, edge - 1); ctx.lineTo(sx, edge - 1); ctx.stroke(); flower(sx, edge - 1, 24, NAVY, pass * 2.5);
        }
      }

      function identity(u) {
        const k = ss(7.5, 8.05, u), out = 1 - ss(8.9, 9.1, u); if (k <= 0 || u > 9.7) return;
        const a = THEMES[th.from], b = THEMES[th.to], q = clamp(th.q * 2 - 0.4), colors = { ring: mix(a.ring, b.ring, q), star: mix(a.star, b.star, q) };
        const s = lerp(G.rw * 0.3 / 116, Math.min((G.small ? G.cy * 1.2 : H * 0.42) / 200, (G.small ? W * 0.78 : G.right * 0.66) / 364), k), y = G.cy - (100 - LY) * s * k;
        symbol(G.cx, y, s, 1, colors, ss(7.5, 7.56, u) * out, (1 - k) * -1.2566);
        const t = ss(7.8, 8.35, u);   // the name is written from right to left
        if (t > 0 && out > 0) { ctx.save(); at(G.cx, y, s); ctx.translate(-LX, -LY); ctx.beginPath(); ctx.rect(364.3 * (1 - t), 120, 364.3 * t + 1, 90); ctx.clip(); ctx.globalAlpha = out; ctx.fillStyle = colors.ring; ctx.fill(TYPE); ctx.restore(); }
      }

      function night(u) {
        flat(); ctx.fillStyle = '#1b1a2c'; ctx.fillRect(0, 0, W, H);
        if (photo) { const z = 1.1 - 0.1 * ss(8.9, 10, u), k = Math.max(W / photo.width, H / photo.height) * z, w = photo.width * k, h = photo.height * k; ctx.drawImage(photo, G.small ? (W - w) * 0.42 : (W - w) / 2, (H - h) * 0.5, w, h); }
        const g = G.small ? ctx.createLinearGradient(0, H * 0.45, 0, H * 0.8) : ctx.createLinearGradient(W * 0.45, 0, W * 0.85, 0);
        g.addColorStop(0, 'rgba(20,18,34,0)'); g.addColorStop(1, 'rgba(20,18,34,.78)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }

      function draw(u, now) {
        let moving = u < 1.5 || u > 9.6; ctx.save(); flat(); ctx.globalAlpha = 1;
        if (u < 3.6) { flat(); ctx.fillStyle = G.sky; ctx.fillRect(0, 0, W, H); sky(u, now); construction(u); }
        open(lin(2.95, 3.55, u), G.cx, G.cy, () => { ground(mix('#ffffff', '#f6f4ed', ss(4.7, 5.2, u)))(); });
        // the gold star is there from the first screen
        const k = lin(1.75, 2.6, u), beat = 1 + 0.07 * Math.sin(now / 700), small = lerp(G.small ? 40 : 58, 40, ss(0.5, 1.4, u)), halo = 1 - ss(0.4, 1.1, u);
        if (halo > 0) { at(G.cx, G.cy, (G.small ? 1.1 : 1.7) * (1 + 0.5 * (1 - halo)), now / 26000); ctx.translate(-50, -50); ctx.globalAlpha = 0.55 * halo; ctx.strokeStyle = GOLD; ctx.lineWidth = 0.6; ctx.stroke(CELL); ctx.globalAlpha = 1; flat(); }
        if (k < 0.3) { ctx.globalAlpha = 1 - ss(0, 0.3, k); flower(G.cx, G.cy, small * (halo ? 1 : beat), GOLD, u * 1.2566); ctx.globalAlpha = 1; }
        if (u < 3.5) { const m = ss(3.0, 3.42, u); symbol(lerp(G.cx, G.hx, m), G.cy, G.S * lerp(1, G.cell / 116 / G.S, m), k, { star: GOLD, ring: mix('#ffffff', NAVY, ss(2.98, 3.12, u)) }, 1 - ss(3.22, 3.45, u), ptr.tilt * (1 - m) + m * 1.2566); if (Math.abs(ptr.tilt - ptr.want) > 0.001) moving = true; }
        moving = pattern(u, now) || moving;
        const open3 = lin(7.4, 7.95, u);
        if (u > 7.35 && u < 9.75) {
          if (th.q < 1) moving = true;
          open(open3, G.cx, G.cy, () => { ground(THEMES[th.from].bg)(); open(th.q, G.cx, G.cy, ground(THEMES[th.to].bg)); });
        }
        identity(u); loom(u);   // the new symbol waits behind the rug and is uncovered as it slides away
        open(lin(8.95, 9.65, u), G.cx, G.cy, () => night(u));
        const shine = ss(9.6, 9.95, u); if (shine > 0) { ctx.globalAlpha = shine; flower(G.small ? W * 0.24 : W * 0.3, H * 0.17, (G.small ? 26 : 38) * beat * (2 - shine), GOLD, (1 - shine) * -2.5); ctx.globalAlpha = 1; }
        ctx.restore(); return moving;
      }

      /* ---- visitor */
      const ptr = { on: false, x: 0, y: 0, tilt: 0, want: 0 }, th = { from: 'gold', to: 'gold', q: 1 };
      const cellAt = (x, y) => cells.find((c) => !c.home && Math.hypot(c.x - x, c.y - y) < G.cell / 2);
      const place = (e) => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
      const patternLive = () => cur > 3.5 && cur < 4.7;
      stage.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        place(e); ptr.on = true; ptr.want = clamp((ptr.x - G.cx) / W, -0.5, 0.5) * 0.7; dirty = true;
        if (patternLive()) { const c = cellAt(ptr.x, ptr.y); if (c && c !== ptr.cell) { c.until = performance.now() + 1500; } ptr.cell = c; }
      });
      stage.addEventListener('pointerleave', () => { ptr.on = false; ptr.want = 0; ptr.cell = null; dirty = true; });
      cv.addEventListener('click', (e) => { place(e); if (patternLive()) { const c = cellAt(ptr.x, ptr.y); if (c) { c.star = !c.star; c.until = 0; dirty = true; } } });
      $('.st__sw', stage).addEventListener('click', (e) => {
        const b = e.target.closest('[data-th]'); if (!b || b.dataset.th === th.to) return;
        th.from = th.to; th.to = b.dataset.th; th.q = reduced ? 1 : 0; dirty = true;
        $$('[data-th]', stage).forEach((x) => x.setAttribute('aria-pressed', x === b)); tone();
      });
      nav.addEventListener('click', (e) => { const b = e.target.closest('[data-go-ch]'); if (b) scrollTo({ top: story.getBoundingClientRect().top + scrollY + CH[b.dataset.goCh].at * H, behavior: reduced ? 'auto' : 'smooth' }); });

      /* ---- scroll */
      const last = CH.length - 1;
      let cur = 0, goal = 0, dirty = true, raf = 0, shown = -1, was = 0, asked = false;
      const tone = () => { stage.dataset.tone = cur < 3.2 || cur > 9.3 || (cur > 7.65 && THEMES[th.to].dark) ? 'dark' : 'light'; stage.classList.toggle('is-gold', cur > 7.65 && cur < 9.3 && th.to === 'gold'); };
      function captions() {
        const n = CH.findIndex((c) => goal > c.on && goal < c.off);
        if (n !== shown) { panels.forEach((p, i) => p.classList.toggle('is-on', i === n)); shown = n; }
        let i = 0; while (i < last && goal >= CH[i + 1].at) i++;
        const f = i === last ? last : i + clamp((goal - CH[i].at) / (CH[i + 1].at - CH[i].at)), near = Math.round(f);
        nav.style.setProperty('--f', (f / last).toFixed(4));
        marks.forEach((m, j) => { if (j === near) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); m.classList.toggle('is-past', j <= f); });
        if (goal > 3 && !asked) { asked = true; const im = new Image(); im.onload = () => { photo = im; wake(); }; im.src = 'img/photos/desert.jpg'; }
      }
      function read() {
        const top = story.getBoundingClientRect().top; nav.classList.toggle('is-in', top < 2);
        goal = clamp(-top / H, 0, 10);
        if (reduced) { let i = last; while (i && goal < (CH[i - 1].at + CH[i].at) / 2) i--; goal = CH[i].at; }
        captions(); if (!raf) { was = 0; raf = requestAnimationFrame(frame); }
      }
      function frame(now) {
        const dt = was ? Math.min(50, now - was) : 16; was = now;
        const step = reduced ? 1 : 1 - Math.pow(0.86, dt / 16.7);
        cur = Math.abs(goal - cur) < 0.0008 ? goal : cur + (goal - cur) * step;
        ptr.tilt += (ptr.want - ptr.tilt) * step * 0.6; if (th.q < 1) th.q = Math.min(1, th.q + dt / 900);
        tone();
        const moving = draw(cur, reduced ? 0 : now) && !reduced, seen = story.getBoundingClientRect().bottom > 0;
        if (seen && (moving || cur !== goal || dirty || th.q < 1)) { dirty = false; raf = requestAnimationFrame(frame); } else raf = 0;
      }
      const wake = () => { dirty = true; if (!raf) { was = 0; raf = requestAnimationFrame(frame); } };
      ['pointermove', 'pointerleave', 'click'].forEach((t) => stage.addEventListener(t, wake));
      const size = new ResizeObserver(() => { measure(); read(); wake(); });
      size.observe(stage); addEventListener('scroll', read, { passive: true });
      measure(); read(); cur = goal;
      return () => { removeEventListener('scroll', read); size.disconnect(); cancelAnimationFrame(raf); raf = -1; };
    },
  });
})(window.App);
