/* 01 Is Curious: push the button, get confetti, the face smiles and the words change */
(() => {
  const page = document.getElementById('curious');
  const btn = document.getElementById('bigButton');

  const press = () => btn.classList.add('pressed');
  const release = () => {
    if (!btn.classList.contains('pressed')) return;
    btn.classList.remove('pressed');
    const first = !page.classList.contains('done');
    page.classList.add('done');
    Confetti.fromElement(btn, first ? 220 : 120, first ? 1.15 : .9);
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', () => btn.classList.remove('pressed'));
  btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') release(); });
  document.getElementById('curiousReset').addEventListener('click', () => page.classList.remove('done'));
})();
