/* =========================================================
   Intro + outro: Emily's drawings, brought in from the SVG
   files in images/intro and images/outro. Each figure is one
   drawn shape, so to make her hand wave, the hand is cut out
   (with a mask) and rotated on its own; the same trick lets
   Millie the dog walk in on her own.
   ========================================================= */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  // the drawings are copied into js/drawings.js (so they work even when the page is opened from disk)
  const load = (url, prefix) => (window.DRAWINGS && DRAWINGS[url] ? Promise.resolve(DRAWINGS[url]) : fetch(url).then(r => r.text())).then(txt => {
    // every exported SVG uses the same class names (cls-1...), so give each file its own
    txt = txt.replace(/cls-/g, prefix + '-cls-');
    const svg = new DOMParser().parseFromString(txt, 'image/svg+xml').documentElement;
    svg.removeAttribute('id');
    return svg;
  });
  const el = (tag, attrs = {}, kids = []) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    kids.forEach(k => e.appendChild(k));
    return e;
  };
  const children = svg => [...svg.childNodes].filter(n => n.nodeType === 1).map(n => n.cloneNode(true));
  const poly = (pts, dy = 0) => pts.map(([x, y]) => `${x},${y + dy}`).join(' ');

  // the waving hand, in the drawing's own units (the intro file; the outro drawing sits 47 lower)
  const HAND = [[-8, 192], [27, 192], [27, 213], [30, 220], [37, 223], [46, 229], [48, 240], [47, 252], [-8, 268]];
  const WRIST = [18, 260];
  // Millie, from the top of her ear down to where her feet meet the ground
  // the still Millie in millie.svg is hidden (this box), and the walking one is millie-walk.svg, placed at WALK
  const DOG = { x: 434, y: 424, w: 164, h: 113 };   // stops just above the ground line, so the ground stays put
  const WALK = { x: 442.6, y: 427.9, w: 144, h: 113.1 };   // her feet land on the ground line

  // a handwritten word from a bigger drawing, cropped to just that word
  function word(svg, viewBox) {
    const s = svg.cloneNode(true);
    s.setAttribute('viewBox', viewBox);
    s.setAttribute('preserveAspectRatio', 'xMinYMin meet');
    return s;
  }

  function wavingFigure(fig, id, dy) {
    const all = children(fig);
    const defs = el('defs', {}, [
      el('mask', { id: id + 'Body', maskUnits: 'userSpaceOnUse', x: -100, y: -100, width: 2000, height: 1200 }, [
        el('rect', { x: -100, y: -100, width: 2000, height: 1200, fill: '#fff' }),
        el('polygon', { points: poly(HAND, dy), fill: '#000' })
      ]),
      el('clipPath', { id: id + 'Hand' }, [el('polygon', { points: poly(HAND, dy) })])
    ]);
    const body = el('g', { mask: `url(#${id}Body)` }, all);
    const hand = el('g', { class: 'wave', style: `transform-origin:${WRIST[0]}px ${WRIST[1] + dy}px` },
      [el('g', { 'clip-path': `url(#${id}Hand)` }, children(fig))]);
    return { defs, body, hand };
  }

  /* ---------- intro ---------- */
  const intro = document.getElementById('intro');
  const introArt = document.getElementById('introArt');
  if (intro && introArt) {
    Promise.all([
      load('images/intro/medraw.svg', 'me'),
      load('images/intro/millie.svg', 'dog'),
      load('images/intro/lets-go.svg', 'go'),
      load('images/intro/hi-content-cover.svg', 'hi'),
      load('images/intro/millie-walk.svg', 'walk')
    ]).then(([me, dog, go, hi, walk]) => {
      const fig = wavingFigure(me, 'introMe', 0);
      // Millie: hidden from the still drawing, and drawn again on her own so she can walk
      fig.defs.querySelector('mask').appendChild(el('rect', { x: DOG.x, y: DOG.y, width: DOG.w, height: DOG.h, fill: '#000' }));
      // (millie.svg, with the ground line, isn't drawn any more: Millie hops freely on her own)
      // keep the <style> of each file so its colours still apply
      const styles = [me, dog, go, walk].flatMap(s => [...s.querySelectorAll('style')].map(n => n.cloneNode(true)));
      const svg = el('svg', { viewBox: '0 0 1229.45 572.34', class: 'art-svg' }, [
        ...styles, fig.defs, fig.body, fig.hand,
        el('g', { class: 'dog', style: `transform-origin:${WALK.x + WALK.w / 2}px ${WALK.y + WALK.h}px` }, [
          el('g', { class: 'dog-bob', style: `transform-origin:${WALK.x + WALK.w / 2}px ${WALK.y + WALK.h}px` }, [
            (() => { walk.setAttribute('x', WALK.x); walk.setAttribute('y', WALK.y); walk.setAttribute('width', WALK.w); walk.setAttribute('height', WALK.h); walk.setAttribute('overflow', 'visible'); return walk; })()
          ])
        ]),
        el('g', { class: 'bubble', style: 'transform-origin:612px 482px' }, children(go))
      ]);
      introArt.appendChild(svg);
      // the speech bubble is a button too: on to the first principle
      svg.querySelector('.bubble').addEventListener('click', () => document.getElementById('introGo').click());
      document.getElementById('introHi').appendChild(word(hi, '652 -4 296 84'));
      document.getElementById('introContents').appendChild(word(hi, '652 320 244 66'));
      if (intro.classList.contains('is-current')) play(intro);
    }).catch(() => {});
  }

  /* ---------- outro ---------- */
  const outro = document.getElementById('outro');
  const outroArt = document.getElementById('outroArt');
  if (outro && outroArt) {
    Promise.all([
      load('images/outro/medraw2.svg', 'me2'),
      load('images/outro/byebye.svg', 'bye')
    ]).then(([me, bye]) => {
      const fig = wavingFigure(me, 'outroMe', 47);
      const styles = [...me.querySelectorAll('style')].map(n => n.cloneNode(true));
      outroArt.appendChild(el('svg', { viewBox: '0 0 1404.77 778.9', class: 'art-svg' }, [...styles, fig.defs, fig.body, fig.hand]));
      const b = document.createElement('div');
      b.className = 'bye';
      b.appendChild(word(bye, '470 104 796 178'));
      outroArt.appendChild(b);
      if (outro.classList.contains('is-current')) play(outro);
    }).catch(() => {});
  }

  // replay the entrance each time the page opens
  function play(spread) {
    spread.classList.remove('play');
    void spread.offsetWidth;
    spread.classList.add('play');
  }
  document.addEventListener('pageshow:intro', () => play(intro));
  document.addEventListener('pageshow:outro', () => play(outro));
})();
