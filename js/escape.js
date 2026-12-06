/* 02 Escapes the Studio: a grid of little specimen bags. Click one to read its story.
   Add your objects here. Put each picture (a transparent PNG) in images/escape/.
   The bags lay themselves out to fit however many objects there are. */
const ESCAPE_OBJECTS = [
  // TODO: replace each "from" and "story" with your own words
  { img: 'images/escape/postcard.png', name: 'Redwoods postcard', from: 'Where it came from', story: 'Why I kept it.' },
  { img: 'images/escape/lego.png', name: 'Crash-test minifig', from: 'Where it came from', story: 'Why I kept it.' },
  { img: 'images/escape/necklace.png', name: 'Painted locket', from: 'Where it came from', story: 'Why I kept it.' },
  { img: 'images/escape/pin.png', name: 'Taxi pin', from: 'Where it came from', story: 'Why I kept it.' },
  { img: 'images/escape/guy.png', name: 'Little cat', from: 'Where it came from', story: 'Why I kept it.' },
  { img: 'images/escape/buton.png', name: 'Button', from: 'Where it came from', story: 'Why I kept it.' },
  { img: 'images/escape/pistachio.png', name: 'Stone', from: 'Where it came from', story: 'Why I kept it.' },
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
    const o = ESCAPE_OBJECTS[i] || {
      name: 'Coming soon', from: 'Somewhere outside the studio',
      story: 'This bag is waiting for something I’ve collected out in the world.'
    };
    $('specimenImg').src = o.img || '';
    $('specimenImg').hidden = !o.img;
    $('specimenNum').textContent = 'Specimen No. ' + String(i + 1).padStart(3, '0');
    $('specimenName').textContent = o.name;
    $('specimenFrom').textContent = o.from;
    $('specimenStory').textContent = o.story;
    card.hidden = false;
    $('specimenClose').focus();
  }
  const close = () => { card.hidden = true; };
  $('specimenClose').addEventListener('click', close);
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
