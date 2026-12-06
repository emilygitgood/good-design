/* 07 Problem-Solves: a framed jigsaw of the dog with a few pieces missing.
   Drag the loose pieces back into the hole; then her head takes a lap around the page. */
const PUZZLE = {
  image: 'images/dog.jpg', imageW: 1600, imageH: 903,
  face: 'images/dog-face.png',
  cols: 8, rows: 5,
  missing: [[1, 5], [2, 4], [2, 5], [2, 6], [3, 5]],  // [row, column] of the pieces that start loose
  solvedText: 'Problem solved! Say hi to Millie.'
};

(() => {
  const svg = document.getElementById('puzzle');
  const orbit = document.getElementById('orbit');
  const hint = document.getElementById('puzzleHint');
  const hintStart = hint.textContent;
  const { cols, rows } = PUZZLE;

  // the framed photo on the left page
  const fw = 360, fh = fw * PUZZLE.imageH / PUZZLE.imageW;
  const fx = 35, fy = 162;   // sits one gap below the title
  const pw = fw / cols, ph = fh / rows;
  const K = Math.min(pw, ph);

  let loose = [], placed = 0;
  const isMissing = (r, c) => PUZZLE.missing.some(([mr, mc]) => mr === r && mc === c);

  // one edge of a piece: tab out (s=1), slot in (s=-1) or flat (s=0)
  const TAB = [[.35, 0], [.37, 0, .40, -.02, .38, -.08], [.34, -.18, .40, -.25, .5, -.25], [.60, -.25, .66, -.18, .62, -.08], [.60, -.02, .63, 0, .65, 0]];
  function edge(px, py, dx, dy, ox, oy, L, s) {
    const end = `L${(px + dx * L).toFixed(2)} ${(py + dy * L).toFixed(2)}`;
    if (!s) return end;
    const map = (u, v) => {
      const along = L / 2 + (u - .5) * K * 1.6, out = -v * K * s;
      return `${(px + dx * along + ox * out).toFixed(2)} ${(py + dy * along + oy * out).toFixed(2)}`;
    };
    let d = `L${map(...TAB[0])}`;
    for (let k = 1; k < TAB.length; k++) { const t = TAB[k]; d += ` C${map(t[0], t[1])} ${map(t[2], t[3])} ${map(t[4], t[5])}`; }
    return d + ' ' + end;
  }
  const piecePath = (t, r, b, l) =>
    `M0 0 ${edge(0, 0, 1, 0, 0, -1, pw, t)} ${edge(pw, 0, 0, 1, 1, 0, ph, r)} ${edge(pw, ph, -1, 0, 0, 1, pw, b)} ${edge(0, ph, 0, -1, -1, 0, ph, l)} Z`;

  function build() {
    svg.innerHTML = '';
    svg.classList.remove('solved');
    orbit.innerHTML = '';
    hint.textContent = hintStart;
    loose = []; placed = 0;

    const H = [...Array(rows)].map(() => [...Array(cols)].map(() => Math.random() < .5 ? 1 : -1));
    const V = [...Array(rows)].map(() => [...Array(cols)].map(() => Math.random() < .5 ? 1 : -1));
    const shape = (r, c) => piecePath(
      r === 0 ? 0 : -H[r][c], c === cols - 1 ? 0 : V[r][c + 1],
      r === rows - 1 ? 0 : H[r + 1][c], c === 0 ? 0 : -V[r][c]);

    const defs = svgEl('defs', {}, svg);
    const fclip = svgEl('clipPath', { id: 'frameClip' }, defs);
    svgEl('rect', { x: fx, y: fy, width: fw, height: fh, rx: 12 }, fclip);

    // the photo, with every piece's outline drawn on it, and holes where pieces are missing
    const board = svgEl('g', { 'clip-path': 'url(#frameClip)' }, svg);
    svgEl('image', { href: PUZZLE.image, x: fx, y: fy, width: fw, height: fh, preserveAspectRatio: 'none' }, board);
    const holes = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = shape(r, c), tf = `translate(${fx + c * pw} ${fy + r * ph})`;
      if (isMissing(r, c)) holes.push({ d, tf, r, c });
      else svgEl('path', { d, transform: tf, class: 'lines' }, board);
    }
    holes.forEach(h => svgEl('path', { d: h.d, transform: h.tf, class: 'hole' }, board));
    const placedLayer = svgEl('g', { 'clip-path': 'url(#frameClip)' }, svg);
    
    // the loose pieces, scattered on the right page
    holes.sort(() => Math.random() - .5).forEach((h, k) => {
      const g = svgEl('g', { class: 'piece' });
      const id = 'lp' + k;
      const clip = svgEl('clipPath', { id }, g);
      svgEl('path', { d: h.d }, clip);
      svgEl('image', { href: PUZZLE.image, x: -h.c * pw, y: -h.r * ph, width: fw, height: fh, 'clip-path': `url(#${id})`, preserveAspectRatio: 'none' }, g);
      svgEl('path', { d: h.d, class: 'edge' }, g);
      const p = {
        g, tx: fx + h.c * pw, ty: fy + h.r * ph,
        x: 575 + (k % 3) * 120 + (Math.random() - .5) * 40,
        y: 200 + Math.floor(k / 3) * 95 + (Math.random() - .5) * 30,
        done: false, placedLayer
      };
      move(p);
      svg.appendChild(g);
      drag(p);
      loose.push(p);
    });
  }

  const move = p => p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);

  function drag(p) {
    let start = null;
    p.g.addEventListener('pointerdown', e => {
      if (p.done) return;
      const pt = svgPoint(svg, e);
      start = { dx: pt.x - p.x, dy: pt.y - p.y };
      svg.appendChild(p.g); // bring to front, before capturing (moving it would drop the capture)
      p.g.setPointerCapture(e.pointerId);
      p.g.classList.add('dragging');
    });
    p.g.addEventListener('pointermove', e => {
      if (!start) return;
      const pt = svgPoint(svg, e);
      p.x = Math.max(-20, Math.min(970, pt.x - start.dx));
      p.y = Math.max(-20, Math.min(380, pt.y - start.dy));
      move(p);
    });
    const end = () => {
      if (!start) return;
      start = null;
      p.g.classList.remove('dragging');
      if (Math.hypot(p.x - p.tx, p.y - p.ty) < 20) {
        p.x = p.tx; p.y = p.ty; move(p);
        p.done = true; p.g.classList.add('placed');
        p.placedLayer.appendChild(p.g);
        placed++;
        if (placed === loose.length) solved();
        else hint.textContent = `${placed} of ${loose.length}… keep going!`;
      }
    };
    p.g.addEventListener('pointerup', end);
    p.g.addEventListener('pointercancel', end);
  }

  function solved() {
    svg.classList.add('solved');
    hint.textContent = PUZZLE.solvedText;
    Confetti.fromElement(svg, 140, .9);
    confettiBtn.hidden = false;

    // her head does one big lap around the page, then lands under the words
    const box = orbit.getBoundingClientRect();
    const img = document.createElement('img');
    img.src = PUZZLE.face; img.alt = '';
    if (!/\.png$/i.test(PUZZLE.face)) img.className = 'round';
    orbit.appendChild(img);
    const size = box.width * .09;
    const cx = box.width / 2, cy = box.height / 2, rx = box.width * .42, ry = box.height * .36;
    const endX = box.width * .72, endY = box.height * .68;
    const t0 = performance.now(), lap = 1700, land = 550;
    (function frame(now) {
      const el = now - t0;
      let x, y, s, rot;
      if (el < lap) {
        const t = el / lap, a = -Math.PI / 2 + t * Math.PI * 2;
        x = cx + Math.cos(a) * rx; y = cy + Math.sin(a) * ry;
        s = Math.min(1, el / 300); rot = t * 360;
      } else {
        const t = Math.min(1, (el - lap) / land), e = 1 - Math.pow(1 - t, 3);
        const sx = cx, sy = cy - ry;
        x = sx + (endX - sx) * e; y = sy + (endY - sy) * e;
        s = 1 + e * 1.2; rot = 360;
      }
      img.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${s}) rotate(${rot}deg)`;
      if (el < lap + land) requestAnimationFrame(frame);
    })(t0);
  }

  // once it's solved: more confetti whenever you like, no need to solve it again
  const confettiBtn = document.getElementById('puzzleConfetti');
  confettiBtn.addEventListener('click', () => Confetti.fromElement(confettiBtn, 160, 1));
  document.getElementById('puzzleReset').addEventListener('click', () => { confettiBtn.hidden = true; build(); });
  const pre = new Image();
  pre.onload = build; pre.onerror = build;
  pre.src = PUZZLE.image;
})();
