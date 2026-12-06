/* 03 Is a Dialogue: a retro instant-message chat. Emily asks, you answer, Emily responds.
   Edit the questions and Emily's replies here. Nothing is sent anywhere: the
   conversation only happens in the visitor's browser. */
const QUESTIONS = [
  'What’s something outside of design that changed how you see the world?',
  'Good design, in one word?',
  'What’s an object you use every day that you’d redesign?'
];
// Emily's replies: each one is used once before any repeats, in a new order every visit
const REPLIES = [
  'ooh, I love that. thank you for telling me!',
  'that’s so good. I’m writing that down.',
  'yes!! I hadn’t thought of it like that.',
  'hmm, that’s making me think...',
  'okay that’s a great answer',
  'wait, I love this. tell me more sometime!',
  'oh that’s so interesting!!',
  'I feel like I learned something just now :)',
  'haha yes, same honestly.'
];
const GOODBYE = 'thanks for talking with me :) good design listens, hears, AND responds. that’s what you just did!';
const MY_NAME = 'holyemolyz';

(() => {
  const log = document.getElementById('imLog');
  const form = document.getElementById('imForm');
  const input = document.getElementById('imInput');
  const status = document.getElementById('imStatus');
  let q = 0, started = false, waiting = false;
  let deck = [], last = '';
  function nextReply() {
    if (!deck.length) {
      deck = REPLIES.filter(r => r !== last).sort(() => Math.random() - .5);
    }
    last = deck.pop();
    return last;
  }

  const time = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  function say(who, text, mine) {
    const p = document.createElement('p');
    if (mine) p.className = 'me';
    const b = document.createElement('span');
    b.className = 'who';
    b.textContent = (mine ? 'you' : MY_NAME) + ' says:';
    p.append(b, document.createElement('br'), text);
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }

  function emilyTypes(text, then) {
    waiting = true;
    status.innerHTML = '';
    const t = document.createElement('span');
    t.className = 'typing'; t.textContent = MY_NAME + ' is typing';
    status.appendChild(t);
    setTimeout(() => {
      say(MY_NAME, text, false);
      status.textContent = 'Last message received at ' + time() + '.';
      waiting = false;
      then && then();
    }, 900 + text.length * 18);
  }

  function ask() {
    if (q < QUESTIONS.length) emilyTypes(QUESTIONS[q]);
    else emilyTypes(GOODBYE);
  }

  function start() {
    if (started) return;
    started = true;
    emilyTypes('hi!! can I ask you something?', ask);
  }
  document.addEventListener('pageshow:dialogue', () => setTimeout(start, 500));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || waiting) return;
    say('you', text, true);
    input.value = '';
    if (q < QUESTIONS.length) {
      q++;
      emilyTypes(nextReply(), ask);
    } else {
      emilyTypes(nextReply());
    }
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
})();

/* the chat window can be dragged by its title bar and resized from its corner */
(() => {
  const win = document.getElementById('im');
  const page = document.getElementById('dialogue');
  const bar = win.querySelector('.im-title');
  const grip = document.getElementById('imGrip');
  const stacked = () => matchMedia('(max-width: 800px), (max-aspect-ratio: 1/1)').matches;

  function track(e, onMove) {
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY };
    const box = win.getBoundingClientRect(), pg = page.getBoundingClientRect();
    e.target.setPointerCapture(e.pointerId);
    const move = ev => onMove(ev.clientX - start.x, ev.clientY - start.y, box, pg);
    const up = () => { e.target.removeEventListener('pointermove', move); e.target.removeEventListener('pointerup', up); };
    e.target.addEventListener('pointermove', move);
    e.target.addEventListener('pointerup', up);
  }
  const pct = (v, total) => (v / total * 100) + 'cqw';
  bar.addEventListener('pointerdown', e => {
    if (stacked()) return;
    track(e, (dx, dy, box, pg) => {
      const x = Math.max(0, Math.min(pg.width - box.width, box.left - pg.left + dx));
      const y = Math.max(0, Math.min(pg.height - 30, box.top - pg.top + dy));
      win.style.left = pct(x, pg.width); win.style.top = pct(y, pg.width);
    });
  });
  grip.addEventListener('pointerdown', e => {
    track(e, (dx, dy, box, pg) => {
      const w = Math.max(220, Math.min(pg.right - box.left, box.width + dx));
      const h = Math.max(200, Math.min(stacked() ? 700 : pg.bottom - box.top, box.height + dy));
      win.style.width = stacked() ? w + 'px' : pct(w, pg.width);
      win.style.height = stacked() ? h + 'px' : pct(h, pg.width);
    });
  });
})();
