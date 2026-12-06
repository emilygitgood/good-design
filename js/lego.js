/* 08 Is Iterative, part two: a little brick builder.
   Drag bricks out of the tray, drop them back to remove, double-click to flip. */
(() => {
  const svg = document.getElementById('lego');
  const U = 20, H = 24, STEP = 8;      // one stud wide, one brick tall, snap height (a plate)
  const TRAY_W = 250;

  const COLORS = ['#d9262c', '#f5c518', '#8cc63e', '#f58a1f', '#1f4fa3', '#2fa8e0', '#1b2547', '#f1f1ef'];
  let color = COLORS[0];

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v + amt * (amt < 0 ? v : 255 - v))));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function studs(g, n, c, startX = 0) {
    for (let i = 0; i < n; i++) {
      svgEl('rect', { x: startX + i * U + 4, y: -4.5, width: 12, height: 5, rx: 1, fill: c, stroke: shade(c, -.3), 'stroke-width': 1 }, g);
    }
  }
  const body = (g, d, c) => svgEl('path', { d, fill: c, stroke: shade(c, -.3), 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
  const shine = (g, w) => svgEl('path', { d: `M2 2.5 H${w - 2}`, stroke: '#fff', 'stroke-opacity': .45, 'stroke-width': 1.5 }, g);

  const SHAPES = {
    b1: { w: 1, h: H, draw: (g, c) => { body(g, `M0 0 H${U} V${H} H0 Z`, c); shine(g, U); studs(g, 1, c); } },
    b2: { w: 2, h: H, draw: (g, c) => { body(g, `M0 0 H${2 * U} V${H} H0 Z`, c); shine(g, 2 * U); studs(g, 2, c); } },
    b3: { w: 3, h: H, draw: (g, c) => { body(g, `M0 0 H${3 * U} V${H} H0 Z`, c); shine(g, 3 * U); studs(g, 3, c); } },
    b4: { w: 4, h: H, draw: (g, c) => { body(g, `M0 0 H${4 * U} V${H} H0 Z`, c); shine(g, 4 * U); studs(g, 4, c); } },
    b6: { w: 6, h: H, draw: (g, c) => { body(g, `M0 0 H${6 * U} V${H} H0 Z`, c); shine(g, 6 * U); studs(g, 6, c); } },
    p2: { w: 2, h: 8, draw: (g, c) => { body(g, `M0 0 H${2 * U} V8 H0 Z`, c); studs(g, 2, c); } },
    p4: { w: 4, h: 8, draw: (g, c) => { body(g, `M0 0 H${4 * U} V8 H0 Z`, c); studs(g, 4, c); } },
    arch: { w: 3, h: H, draw: (g, c) => { body(g, `M0 0 H60 V24 H48 V20 A18 14 0 0 0 12 20 V24 H0 Z`, c); shine(g, 60); studs(g, 3, c); } },
    slope: { w: 3, h: H, draw: (g, c) => { body(g, `M0 0 H20 C38 0 56 8 60 19 V24 H0 Z`, c); studs(g, 1, c); } },
    window: { w: 2, h: 3 * H, draw: (g, c) => {
      body(g, `M0 0 H40 V72 H0 Z M6 8 V64 H34 V8 Z`, c);
      svgEl('rect', { x: 6, y: 8, width: 28, height: 56, fill: '#cfe9f7', 'fill-opacity': .55 }, g);
      studs(g, 2, c);
    } }
  };

  // ---------- tray ----------
  svgEl('rect', { x: 0, y: 0, width: 1000, height: 400, fill: '#fff' }, svg);
  const tray = svgEl('rect', { x: 0, y: 0, width: TRAY_W, height: 400, class: 'tray', fill: '#f6f5f2' }, svg);
  const title = svgEl('text', { x: 24, y: 46, 'font-size': 26, 'font-weight': 700, 'font-style': 'oblique', 'font-family': 'Helvetica Neue, Helvetica, Arial, sans-serif' }, svg);
  title.textContent = 'YOUR TURN';
  const sub = svgEl('text', { x: 24, y: 66, 'font-size': 12, fill: '#444', 'font-family': 'Helvetica Neue, Helvetica, Arial, sans-serif' }, svg);
  sub.textContent = 'Build your own iteration.';
  ['Drop a brick back here to remove it.', 'Double-click a brick to flip it.'].forEach((line, i) => {
    const t = svgEl('text', { x: 24, y: 378 + i * 13, 'font-size': 10.5, fill: '#777', 'font-family': 'Helvetica Neue, Helvetica, Arial, sans-serif' }, svg);
    t.textContent = line;
  });

  // a dotted baseplate to build on
  const defs = svgEl('defs', {}, svg);
  const pat = svgEl('pattern', { id: 'dots', width: U, height: H, patternUnits: 'userSpaceOnUse' }, defs);
  svgEl('circle', { cx: U / 2, cy: H / 2, r: 1, fill: '#e1ded8' }, pat);
  svgEl('rect', { x: TRAY_W, y: 0, width: 1000 - TRAY_W, height: 400, fill: 'url(#dots)', 'data-ui': 1 }, svg);

  const swatchLayer = svgEl('g', {}, svg);
  COLORS.forEach((c, i) => {
    const s = svgEl('circle', { cx: 33 + i * 26, cy: 94, r: 9, fill: c, stroke: c === '#f1f1ef' ? '#ccc' : 'none', class: 'swatch' + (i === 0 ? ' on' : '') }, swatchLayer);
    s.addEventListener('click', () => {
      color = c;
      swatchLayer.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === s));
      drawTray();
    });
  });

  const TRAY_SPOTS = [
    ['b1', 24, 140], ['b2', 64, 140], ['b4', 126, 140],
    ['b3', 24, 192], ['b6', 104, 192],
    ['arch', 24, 244], ['slope', 104, 244], ['p2', 184, 260],
    ['window', 24, 282], ['p4', 104, 316]
  ];
  const trayLayer = svgEl('g', {}, svg);
  function drawTray() {
    trayLayer.innerHTML = '';
    TRAY_SPOTS.forEach(([type, x, y]) => {
      const g = svgEl('g', { transform: `translate(${x} ${y})`, class: 'brick' }, trayLayer);
      SHAPES[type].draw(g, color);
      g.addEventListener('pointerdown', e => {
        const b = addBrick(type, color, x, y, false);
        startDrag(b, e);
      });
    });
  }

  // ---------- bricks ----------
  const bricksLayer = svgEl('g', {}, svg);
  const bricks = [];

  function place(b) {
    const w = SHAPES[b.type].w * U;
    b.g.setAttribute('transform', `translate(${b.x} ${b.y})` + (b.flip ? ` translate(${w} 0) scale(-1 1)` : ''));
  }

  function addBrick(type, c, x, y, flip) {
    const g = svgEl('g', { class: 'brick' }, bricksLayer);
    SHAPES[type].draw(g, c);
    const b = { type, c, x, y, flip, g };
    bricks.push(b);
    place(b);
    // double-click to flip (watched for by hand: the browser's own double-click gets lost while dragging)
    g.addEventListener('pointerdown', e => {
      const now = performance.now();
      if (now - (b.lastDown || 0) < 380) { b.flip = !b.flip; place(b); b.lastDown = 0; e.preventDefault(); return; }
      b.lastDown = now;
      startDrag(b, e);
    });
    return b;
  }

  function removeBrick(b) {
    b.g.remove();
    bricks.splice(bricks.indexOf(b), 1);
  }

  // would brick b, moved to height y, overlap any other brick?
  function collides(b, y) {
    const w = SHAPES[b.type].w * U, h = SHAPES[b.type].h;
    return bricks.some(o => o !== b &&
      b.x < o.x + SHAPES[o.type].w * U && b.x + w > o.x &&
      y < o.y + SHAPES[o.type].h && y + h > o.y);
  }

  function startDrag(b, e) {
    e.preventDefault();
    const pt = svgPoint(svg, e);
    const off = { x: pt.x - b.x, y: pt.y - b.y };
    const w = SHAPES[b.type].w * U;
    if (bricksLayer.lastChild !== b.g) bricksLayer.appendChild(b.g);
    b.g.classList.add('dragging');
    svg.setPointerCapture(e.pointerId);

    const move = ev => {
      const p = svgPoint(svg, ev);
      b.x = p.x - off.x; b.y = p.y - off.y;
      place(b);
      const overTray = b.x + w / 2 < TRAY_W;
      tray.classList.toggle('trash', overTray);
      tray.setAttribute('fill', overTray ? '#fde4e5' : '#f6f5f2');
    };
    const up = () => {
      svg.removeEventListener('pointermove', move);
      svg.removeEventListener('pointerup', up);
      svg.removeEventListener('pointercancel', up);
      b.g.classList.remove('dragging');
      tray.classList.remove('trash');
      tray.setAttribute('fill', '#f6f5f2');
      if (b.x + w / 2 < TRAY_W) { removeBrick(b); return; }
      // snap to the stud grid
      b.x = Math.max(260, Math.min(1000 - w, Math.round(b.x / U) * U));
      const h = SHAPES[b.type].h;
      b.y = Math.max(8, Math.min(400 - h, Math.round(b.y / STEP) * STEP));
      // click onto a neighbouring brick: sit on top of it or tuck underneath it
      let best = null, bestD = 16;
      bricks.forEach(o => {
        if (o === b) return;
        const ow = SHAPES[o.type].w * U, oh = SHAPES[o.type].h;
        if (b.x + w <= o.x || b.x >= o.x + ow) return;   // no horizontal overlap
        [o.y - h, o.y + oh].forEach(y => {
          const d = Math.abs(y - b.y);
          if (d < bestD && !collides(b, y)) { bestD = d; best = y; }
        });
      });
      if (best !== null) b.y = Math.max(8, Math.min(400 - h, best));
      place(b);
    };
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
  }

  // a starting iteration, loosely based on the models in the book
  function starter() {
    [['p4', '#1f4fa3', 620, 152, false], ['b2', '#1b2547', 660, 168, false], ['slope', '#2fa8e0', 600, 168, true],
     ['b2', '#8cc63e', 620, 192, false], ['window', '#f1f1ef', 580, 192, false], ['b1', '#f5c518', 660, 192, false],
     ['arch', '#d9262c', 620, 216, false], ['b2', '#f58a1f', 560, 264, false], ['b2', '#1b2547', 680, 216, false]]
      .forEach(a => addBrick(...a));
  }

  document.getElementById('legoClear').addEventListener('click', () => [...bricks].forEach(removeBrick));

  // download the build area as a PNG
  document.getElementById('legoSave').addEventListener('click', () => {
    const clone = svg.cloneNode(true);
    clone.setAttribute('viewBox', `${TRAY_W} 0 ${1000 - TRAY_W} 400`);
    clone.setAttribute('width', 1500); clone.setAttribute('height', 800);
    const data = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1500; c.height = 800;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = 'my-iteration.png';
      a.href = c.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
  });

  drawTray();
  starter();
})();
