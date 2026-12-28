// The giant name drifts a little against the pointer, so the photo stands out from it.
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - 0.5;
    hero.style.setProperty('--drift', x.toFixed(3));
  }, { passive: true });
}
