/* The End: every principle is a link back to its spread. Each word becomes its own little
   block so it can lift up on hover, showing that spread's picture inside the letters. */
document.querySelectorAll('.end-p').forEach(a => {
  const words = a.textContent.trim().split(/\s+/);
  a.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w;
    const img = a.dataset.img;
    s.style.backgroundImage = img.startsWith('linear-gradient') ? img : `url(${img})`;
    s.style.transitionDelay = i * 30 + 'ms';  // the words rise one after another
    a.append(s, i < words.length - 1 ? ' ' : '');
  });
  // keep the comma or full stop after a principle stuck to its last word (so it can't wrap
  // onto the next line on its own); it stays white when the word fills with its picture
  const next = a.nextSibling;
  if (next && next.nodeType === 3 && /^[,.]/.test(next.nodeValue)) {
    const p = document.createElement('span');
    p.className = 'punc';
    p.textContent = next.nodeValue[0];
    next.nodeValue = next.nodeValue.slice(1);
    a.lastElementChild.append(p);
  }
});
