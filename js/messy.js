/* 10 Is Messy: draw oil-pastel scribbles all over the page */
(() => {
  const page = document.getElementById('messy');
  const stage = document.getElementById('messStage');
  const canvas = document.getElementById('messCanvas');
  const ctx = canvas.getContext('2d');
  const typeBox = document.getElementById('messType');

  // colors picked from the pastel drawing
  const PALETTE = ['#e0682b', '#c8323a', '#d97a8b', '#e8d24a', '#a9c23f', '#3a6bb0', '#1d2a5c', '#6fb7b0', '#ffffff'];
  let chosen = null; // null = a different color every stroke

  // ---------- the type layers (your SVGs), placed over the drawing ----------
  const LAYERS = ['images/text.svg', 'images/gobackagain.svg', 'images/makeamesss.svg'];
  const drawPaths = [];
  const animateLine = (p, len, i) => p.animate(
    [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
    { duration: 2200, delay: 500 + i * 150, easing: 'ease-in-out', fill: 'forwards' });
  LAYERS.forEach((src, i) => {
    (window.DRAWINGS && DRAWINGS[src] ? Promise.resolve(DRAWINGS[src]) : fetch(src).then(r => r.text())).then(txt => {
      const wrap = document.createElement('div');
      wrap.className = 'layer';
      wrap.style.cssText = `position:absolute; inset:0; animation-delay:${i * .25}s`;
      // each SVG names its styles cls-1, cls-2...; give this one its own names so the files
      // don't restyle each other once they're all on the same page
      wrap.innerHTML = txt.slice(txt.indexOf('<svg')).replace(/cls-/g, `l${i}-cls-`);
      const svg = wrap.querySelector('svg');
      svg.removeAttribute('id');
      svg.setAttribute('preserveAspectRatio', 'none');
      // the outlined (stroked) lines draw themselves in when the page opens
      const style = svg.querySelector('style')?.textContent || '';
      typeBox.appendChild(wrap);
      svg.querySelectorAll('path').forEach(p => {
        const cs = p.getAttribute('class');
        if (cs && new RegExp('\\.' + cs + '\\s*\\{[^}]*fill:\\s*none').test(style)) {
          const len = Math.ceil(p.getTotalLength());
          p.style.strokeDasharray = len;
          p.style.strokeDashoffset = len;
          drawPaths.push({ p, len });
          if (page.classList.contains('seen')) animateLine(p, len, drawPaths.length);
        }
      });
    }).catch(() => {
      const img = document.createElement('img');
      img.src = src; img.alt = '';
      img.style.cssText = 'position:absolute; inset:0; width:100%; height:100%';
      typeBox.appendChild(img);
    });
  });

  document.addEventListener('pageshow:messy', () => {
    if (page.classList.contains('seen')) return;
    setTimeout(() => {
      page.classList.add('seen');
      drawPaths.forEach(({ p, len }, i) => animateLine(p, len, i));
    }, 250);
  });

  // ---------- swatches ----------
  const sw = document.getElementById('swatches');
  const all = document.createElement('button');
  all.className = 'rainbow on'; all.title = 'Every color'; all.setAttribute('aria-label', 'Every color');
  sw.appendChild(all);
  PALETTE.forEach(c => {
    const b = document.createElement('button');
    b.style.background = c; b.title = c; b.setAttribute('aria-label', 'Color ' + c);
    sw.appendChild(b);
  });
  sw.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    sw.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    chosen = b.classList.contains('rainbow') ? null : b.style.background;
  });

  // ---------- canvas sizing (keeps the drawing when the window changes size) ----------
  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1);
    const old = canvas.width ? (() => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; })() : null;
    canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d);
    if (old && old.width) ctx.drawImage(old, 0, 0, canvas.width, canvas.height);
  }
  new ResizeObserver(resize).observe(stage);

  // ---------- the pastel brush ----------
  function crayon(x1, y1, x2, y2, color, size) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist / (size * .25)));
    ctx.fillStyle = color;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      for (let k = 0; k < size * 1.4; k++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * size * .55;
        ctx.globalAlpha = .25 + Math.random() * .5;
        const g = .6 + Math.random() * 1.6;
        ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, g, g);
      }
    }
    ctx.globalAlpha = 1;
  }

  const brushSize = () => canvas.width * .013;
  let last = null, strokeColor;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    const r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
    last = { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
    strokeColor = chosen || PALETTE[(Math.random() * PALETTE.length) | 0];
    crayon(last.x, last.y, last.x + .1, last.y, strokeColor, brushSize());
  });
  canvas.addEventListener('pointermove', e => {
    if (!last) return;
    const r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
    const p = { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
    crayon(last.x, last.y, p.x, p.y, strokeColor, brushSize());
    last = p;
  });
  const end = () => last = null;
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  // ---------- buttons ----------
  document.getElementById('messClean').addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
  document.getElementById('messier').addEventListener('click', () => {
    // a handful of wild scribbles, drawn quickly
    for (let n = 0; n < 7; n++) {
      setTimeout(() => {
        const W = canvas.width, Hh = canvas.height;
        let x = Math.random() * W, y = Math.random() * Hh, a = Math.random() * 7;
        const color = chosen || PALETTE[(Math.random() * PALETTE.length) | 0];
        let i = 0;
        (function scribble() {
          for (let j = 0; j < 6 && i < 70; j++, i++) {
            a += (Math.random() - .5) * 1.4;
            const nx = Math.max(0, Math.min(W, x + Math.cos(a) * W * .012)), ny = Math.max(0, Math.min(Hh, y + Math.sin(a) * W * .012));
            crayon(x, y, nx, ny, color, brushSize());
            x = nx; y = ny;
          }
          if (i < 70) requestAnimationFrame(scribble);
        })();
      }, n * 120);
    }
  });
})();
