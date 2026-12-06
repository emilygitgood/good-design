/* 06 Sparks Joy: pull the cord to turn the lights off and make the smiskis glow */
(() => {
  const page = document.getElementById('joy');
  const cord = document.getElementById('pullCord');
  cord.addEventListener('click', () => {
    cord.classList.add('tug');
    setTimeout(() => cord.classList.remove('tug'), 180);
    const dark = page.classList.toggle('dark');
    cord.setAttribute('aria-pressed', dark);
    cord.setAttribute('aria-label', dark ? 'Pull the cord to turn the lights on' : 'Pull the cord to turn the lights off');
  });
})();
