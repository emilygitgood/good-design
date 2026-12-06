/* =========================================================
   Front cover: a paper wheel (a "volvelle"). Ten pictures sit
   on the bottom disc, one per principle; the white top disc has
   a window cut in it. Spin the top disc to peek at each one.
   The pictures and links come from the list in index.html.
   ========================================================= */
(() => {
  const wheel = document.getElementById('wheel');
  const list = document.getElementById('wheelList');
  if (!wheel || !list) return;
  const items = [...list.querySelectorAll('a')];
  const N = items.length, STEP = 360 / N;
  const R_IN = 79, R_OUT = 98;            // the picture disc, and the grey ring around it
  const numEl = document.getElementById('wheelNum');
  const nameEl = document.getElementById('wheelName');
  const cover = document.getElementById('cover');

  const pt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
  const wedge = (r, a0, a1) => {
    const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1);
    return `M0 0 L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
  };

  const svg = svgEl('svg', { viewBox: '-100 -100 200 200', 'aria-hidden': 'true' });
  const defs = svgEl('defs', {}, svg);
  // the brass pin
  defs.innerHTML = `
    <radialGradient id="pinGold" cx="38%" cy="34%" r="70%">
      <stop offset="0" stop-color="#fff6d8"/><stop offset=".28" stop-color="#e2c272"/>
      <stop offset=".7" stop-color="#a9832e"/><stop offset="1" stop-color="#6e5316"/>
    </radialGradient>
    <filter id="lidShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy=".8" stdDeviation="1.1" flood-opacity=".22"/>
    </filter>
    <pattern id="pencils" patternUnits="userSpaceOnUse" width="64" height="7">
      <image href="images/pencil-side.png" x="0" y="1" width="62" height="3.4" preserveAspectRatio="none"/>
    </pattern>`;

  // the grey ring, with a number for each principle
  svgEl('circle', { r: R_OUT, fill: '#f26a21' }, svg);
  const nums = items.map((a, k) => {
    const [x, y] = pt((R_IN + R_OUT) / 2, k * STEP);
    const t = svgEl('text', { x: x.toFixed(2), y: y.toFixed(2), class: 'ring-num' }, svg);
    t.textContent = String(k + 1).padStart(2, '0');
    t.addEventListener('click', () => { stopAuto(); goTo(k); });
    return t;
  });
  for (let k = 0; k < N; k++) {
    const [x0, y0] = pt(R_IN, (k + .5) * STEP), [x1, y1] = pt(R_OUT, (k + .5) * STEP);
    svgEl('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: 'rgba(255,255,255,.45)', 'stroke-width': .5 }, svg);
  }

  // the bottom disc: one picture in each slice, standing upright
  const pics = svgEl('g', { class: 'peek' }, svg);
  items.forEach((a, k) => {
    const id = 'wheelSlice' + k;
    const clip = svgEl('clipPath', { id }, defs);
    svgEl('path', { d: wedge(R_IN, (k - .5) * STEP - .4, (k + .5) * STEP + .4) }, clip);
    const g = svgEl('g', { 'clip-path': `url(#${id})` }, pics);
    const [cx, cy] = pt(R_IN * .56, k * STEP);
    const S = 96;
    svgEl('rect', { x: cx - S / 2, y: cy - S / 2, width: S, height: S, fill: a.dataset.bg || '#ddd' }, g);
    if (a.dataset.pattern) {
      svgEl('rect', { x: cx - S / 2, y: cy - S / 2, width: S, height: S, fill: `url(#${a.dataset.pattern})` }, g);
    } else {
      svgEl('image', {
        href: a.dataset.img, x: cx - S / 2, y: cy - S / 2, width: S, height: S,
        preserveAspectRatio: (a.dataset.align || 'xMidYMid') + (a.dataset.fit === 'contain' ? ' meet' : ' slice')
      }, g);
    }
  });

  // the white top disc, with the window cut out of it (it turns; everything above stays still)
  const lid = svgEl('g', { class: 'lid' }, svg);
  svgEl('circle', { r: 90, fill: 'none' }, lid);   // keeps the lid's box centred on the pin, so it turns around it
  const [wx0, wy0] = pt(R_IN + .2, -STEP / 2), [wx1, wy1] = pt(R_IN + .2, STEP / 2);
  svgEl('path', {
    d: `M0 ${-R_IN - .6} A${R_IN + .6} ${R_IN + .6} 0 1 1 0 ${R_IN + .6} A${R_IN + .6} ${R_IN + .6} 0 1 1 0 ${-R_IN - .6} Z ` +
       `M0 0 L${wx1.toFixed(2)} ${wy1.toFixed(2)} A${R_IN + .2} ${R_IN + .2} 0 0 0 ${wx0.toFixed(2)} ${wy0.toFixed(2)} Z`,
    fill: '#fff', 'fill-rule': 'evenodd', filter: 'url(#lidShadow)'
  }, lid);
  // words printed on the top disc, running round from the window
  const [tx0, ty0] = pt(70, STEP / 2 + 6), [tx1, ty1] = pt(70, 360 - STEP / 2 - 6);
  svgEl('path', { id: 'lidArc', d: `M${tx0.toFixed(2)} ${ty0.toFixed(2)} A70 70 0 1 1 ${tx1.toFixed(2)} ${ty1.toFixed(2)}`, fill: 'none' }, defs);
  const words = svgEl('text', { class: 'lid-words' }, lid);
  const tp = svgEl('textPath', { href: '#lidArc' }, words);
  tp.textContent = 'Good design \u00b7 an interactive book of ten principles \u00b7 by Emily Zhou \u00b7 spin me \u21bb';
  // a little tab on the rim to grab
  svgEl('path', { d: `M-7 ${-R_IN - .4} Q0 ${-R_IN - 6} 7 ${-R_IN - .4} Z`, fill: '#fff' }, lid);

  // the pin through the middle
  svgEl('circle', { r: 6.2, fill: '#000', opacity: .18, cy: .9 }, svg);
  svgEl('circle', { r: 5.6, fill: 'url(#pinGold)', stroke: '#7a5c18', 'stroke-width': .4 }, svg);
  svgEl('circle', { r: 1.4, cx: -1.6, cy: -1.8, fill: '#fffbe9', opacity: .8 }, svg);
  wheel.appendChild(svg);

  /* ---------- turning it ---------- */
  let angle = 0, current = -1;
  const setAngle = (a, snap) => {
    angle = a;
    lid.classList.toggle('snap', !!snap);
    lid.style.transform = `rotate(${a}deg)`;
    const k = ((Math.round(a / STEP) % N) + N) % N;
    if (k !== current) {
      current = k;
      nums.forEach((t, i) => t.classList.toggle('on', i === k));
      numEl.textContent = String(k + 1).padStart(2, '0');
      nameEl.textContent = items[k].textContent;
      nameEl.setAttribute('href', items[k].getAttribute('href'));
    }
  };
  // the shortest way round to slice k
  const goTo = k => {
    let d = (k * STEP - angle) % 360;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    setAngle(angle + d, true);
  };
  setAngle(0);

  const angleAt = e => {
    const r = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  let drag = null;
  wheel.addEventListener('pointerdown', e => {
    stopAuto();
    drag = { a: angleAt(e), start: angle, x: e.clientX, y: e.clientY, moved: false };
    wheel.setPointerCapture(e.pointerId);
    wheel.classList.add('dragging');
  });
  wheel.addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
    let d = angleAt(e) - drag.a;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.a += d; drag.start += d;
    setAngle(drag.start);
  });
  const end = e => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    wheel.classList.remove('dragging');
    if (moved) { setAngle(Math.round(angle / STEP) * STEP, true); return; }
    // a tap: in the window it opens that page; anywhere else it turns the window there
    const r = wheel.getBoundingClientRect();
    const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / (r.width / 2) * 100;
    if (dist > R_OUT || dist < 7) return;
    const tapped = ((Math.round((angleAt(e) + 90) / STEP) % N) + N) % N;
    if (tapped === current && dist < R_IN) nameEl.click();
    else goTo(tapped);
  };
  wheel.addEventListener('pointerup', end);
  wheel.addEventListener('pointercancel', () => { drag = null; wheel.classList.remove('dragging'); setAngle(Math.round(angle / STEP) * STEP, true); });

  // keyboard: the arrow keys turn the book's pages, so use the wheel's number buttons instead
  // until someone touches it, the wheel turns on its own every few seconds
  let auto = null;
  function stopAuto() { clearInterval(auto); auto = null; }
  function startAuto() {
    stopAuto();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    auto = setInterval(() => {
      if (!cover.classList.contains('is-current') && !Book.isStacked()) return;
      goTo((current + 1) % N);
    }, 2600);
  }
  let touched = false;
  wheel.addEventListener('pointerdown', () => { touched = true; });
  document.addEventListener('pageshow:cover', () => { if (!touched) startAuto(); });
  startAuto();
})();
