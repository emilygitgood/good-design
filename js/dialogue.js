/* 03 Is a Dialogue: a retro instant-message chat. Emily asks, you answer, Emily responds.
   Edit the questions and Emily's replies here. Nothing is sent anywhere: the
   conversation only happens in the visitor's browser. */
const QUESTIONS = [
  'What’s something outside of design that changed how you see the world?',
  'Good design, in one word?',
  'What’s an object you use every day that you’d redesign?'
];
const REPLIES = [
  'ooh, I love that. thank you for telling me!',
  'that’s so good. I’m writing that down.',
  'yes!! I hadn’t thought of it like that.',
  'hmm, that’s making me think...',
  'okay that’s a great answer'
];
const GOODBYE = 'thanks for talking with me :) good design listens, hears, AND responds. that’s what you just did!';
const MY_NAME = 'emily_z';

(() => {
  const log = document.getElementById('imLog');
  const form = document.getElementById('imForm');
  const input = document.getElementById('imInput');
  const status = document.getElementById('imStatus');
  let q = 0, started = false, waiting = false;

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
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
      emilyTypes(reply, ask);
    } else {
      emilyTypes(REPLIES[Math.floor(Math.random() * REPLIES.length)]);
    }
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
})();
