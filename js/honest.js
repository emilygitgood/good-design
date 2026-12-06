/* 05 Considers Every Hand It Touches: a label for every part of an ordinary pencil.
   Edit the words for each part here. */
const PENCIL_PARTS = {
  eraser: {
    title: 'Eraser',
    what: 'Rubber mixed with factice (a rubbery material made from vegetable oil) and a little pumice for grit.',
    where: 'Natural rubber is tapped as latex from rubber trees, mostly grown in Southeast Asia. Pumice is volcanic rock.',
    hands: 'Rubber tappers, chemists, mixers, and whoever made the mistake it was made to fix.'
  },
  ferrule: {
    title: 'Ferrule',
    what: 'The little metal band that holds the eraser on. It is crimped tight, not glued.',
    where: 'Usually aluminum (sometimes brass), rolled into thin sheet and stamped into rings.',
    hands: 'Miners, smelters, metal rollers, and the machines that crimp it on.'
  },
  paint: {
    title: 'Paint',
    what: 'Several thin coats of yellow lacquer. Pencils are yellow because, in the 1890s, a pencil maker painted theirs yellow to signal fancy graphite from China, and everyone copied.',
    where: 'Lacquer and pigment from chemical plants. The yellow is pure storytelling.',
    hands: 'Paint makers and the workers who dip and dry each pencil again and again.'
  },
  wood: {
    title: 'Wood',
    what: 'Incense cedar: soft and straight-grained, so it sharpens cleanly without splintering.',
    where: 'Forests in California and Oregon. It is cut into thin slats, grooved, and glued around the core like a sandwich.',
    hands: 'Foresters, loggers, sawmill workers, truck drivers.'
  },
  graphite: {
    title: 'Graphite',
    what: 'Not lead! (There has never been lead in a pencil.) It is graphite mixed with clay and fired in a kiln. More clay makes it harder (H), more graphite makes it darker (B).',
    where: 'Graphite is mined in places like China, Mozambique, Brazil and Sri Lanka. The clay often comes from the American South.',
    hands: 'Miners, clay diggers, kiln workers. No single person on earth knows how to make a pencil from scratch.'
  }
};

(() => {
  const page = document.getElementById('hands');
  const svg = document.getElementById('pencil');
  const panel = document.getElementById('labelPanel');
  const $ = id => document.getElementById(id);
  let hideTimer, current;

  function open(g) {
    const name = g.dataset.part, p = PENCIL_PARTS[name];
    if (!p) return;
    clearTimeout(hideTimer);
    if (current !== name) {
      current = name;
      $('labelTitle').textContent = p.title;
      $('labelWhat').textContent = noWidow(p.what);
      $('labelWhere').textContent = noWidow(p.where);
      $('labelHands').textContent = noWidow(p.hands);
    }
    // line the label up with the part of the pencil you're on
    const box = page.getBoundingClientRect(), r = g.querySelector('.veil').getBoundingClientRect();
    const mid = r.top + r.height / 2 - box.top;
    const h = panel.offsetHeight;
    const top = Math.max(box.height * .03, Math.min(box.height * .97 - h, mid - h / 2));
    panel.style.setProperty('--py', top + 'px');
    panel.style.setProperty('--ay', (mid - top) + 'px');
    panel.classList.add('open');
    svg.classList.add('hovering');
    svg.querySelectorAll('.part').forEach(x => x.classList.toggle('on', x === g));
  }
  function close() {
    hideTimer = setTimeout(() => {
      panel.classList.remove('open');
      svg.classList.remove('hovering');
      svg.querySelectorAll('.part').forEach(x => x.classList.remove('on'));
    }, 900);
  }
  svg.querySelectorAll('.part').forEach(g => {
    g.setAttribute('tabindex', '0');
    g.addEventListener('pointerenter', () => open(g));
    g.addEventListener('click', () => open(g));
    g.addEventListener('focus', () => open(g));
  });
  svg.addEventListener('pointerleave', close);
  panel.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  panel.addEventListener('pointerleave', close);
})();
