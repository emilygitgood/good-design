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

/* The frosted-glass look used to be a live filter, which some browsers (Safari especially)
   redraw over and over, making page turns lag. Instead, draw it once into a plain picture. */
(() => {
  const img = document.querySelector('.respect .blurry');
  const W = 1600, H = Math.round(W * 911 / 2275);
  window.addEventListener('load', () => setTimeout(async () => {
    try {
      const blob = await (await fetch(img.getAttribute('src'))).blob();
      const photo = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
        <filter id="g" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0101 0.0169" numOctaves="2" seed="4" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="71" xChannelSelector="R" yChannelSelector="G" result="warp"/>
          <feGaussianBlur in="warp" stdDeviation="6"/>
        </filter>
        <image width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" xlink:href="${photo}" filter="url(#g)"/>
      </svg>`;
      const frost = new Image();
      frost.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      await frost.decode();
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(frost, 0, 0);
      const out = await new Promise(res => c.toBlob(res, 'image/jpeg', .9));
      img.src = URL.createObjectURL(out);
      await img.decode();
      img.classList.add('baked');
    } catch (e) { /* if anything goes wrong, the live filter simply stays */ }
  }, 200));
})();
