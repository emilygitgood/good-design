/* 07 Problem-Solves: a 12-piece jigsaw of the dog photo.
   Solve it and the dog's face does laps around the page. */
const PUZZLE = {
  image: 'images/dog.jpg', imageW: 1600, imageH: 903,
  face: 'images/dog-face.jpg',
  cols: 4, rows: 3,
  solvedText: 'Problem solved!'   // e.g. 'Problem solved! Say hi to ___.'
};

(() => {
  const svg = document.getElementById('puzzle');
  const orbit = document.getElementById('orbit');
  const hint = document.getElementById('puzzleHint');
  const hintStart = hint.textContent;
  const { cols, rows } = PUZZLE;

  // the board (where the finished picture goes)
  const bw = 430, bh = bw * PUZZLE.imageH / PUZZLE.imageW;
  const bx = 535, by = (400 - bh) / 2 + 8;
  const pw = bw / cols, ph = bh / rows;
  const K = Math.min(pw, ph); // size of the tabs

  let pieces = [], placed = 0;

  // One edge of a piece, with a tab (s=1), a slot (s=-1) or flat (s=0)
  const TAB = [[.35, 0], [.37, 0, .40, -.02, .38, -.08], [.34, -.18, .40, -.25, .5, -.25], [.60, -.25, .66, -.18, .62, -.08], [.60, -.02, .63, 0, .65, 0]];
  function edge(px, py, dx, dy, ox, oy, L, s) {
    const end = `L${(px + dx * L).toFixed(2)} ${(py + dy * L).toFixed(2)}`;
    if (!s) return end;
    const map = (u, v) => {
      const along = L / 2 + (u - .5) * K * 1.6, out = -v * K * s;
      return `${(px + dx * along + ox * out).toFixed(2)} ${(py + dy * along + oy * out).toFixed(2)}`;
    };
    let d = `L${map(...TAB[0])}`;
    for (let k = 1; k < TAB.length; k++) {
      const t = TAB[k];
      d += ` C${map(t[0], t[1])} ${map(t[2], t[3])} ${map(t[4], t[5])}`;
    }
    return d + ' ' + end;
  }

  function piecePath(top, right, bottom, left) {
    return `M0 0 ${edge(0, 0, 1, 0, 0, -1, pw, top)} ${edge(pw, 0, 0, 1, 1, 0, ph, right)} ` +
           `${edge(pw, ph, -1, 0, 0, 1, pw, bottom)} ${edge(0, ph, 0, -1, -1, 0, ph, left)} Z`;
  }

  function build() {
    svg.innerHTML = '';
    svg.classList.remove('solved');
    orbit.innerHTML = '';
    hint.textContent = hintStart;
    pieces = []; placed = 0;

    // random tabs, shared between neighbouring pieces
    const H = [...Array(rows)].map(() => [...Array(cols)].map(() => Math.random() < .5 ? 1 : -1));
    const V = [...Array(rows)].map(() => [...Array(cols)].map(() => Math.random() < .5 ? 1 : -1));

    svgEl('rect', { x: bx, y: by, width: bw, height: bh, class: 'board' }, svg);
    const ghosts = svgEl('g', {}, svg);

    const order = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) order.push([r, c]);

    order.forEach(([r, c], i) => {
      const top = r === 0 ? 0 : -H[r][c];
      const bottom = r === rows - 1 ? 0 : H[r + 1][c];
      const left = c === 0 ? 0 : -V[r][c];
      const right = c === cols - 1 ? 0 : V[r][c + 1];
      const d = piecePath(top, right, bottom, left);
      const tx = bx + c * pw, ty = by + r * ph;

      svgEl('path', { d, class: 'ghost', transform: `translate(${tx} ${ty})` }, ghosts);

      const g = svgEl('g', { class: 'piece' });
      const clip = svgEl('clipPath', { id: 'pc' + i }, g);
      svgEl('path', { d }, clip);
      svgEl('image', { href: PUZZLE.image, x: -c * pw, y: -r * ph, width: bw, height: bh, 'clip-path': `url(#pc${i})`, preserveAspectRatio: 'none' }, g);
      svgEl('path', { d, class: 'edge' }, g);
      pieces.push({ g, tx, ty, x: 0, y: 0, done: false });
    });

    // scatter the pieces in a pile on the left, below the words
    pieces.sort(() => Math.random() - .5).forEach((p, k) => {
      const col = k % 4, row = Math.floor(k / 4);
      p.x = 28 + col * 116 + (Math.random() - .5) * 24;
      p.y = 184 + row * 60 + (Math.random() - .5) * 12;
      move(p);
      svg.appendChild(p.g);
      drag(p);
    });
  }

  const move = p => p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);

  function drag(p) {
    let start = null;
    p.g.addEventListener('pointerdown', e => {
      if (p.done) return;
      const pt = svgPoint(svg, e);
      start = { dx: pt.x - p.x, dy: pt.y - p.y };
      svg.appendChild(p.g); // bring to front (before capturing: moving it would drop the capture)
      p.g.setPointerCapture(e.pointerId);
      p.g.classList.add('dragging');
    });
    p.g.addEventListener('pointermove', e => {
      if (!start) return;
      const pt = svgPoint(svg, e);
      p.x = Math.max(-40, Math.min(960, pt.x - start.dx));
      p.y = Math.max(-30, Math.min(370, pt.y - start.dy));
      move(p);
    });
    const end = () => {
      if (!start) return;
      start = null;
      p.g.classList.remove('dragging');
      if (Math.hypot(p.x - p.tx, p.y - p.ty) < 22) {
        p.x = p.tx; p.y = p.ty; move(p);
        p.done = true; p.g.classList.add('placed');
        // placed pieces sit underneath loose ones
        svg.insertBefore(p.g, svg.querySelector('.piece:not(.placed)'));
        placed++;
        if (placed === pieces.length) solved();
        else hint.textContent = `${placed} of ${pieces.length}… keep going!`;
      }
    };
    p.g.addEventListener('pointerup', end);
    p.g.addEventListener('pointercancel', end);
  }

  function solved() {
    svg.classList.add('solved');
    hint.textContent = PUZZLE.solvedText;
    Confetti.fromElement(svg, 140, .9);

    // the dog's face goes round and round the page
    const box = orbit.getBoundingClientRect();
    const n = 8, faces = [];
    for (let k = 0; k < n; k++) {
      const img = document.createElement('img');
      img.src = PUZZLE.face; img.alt = '';
      orbit.appendChild(img);
      faces.push(img);
    }
    const size = faces[0].getBoundingClientRect().width || box.width * .07;
    const cx = box.width / 2, cy = box.height / 2;
    const rx = box.width * .42, ry = box.height * .34;
    const t0 = performance.now(), dur = 5200;
    (function frame(now) {
      const t = Math.min(1, (now - t0) / dur);
      faces.forEach((img, k) => {
        const a = (k / n) * Math.PI * 2 + t * Math.PI * 4 - Math.PI / 2;
        const grow = Math.min(1, t * 6);
        const shrink = k === 0 ? 1 : 1 - Math.max(0, (t - .82) / .18);
        // the first face settles under the words at the end
        const settle = k === 0 ? Math.max(0, (t - .82) / .18) : 0;
        let x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const bxC = box.width * .2, byC = box.height * .66; // where it lands: under the words
        x += (bxC - x) * settle; y += (byC - y) * settle;
        const s = grow * shrink * (1 + settle * 1.2);
        img.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${s}) rotate(${t * 720 * (1 - settle)}deg)`;
        img.style.opacity = shrink;
      });
      if (t < 1) requestAnimationFrame(frame);
      else faces.slice(1).forEach(f => f.remove());
    })(t0);
  }

  document.getElementById('puzzleReset').addEventListener('click', build);
  const img = new Image();
  img.onload = build; img.onerror = build;
  img.src = PUZZLE.image;
})();
