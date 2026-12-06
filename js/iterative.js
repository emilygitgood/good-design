/* 08 Is Iterative: each lego model (and letter) lifts up when you hover over it.
   Boxes are [left, top, right, bottom] in pixels of the 2000 x 800 graphic. */
const LEGO_BOXES = [
  // the models
  [192, 628, 292, 732], [328, 522, 458, 616], [588, 385, 720, 497], [738, 592, 860, 688],
  [906, 40, 1052, 162], [1138, 104, 1290, 242], [1470, 46, 1645, 132], [1178, 274, 1344, 425],
  [1694, 382, 1892, 474], [944, 486, 1120, 604], [1310, 452, 1496, 568], [1562, 518, 1734, 654],
  [1192, 684, 1420, 794],
  // the letters of "Is iterative"
  [76, 46, 172, 183], [194, 56, 274, 177], [48, 248, 76, 342], [84, 218, 140, 338], [184, 226, 264, 342],
  [284, 240, 356, 342], [356, 230, 438, 348], [452, 208, 550, 356], [566, 218, 606, 358], [624, 242, 732, 346], [742, 206, 840, 354]
];

(() => {
  const wrap = document.getElementById('lifts');
  const W = 2000, H = 800;
  LEGO_BOXES.forEach(([l, t, r, b], i) => {
    const w = r - l, h = b - t;
    const d = document.createElement('div');
    d.className = 'lift';
    Object.assign(d.style, { left: l / W * 100 + '%', top: t / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' });
    d.style.setProperty('--tilt', (i % 2 ? 3 : -3) + 'deg');
    const piece = document.createElement('div');
    piece.className = 'piece';
    // show just this box's part of the graphic
    piece.style.backgroundSize = `${W / w * 100}% ${H / h * 100}%`;
    piece.style.backgroundPosition = `${l / (W - w) * 100}% ${t / (H - h) * 100}%`;
    const patch = document.createElement('div');
    patch.className = 'patch';
    d.append(patch, piece);
    wrap.appendChild(d);
  });
})();
