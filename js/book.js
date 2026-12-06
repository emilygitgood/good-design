/* =========================================================
   book.js: page turning, the page counter, and confetti.
   Other files can listen for a page opening with:
     document.addEventListener('pageshow:curious', fn)
   ========================================================= */

/* No widows: glue the last two words of every line of text together, so a word
   never sits alone on the last line (works in every browser). */
function noWidow(text) {
  return String(text).replace(/\s+(\S+)\s*$/, '\u00A0$1');
}
document.querySelectorAll('.spread p, .spread h2, .spread h3, .spread dd, .spread li a').forEach(el => {
  if (el.closest('.messy, .im')) return;   // the messy lines and the chat window are laid out by hand
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let last = null, n;
  while ((n = walk.nextNode())) if (n.nodeValue.trim()) last = n;
  if (last && /\S\s+\S+\s*$/.test(last.nodeValue)) last.nodeValue = noWidow(last.nodeValue);
});

const Book = (() => {
  const book = document.getElementById('book');
  const spreads = [...book.querySelectorAll('.spread')];
  const label = document.getElementById('pageLabel');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const stacked = () => matchMedia('(max-width: 800px), (max-aspect-ratio: 1/1)').matches;
  let current = 0;
  let busy = false;
  const shield = document.createElement('div');
  shield.className = 'turn-shield';
  book.appendChild(shield);
  spreads.forEach(s => s.insertAdjacentHTML('beforeend', '<div class="page-shade" aria-hidden="true"></div>'));

  // get every picture decoded ahead of time, so a page doesn't hitch the first time it turns into view
  window.addEventListener('load', () => {
    const imgs = [...document.querySelectorAll('.spread img')];
    const next = () => { const im = imgs.shift(); if (im) (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => setTimeout(next, 30)); };
    setTimeout(next, 300);
  });

  function announce(i) {
    const s = spreads[i];
    // (not behind a one-page cover: its empty half would show them)
    const single = s.classList.contains('single');
    spreads.forEach((sp, k) => sp.classList.toggle('is-near', !stacked() && !single && Math.abs(k - i) === 1));
    label.textContent = `${i + 1} / ${spreads.length} · ${s.dataset.title}`;
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === spreads.length - 1;
    document.dispatchEvent(new CustomEvent('pageshow:' + s.id));
  }

  function setHash(id) {
    history.replaceState(null, '', id === 'cover' ? location.pathname : '#' + id);
  }

  function show(i, instant) {
    i = Math.max(0, Math.min(spreads.length - 1, i));
    if (stacked()) {
      current = i;
      spreads[i].scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
      document.dispatchEvent(new CustomEvent('pageshow:' + spreads[i].id));
      return;
    }
    if (i === current && !instant) return;
    if (busy) return;
    const from = spreads[current], to = spreads[i];
    const forward = i > current;
    current = i;

    if (instant || from === to) {
      setHash(to.id);
      spreads.forEach(s => s.className = s.className.replace(/\b(is-current|is-under|is-turning|turned)\b/g, '').trim());
      to.classList.add('is-current');
      announce(i);
      return;
    }

    busy = true;
    shield.style.display = 'block';
    // only the two pages in this turn stay drawn: anything kept ready behind them would show
    // through the empty half of a one-page cover (like Messy peeking out behind The End)
    spreads.forEach(s => { if (s !== from && s !== to) s.classList.remove('is-near'); });
    let mover;
    // opening the front cover: the first spread fades in under it (and back out when it closes)
    const fade = forward ? (from.classList.contains('single') && from.classList.contains('right') ? to : null)
                         : (to.classList.contains('single') && to.classList.contains('right') ? from : null);
    if (fade) {
      fade.classList.add('fading');
      if (forward) fade.classList.add('ghost');
      requestAnimationFrame(() => requestAnimationFrame(() => fade.classList.toggle('ghost', !forward)));
    }
    if (forward) {
      // the current page lifts off to the left, revealing the next one underneath
      to.classList.add('is-under');
      mover = from;
      from.classList.add('is-turning');
      requestAnimationFrame(() => from.classList.add('turned'));
    } else {
      // the earlier page swings back in over the current one
      from.classList.replace('is-current', 'is-under');
      mover = to;
      to.classList.add('turned');
      void to.offsetWidth;
      to.classList.add('is-turning');
      requestAnimationFrame(() => requestAnimationFrame(() => to.classList.remove('turned')));
    }

    const done = () => {
      mover.removeEventListener('transitionend', onEnd);
      spreads.forEach(s => s.classList.remove('is-current', 'is-under', 'is-turning', 'turned', 'fading', 'ghost'));
      to.classList.add('is-current');
      busy = false;
      shield.style.display = '';
      setHash(to.id);   // updated after the turn: changing the address can make some browsers pause
      announce(i);
    };
    const onEnd = e => { if (e.target === mover && e.propertyName === 'transform') done(); };
    mover.addEventListener('transitionend', onEnd);
    setTimeout(() => busy && done(), 1300); // safety net
  }

  const indexOf = id => spreads.findIndex(s => s.id === id);

  prevBtn.addEventListener('click', () => show(current - 1));
  nextBtn.addEventListener('click', () => show(current + 1));
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
  // links like <a href="#curious"> turn to that page instead of jumping
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const i = indexOf(a.getAttribute('href').slice(1));
    if (i < 0) return;
    e.preventDefault();
    show(i);
  });

  // In the stacked phone layout, let each section know when it scrolls into view
  const io = new IntersectionObserver(entries => {
    if (!stacked()) return;
    entries.forEach(en => en.isIntersecting && document.dispatchEvent(new CustomEvent('pageshow:' + en.target.id)));
  }, { threshold: 0.35 });
  spreads.forEach(s => io.observe(s));

  window.addEventListener('hashchange', () => {
    const i = indexOf(location.hash.slice(1) || 'cover');
    if (i >= 0) show(i);
  });

  window.addEventListener('load', () => {
    const start = Math.max(0, indexOf(location.hash.slice(1)));
    current = start;
    show(start, true);
  });

  return { show, isStacked: stacked };
})();

/* ---------- Confetti ---------- */
const Confetti = (() => {
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  const colors = ['#e3202a', '#f6c419', '#1e5aa8', '#36aeea', '#8dc63f', '#f7941d', '#f28fb1', '#ffffff'];
  let bits = [], running = false;

  function size() {
    const d = devicePixelRatio || 1;
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', size); size();

  function burst(x, y, count = 160, power = 1) {
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2;
      const v = (4 + Math.random() * 11) * power;
      bits.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6 * power,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6,
        r: Math.random() * 6, vr: (Math.random() - .5) * .4,
        c: colors[(Math.random() * colors.length) | 0],
        round: Math.random() < .25, life: 0
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(b => b.y < innerHeight + 40 && b.life < 600);
    for (const b of bits) {
      b.life++; b.vy += .28; b.vx *= .985; b.vy *= .985;
      b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      if (b.c === '#ffffff') { ctx.strokeStyle = '#ddd'; ctx.lineWidth = .5; }
      if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.h / 2, 0, 7); ctx.fill(); }
      else { ctx.scale(1, Math.cos(b.life * .12 + b.r)); ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
      ctx.restore();
    }
    if (bits.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function fromElement(el, count, power) {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, count, power);
  }
  return { burst, fromElement };
})();

/* ---------- Small helpers shared by the pages ---------- */
// Turn a pointer event into coordinates inside an <svg>'s viewBox
function svgPoint(svg, e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}, parent) {
  const el = document.createElementNS(SVGNS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
