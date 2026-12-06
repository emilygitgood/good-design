/* 08 Is Iterative: each lego model lifts up when you hover over it.
   Boxes are [left, top, right, bottom] in pixels of the 2000 x 800 graphic. */
const LEGO_BOXES = [
  // the models
  [192, 628, 292, 732], [328, 522, 458, 616], [588, 385, 720, 497], [738, 592, 860, 688],
  [906, 40, 1052, 162], [1138, 104, 1290, 242], [1470, 46, 1645, 132], [1178, 274, 1344, 425],
  [1694, 382, 1892, 474], [944, 486, 1120, 604], [1310, 452, 1496, 568], [1562, 518, 1734, 654],
  [1192, 684, 1420, 794]
];

(() => {
  const wrap = document.getElementById('lifts');
  const W = 2000, H = 800;

  // cut the legos out of the white paper, so a lifted model is just its own shape (no white box)
  const src = new Image();
  src.onload = () => {
    const T0 = performance.now();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); ctx.drawImage(src, 0, 0, W, H);
    const px = ctx.getImageData(0, 0, W, H), d = px.data;
    for (let i = 0; i < d.length; i += 4) {
      const lo = Math.min(d[i], d[i + 1], d[i + 2]);
      d[i + 3] = lo > 236 ? 0 : lo > 212 ? Math.round((236 - lo) / 24 * 255) : 255;
    }
    // drop the thin black connecting lines: anything narrower than ~5px is erased,
    // then the solid lego shapes are grown back to their full size
    const N = W * H, solid = new Uint8Array(N);
    for (let k = 0; k < N; k++) solid[k] = d[k * 4 + 3] > 128 ? 1 : 0;
    // only the area around each model needs this, which keeps it quick (no stutter on page turns)
    const M = 14, RECTS = LEGO_BOXES.map(([l, t, r, b]) =>
      [Math.max(0, l - M), Math.max(0, t - M), Math.min(W, r + M), Math.min(H, b + M)]);
    const pass = (a, r, horiz, mode) => {
      const out = new Uint8Array(N);
      for (const [x0, y0, x1, y1] of RECTS) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        let hit = mode === 'all' ? 1 : 0;
        for (let s = -r; s <= r; s++) {
          const xx = horiz ? x + s : x, yy = horiz ? y : y + s;
          const v = xx < 0 || yy < 0 || xx >= W || yy >= H ? 0 : a[yy * W + xx];
          if (mode === 'all' && !v) { hit = 0; break; }
          if (mode === 'any' && v) { hit = 1; break; }
        }
        out[y * W + x] = hit;
      }
      return out;
    };
    let m = pass(pass(solid, 2, true, 'all'), 2, false, 'all');   // erode
    m = pass(pass(m, 4, true, 'any'), 4, false, 'any');            // grow back
    // only the thin bits that are dark ink are lines (the thin white window frames stay)
    const ink = new Uint8Array(N);
    for (let k = 0; k < N; k++) ink[k] = !m[k] && Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) < 120 ? 1 : 0;
    const near = pass(pass(ink, 2, true, 'any'), 2, false, 'any');  // plus the soft grey edge around each line
    const gone = new Uint8Array(N);
    for (let k = 0; k < N; k++) if (near[k] && !m[k]) { d[k * 4 + 3] = 0; gone[k] = 1; }

    // Each model becomes one solid silhouette: everything that isn't paper (the faint grey
    // edges of the white windows too), with any holes it closes around filled in. The lifted
    // piece is exactly that shape, and a slightly bigger white patch covers the spot it left.
    const box2d = (w, h) => {
      const grow = (a, r, keep) => {        // keep='any' grows a shape, 'all' shrinks it
        let cur = a;
        for (const horiz of [true, false]) {
          const out = new Uint8Array(w * h);
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            let hit = keep === 'all' ? 1 : 0;
            for (let s = -r; s <= r; s++) {
              const xx = horiz ? x + s : x, yy = horiz ? y : y + s;
              const v = xx < 0 || yy < 0 || xx >= w || yy >= h ? (keep === 'all' ? 1 : 0) : cur[yy * w + xx];
              if (keep === 'all' && !v) { hit = 0; break; }
              if (keep === 'any' && v) { hit = 1; break; }
            }
            out[y * w + x] = hit;
          }
          cur = out;
        }
        return cur;
      };
      return grow;
    };
    const pieceData = ctx.createImageData(W, H), pd = pieceData.data;
    const patchData = ctx.createImageData(W, H), qd = patchData.data;
    LEGO_BOXES.forEach(([l, t, r, b]) => {
      const w = r - l, h = b - t, n = w * h, grow = box2d(w, h);
      const at = i => (t + Math.floor(i / w)) * W + l + (i % w);
      const s0 = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const k = at(i);
        s0[i] = !gone[k] && Math.min(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) < 246 ? 1 : 0;
      }
      // close small gaps, then fill whatever the outline surrounds
      const thick = grow(s0, 2, 'any'), outside = new Uint8Array(n), st = [];
      for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
      while (st.length) {
        const i = st.pop();
        if (outside[i] || thick[i]) continue;
        outside[i] = 1;
        const x = i % w;
        if (x > 0) st.push(i - 1);
        if (x < w - 1) st.push(i + 1);
        if (i >= w) st.push(i - w);
        if (i < n - w) st.push(i + w);
      }
      const inside = new Uint8Array(n);
      for (let i = 0; i < n; i++) inside[i] = outside[i] ? 0 : 1;
      const shape = grow(inside, 2, 'all');
      for (let i = 0; i < n; i++) if (s0[i] && thick[i] && !outside[i]) shape[i] = 1;
      // drop loose specks: keep only pieces of the shape bigger than 80 pixels
      const seen = new Uint8Array(n);
      for (let i0 = 0; i0 < n; i0++) {
        if (seen[i0] || !shape[i0]) continue;
        const part = [], q = [i0]; seen[i0] = 1;
        while (q.length) {
          const i = q.pop(); part.push(i);
          const x = i % w;
          for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
            if (j < 0 || j >= n || seen[j] || !shape[j]) continue;
            seen[j] = 1; q.push(j);
          }
        }
        if (part.length < 80) part.forEach(i => { shape[i] = 0; });
      }
      const cover = grow(shape, 3, 'any');
      for (let i = 0; i < n; i++) {
        const k = at(i) * 4;
        if (shape[i]) { pd[k] = d[k]; pd[k + 1] = d[k + 1]; pd[k + 2] = d[k + 2]; pd[k + 3] = 255; }
        if (cover[i]) { qd[k] = qd[k + 1] = qd[k + 2] = 255; qd[k + 3] = 255; }
      }
    });
    const toURL = data => { ctx.clearRect(0, 0, W, H); ctx.putImageData(data, 0, 0); return c.toDataURL('image/png'); };
    const cut = toURL(pieceData), patch = toURL(patchData);
    window.__cutMs = performance.now() - T0;
    wrap.style.setProperty('--cut', `url(${cut})`);
    wrap.style.setProperty('--patch', `url(${patch})`);
    wrap.classList.add('cut');
  };
  src.src = 'images/iterative.jpg';

  LEGO_BOXES.forEach(([l, t, r, b], i) => {
    const w = r - l, h = b - t;
    const d = document.createElement('div');
    d.className = 'lift';
    Object.assign(d.style, { left: l / W * 100 + '%', top: t / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' });
    d.style.setProperty('--tilt', (i % 2 ? 3 : -3) + 'deg');
    // show just this box's part of the graphic
    d.style.setProperty('--bs', `${W / w * 100}% ${H / h * 100}%`);
    d.style.setProperty('--bp', `${l / (W - w) * 100}% ${t / (H - h) * 100}%`);
    const patch = document.createElement('div');
    patch.className = 'patch';
    const piece = document.createElement('div');
    piece.className = 'piece';
    d.append(patch, piece);
    wrap.appendChild(d);
  });
})();
