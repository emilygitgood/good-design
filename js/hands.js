/* 09 Considers Every Hand It Touches: Tidepool's life, step by step.
   Edit the steps here. Each one needs a title, whose hands, a sentence or two, and a photo. */
const STEPS = [
  { title: 'Listen', hands: 'Our client: vendors at the Firefly holiday market',
    text: 'It started with a brief: make a beautiful jewelry holder for market vendors. Their feedback shaped every round that followed.',
    img: 'images/tp-Brainstorming1.jpg' },
  { title: 'Ideate', hands: 'Team Bling: Dylan, Henry & me',
    text: 'Brainstorming and sketching vertical, horizontal and plate-like forms, then narrowing down to organic, water-inspired shapes.',
    img: 'images/tp-EPOD3100-Sketches-RGB.jpg' },
  { title: 'Prototype', hands: 'Our hands, in clay and in Rhino',
    text: 'Clay models, Vizcom and Rhino, refined with client input until we had an organic form people could make their own.',
    img: 'images/tp-forms.jpg' },
  { title: 'Source', hands: 'A local junkyard, and everyone who drove that car',
    text: 'Our material: cast automotive scrap aluminum. Someone made it, someone used it, someone threw it away, and we gave it another life.',
    img: 'images/tp-MaterialTest1.jpg' },
  { title: 'Fail', hands: 'Us, again and again',
    text: 'Cans and mixed scrap failed in the sandcasting: slag, poor flow, inconsistent slabs. Every failure taught us something.',
    img: 'images/tp-Failures2.jpg' },
  { title: 'Make', hands: 'Us, the sand, the furnace, and a jig for six',
    text: 'Sandcasting from 3D-printed patterns, then powder coating on a jig that held six pieces at once. 21 units in pink, white, blue and grey.',
    img: 'images/tp-Making.jpg' },
  { title: 'Sell', hands: 'Market shoppers',
    text: 'We took Tidepool to the Firefly market and sold 20 of our 21 dishes.',
    img: 'images/tp-Selling.jpg' },
  { title: 'Live with it', hands: 'Whoever brought one home',
    text: 'Now it sits on someone’s dresser and holds their treasures every day: the hands that matter most.',
    img: 'images/tp-InContext.jpg' },
  { title: 'Return', hands: 'Whoever recycles it next',
    text: 'Aluminum can be melted down and recycled again and again without losing its quality, so the end is just another beginning.',
    img: 'images/tp-Hero.jpg' }
];

(() => {
  const ring = document.getElementById('ring');
  const $ = id => document.getElementById(id);
  const dots = [];

  STEPS.forEach((s, i) => {
    const a = (i / STEPS.length) * Math.PI * 2 - Math.PI / 2;
    const b = document.createElement('button');
    b.className = 'step-dot';
    b.style.left = (50 + Math.cos(a) * 38) + '%';
    b.style.top = (50 + Math.sin(a) * 38) + '%';
    b.setAttribute('aria-label', `Step ${i + 1}: ${s.title}`);
    b.innerHTML = `<img src="${s.img}" alt=""><span>${s.title}</span>`;
    b.addEventListener('click', () => select(i));
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') select(i); });
    ring.appendChild(b);
    dots.push(b);
  });

  function select(i) {
    const s = STEPS[i];
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    $('stepImg').src = s.img;
    $('stepImg').alt = s.title;
    $('stepNum').textContent = `Step ${i + 1} of ${STEPS.length}`;
    $('stepTitle').textContent = s.title;
    $('stepHands').textContent = s.hands;
    $('stepText').textContent = s.text;
  }
  select(0);
})();
