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
    const pass = (a, r, horiz, mode) => {
      const out = new Uint8Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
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
    for (let k = 0; k < N; k++) if (near[k] && !m[k]) d[k * 4 + 3] = 0;
    ctx.putImageData(px, 0, 0);
    const cut = c.toDataURL('image/png');
    wrap.style.setProperty('--cut', `url(${cut})`);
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
