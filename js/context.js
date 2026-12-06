/* 09 Lives in Its Context: the circles cut out of the canyon photo float on the right page.
   Hover one and it lifts off the page. Each circle is [left, top] in pixels of the
   3000 x 1200 background image (they're 50px across). */
const CONTEXT_CHIPS = [
  [1987, 42], [1484, 102], [1799, 161], [1557, 186], [2058, 186], [2339, 186], [1316, 235],
  [2020, 329], [1533, 380], [1353, 404], [1841, 429], [2224, 429], [1715, 634], [2111, 634],
  [2388, 634], [1521, 740], [2275, 767], [1890, 792], [1777, 847], [2136, 871], [1328, 919],
  [1459, 944], [2275, 968], [1799, 1062], [1590, 1108]
];

(() => {
  const wrap = document.getElementById('chips');
  const W = 3000, H = 1200, D = 50;
  CONTEXT_CHIPS.forEach(([x, y], i) => {
    const c = document.createElement('span');
    c.className = 'chip';
    Object.assign(c.style, { left: x / W * 100 + '%', top: y / H * 100 + '%', width: D / W * 100 + '%' });
    c.style.setProperty('--bp', `${x / (W - D) * 100}% ${y / (H - D) * 100}%`);
    c.style.setProperty('--tilt', (i % 3 - 1) * 6 + 'deg');
    c.innerHTML = '<i></i>';
    wrap.appendChild(c);
  });

  // keep the words easy to read: any circle sitting under the title or the paragraph is
  // painted over with white (the chip's own white backing covers the circle in the photo)
  const words = [document.querySelector('.context-title'), document.querySelector('.context-body')];
  function clearUnderText() {
    const lines = [];
    words.forEach(el => {
      const r = document.createRange();
      r.selectNodeContents(el);
      lines.push(...r.getClientRects());
    });
    wrap.querySelectorAll('.chip').forEach(c => {
      const b = c.getBoundingClientRect(), pad = b.width * .4;
      const hit = lines.some(l => b.right + pad > l.left && b.left - pad < l.right && b.bottom + pad > l.top && b.top - pad < l.bottom);
      c.classList.toggle('hidden', hit);
    });
  }
  document.addEventListener('pageshow:context', clearUnderText);
  addEventListener('resize', clearUnderText);
  addEventListener('load', clearUnderText);
})();
