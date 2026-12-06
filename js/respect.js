/* 04 Respects the User: the photo is blurry until you look closely at the person */
(() => {
  const page = document.getElementById('respect');
  const frame = document.getElementById('respectFrame');
  let timer;
  const clear = () => { clearTimeout(timer); page.classList.add('clear'); };
  const blurAgain = () => { clearTimeout(timer); timer = setTimeout(() => page.classList.remove('clear'), 1400); };
  frame.addEventListener('pointerenter', clear);
  frame.addEventListener('pointerleave', blurAgain);
  frame.addEventListener('focus', clear);
  frame.addEventListener('blur', blurAgain);
  // on touch screens, a tap toggles it
  frame.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') page.classList.toggle('clear'); });
})();
