/* 03 Is a Dialogue: answer a question and a new root grows with your answer at its tip.
   Answers are remembered only in the visitor's own browser (no accounts, no database).

   QUESTIONS: edit or add questions here.
   SEED_ANSWERS: answers you collected in person (in class, from friends) that every
   visitor will see, e.g. { q: 1, text: 'Lighthouse' }. q is the question number (0, 1, 2). */
const QUESTIONS = [
  'What’s something outside of design that changed how you see the world?',
  'Good design, in one word?',
  'What’s an object you use every day that you’d redesign?'
];
const SEED_ANSWERS = [
  // { q: 1, text: 'Generous' },
];

(() => {
  const svg = document.getElementById('roots');
  const form = document.getElementById('talk');
  const input = document.getElementById('answer');
  const qEl = document.getElementById('question');
  const KEY = 'good-design-answers';
  let q = 0;

  // A seeded random number generator so the roots look the same on every visit
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const GROUND = 70;
  const nodes = []; // places a new root can branch from

  svgEl('line', { x1: 0, y1: GROUND, x2: 1000, y2: GROUND, class: 'ground' }, svg);

  function curve(x1, y1, x2, y2, bend) {
    const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function branch(x, y, angle, len, width, depth) {
    const x2 = x + Math.cos(angle) * len, y2 = Math.min(385, y + Math.sin(angle) * len);
    svgEl('path', { d: curve(x, y, x2, y2, (rand() - .5) * len * .5), class: 'root', 'stroke-width': width }, svg);
    nodes.push({ x: x2, y: y2 });
    if (depth > 0) {
      const n = 2 + (rand() < .35 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        const a = angle + (rand() - .5) * 1.3;
        branch(x2, y2, Math.max(.25, Math.min(Math.PI - .25, a)), len * (.55 + rand() * .25), width * .62, depth - 1);
      }
    }
  }

  // the main root system, on the right-hand side of the spread
  [430, 560, 700, 840, 950].forEach((x, k) => {
    const sx = x + (rand() - .5) * 30;
    // a little sprout above ground
    svgEl('path', { d: `M${sx} ${GROUND} q -4 -14 -14 -20 M${sx} ${GROUND} q 3 -18 14 -26`, class: 'sprout' }, svg);
    branch(sx, GROUND, Math.PI / 2 + (rand() - .5) * .5, 70 + rand() * 30, 5.5, 3);
  });

  const answersLayer = svgEl('g', {}, svg);
  const used = [];

  function freeSpot() {
    // try spots and keep the one furthest from other answers
    let best = null, bestD = -1;
    for (let t = 0; t < 40; t++) {
      const p = { x: 400 + rand() * 520, y: 120 + rand() * 255 };
      const d = Math.min(...used.map(u => Math.hypot((u.x - p.x) / 1.6, u.y - p.y)), 999);
      if (d > bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function grow(text, isNew) {
    const end = freeSpot();
    used.push(end);
    let from = nodes[0], fd = Infinity;
    nodes.forEach(n => { const d = Math.hypot(n.x - end.x, n.y - end.y); if (d < fd && n.y < end.y + 30) { fd = d; from = n; } });
    const path = svgEl('path', {
      d: curve(from.x, from.y, end.x, end.y, (rand() - .5) * 60),
      class: 'root' + (isNew ? ' new grow' : ''), 'stroke-width': 1.6
    }, answersLayer);
    if (isNew) {
      const len = path.getTotalLength();
      path.style.setProperty('--len', len);
      path.style.strokeDasharray = len;
    }
    nodes.push(end);
    svgEl('circle', { cx: end.x, cy: end.y, r: 3, class: 'tip' + (isNew ? ' new fade-in' : '') }, answersLayer);
    const left = end.x > 800;
    const label = svgEl('text', {
      x: end.x + (left ? -7 : 7), y: end.y + 4, 'text-anchor': left ? 'end' : 'start',
      class: isNew ? 'new fade-in' : ''
    }, answersLayer);
    label.textContent = text.length > 40 ? text.slice(0, 38) + '…' : text;
    const title = svgEl('title', {}, label); title.textContent = text;
  }

  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  SEED_ANSWERS.forEach(a => grow(a.text, false));
  saved.forEach(a => grow(a.text, false));

  function setQuestion(i) {
    q = (i + QUESTIONS.length) % QUESTIONS.length;
    qEl.textContent = QUESTIONS[q];
  }
  document.getElementById('nextQuestion').addEventListener('click', () => setQuestion(q + 1));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    grow(text, true);
    saved.push({ q, text });
    try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-30))); } catch (err) {}
    input.value = '';
    setTimeout(() => setQuestion(q + 1), 1200);
  });
})();
