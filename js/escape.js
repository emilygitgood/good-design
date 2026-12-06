/* 02 Escapes the Studio: a grid of little specimen bags. Click one to read its story.
   Add your objects here. Put each picture (a transparent PNG) in images/escape/.
   "name" is the label on the bag; "lesson" is the orange line at the bottom of the card.
   The bags lay themselves out to fit however many objects there are. */
const ESCAPE_OBJECTS = [
  { img: 'images/escape/buton.png', name: 'Jacket button',
    what: 'A button from my favorite green jacket.',
    from: 'The jacket came from my friend Lilian, and the button came from the jacket.',
    why: 'Because items are ephemeral, and I love my green jacket.',
    lesson: 'Design should be able to be fixed and loved.' },
  { img: 'images/escape/guy.png', name: 'Little guy',
    what: 'It’s a little guy!',
    from: 'I got a whole giant bag of these little guys from a yard sale.',
    why: 'I like to give this guy to random people, and I like to leave him in random places too, so people can find him.',
    lesson: 'Design is everywhere.' },
  { img: 'images/escape/postcard.png', name: 'Redwoods postcard',
    what: 'A postcard.',
    from: 'I got this postcard when I went camping in the Redwoods National Forest.',
    why: 'Seeing how old this tree is reminds me how finite my time here is.',
    lesson: 'We need to design our products with their end in mind, too.' },
  { img: 'images/escape/pin.png', name: 'Taxi pin',
    what: 'A pin of a taxi.',
    from: 'I got this pin in London when I was 12.',
    why: 'Little me loved it, and so big me loves it now!',
    lesson: 'Design should be cherished.' },
  { img: 'images/escape/lego.png', name: 'Lego & banana',
    what: 'A Lego guy and a Lego banana.',
    from: 'I got these Lego pieces from the LEGO House when I studied abroad in Copenhagen.',
    why: 'The Lego’s face is so derpy, and bananas are derpy too.',
    lesson: 'Design is FUN! And funny.' },
  { img: 'images/escape/necklace.png', name: 'Locket',
    what: 'A locket.',
    from: 'I found this at the bottom of a bag.',
    why: 'It’s beautiful.',
    lesson: 'Self-explanatory.' },
  { img: 'images/escape/pistachio.png', name: 'Sunflower seed',
    what: 'A sunflower seed.',
    from: 'This was given to me in art class after a presentation about Ai Weiwei. It was inspired by his Sunflower Seeds artwork.',
    why: 'The hands that touch art. What it means to make art. Authorship and collaboration. Credit?',
    lesson: 'Design requires so many hands.' },
];

(() => {
  const grid = document.getElementById('bags');
  const card = document.getElementById('specimen');
  const $ = id => document.getElementById(id);
  const SLOTS = ESCAPE_OBJECTS.length;

  for (let i = 0; i < SLOTS; i++) {
    const o = ESCAPE_OBJECTS[i];
    const bag = document.createElement('button');
    bag.className = 'bag' + (o ? '' : ' empty');
    bag.style.setProperty('--r', ((i * 37) % 13 - 6) + 'deg'); // each object sits a little crooked
    const no = String(i + 1).padStart(3, '0');
    bag.innerHTML = `<span class="tag">${o ? o.name : 'Specimen'}<small>No. ${no}</small></span>` +
      `<span class="thing">${o ? `<img src="${o.img}" alt="">` : ''}</span>`;
    bag.setAttribute('aria-label', o ? `${o.name}: read more` : `Empty bag ${no}`);
    bag.addEventListener('click', () => open(i));
    grid.appendChild(bag);
  }

  function open(i) {
    const o = ESCAPE_OBJECTS[i];
    $('specimenImg').src = o.img;
    $('specimenImg').alt = o.name;
    $('specimenNum').textContent = 'Specimen No. ' + String(i + 1).padStart(3, '0');
    $('specimenName').textContent = o.name;
    $('specimenWhat').textContent = noWidow(o.what);
    $('specimenFrom').textContent = noWidow(o.from);
    $('specimenStory').textContent = noWidow(o.why);
    $('specimenLesson').textContent = noWidow(o.lesson);
    card.hidden = false;
    $('specimenClose').focus();
  }
  const close = () => { card.hidden = true; };
  $('specimenClose').addEventListener('click', close);
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
