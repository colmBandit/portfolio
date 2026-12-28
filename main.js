{
  // Project showcase: the row scrolls by itself; this adds arrows, dots and the name behind it.
  const row = document.querySelector('.slides');
  const slides = [...row.children];
  const [prev, next] = [document.getElementById('prev'), document.getElementById('next')];
  const dots = [...document.querySelectorAll('.dots i')];
  const ghost = document.querySelector('.ghost');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let now = -1;

  const middle = el => el.offsetLeft + el.offsetWidth / 2;
  const go = (i, behavior = calm ? 'auto' : 'smooth') =>
    row.scrollTo({ left: middle(slides[i]) - row.clientWidth / 2, behavior });

  // Each card turns over to show the reason behind the project
  const turn = (slide, open) => {
    const [card, button] = [slide.querySelector('.card'), slide.querySelector('.turn')];
    if (card.classList.contains('turned') === open) return;
    card.classList.toggle('turned', open);
    card.querySelector('.back').hidden = !open;
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Back to the screen' : button.dataset.label;
    card.classList.remove('turning');
    if (!calm && slide.classList.contains('on')) {
      void card.offsetWidth; // restarts the animation
      card.classList.add('turning');
    }
  };
  for (const s of slides) {
    const button = s.querySelector('.turn');
    button.hidden = false;
    button.addEventListener('click', () => turn(s, button.getAttribute('aria-expanded') !== 'true'));
  }

  const update = () => {
    const centre = row.scrollLeft + row.clientWidth / 2;
    const gaps = slides.map(s => Math.abs(middle(s) - centre));
    const i = gaps.indexOf(Math.min(...gaps));
    if (i === now) return;
    now = i;
    slides.forEach(s => turn(s, false));
    slides.forEach((s, n) => s.classList.toggle('on', n === i));
    dots.forEach((d, n) => d.classList.toggle('on', n === i));
    ghost.textContent = slides[i].dataset.name;
    for (const [button, n] of [[prev, i - 1], [next, i + 1]]) {
      button.disabled = !slides[n];
      button.querySelector('b').textContent = slides[n]?.dataset.name ?? '';
    }
  };

  row.classList.add('live');
  document.querySelector('.bar').hidden = false;
  row.addEventListener('scroll', update, { passive: true });
  prev.addEventListener('click', () => go(now - 1));
  next.addEventListener('click', () => go(now + 1));
  row.addEventListener('keydown', e => {
    const n = now + ({ ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0);
    if (n === now || !slides[n]) return;
    e.preventDefault();
    go(n);
  });
  // Clicking a slide at the side brings it to the middle
  slides.forEach((s, n) => s.addEventListener('click', e => {
    if (n !== now) { e.preventDefault(); go(n); }
  }));
  // A project named under a skill brings that project to the middle
  document.querySelectorAll('[data-project]').forEach(a => a.addEventListener('click', () =>
    go(slides.findIndex(s => s.dataset.name === a.dataset.project))));

  // Start on the second project, so there is one on each side. Whenever the row
  // changes width, the same project goes back to the middle.
  let width = 0;
  new ResizeObserver(() => {
    if (row.clientWidth === width) return;
    width = row.clientWidth;
    go(Math.max(now, 0), 'instant');
  }).observe(row);
  go(1, 'instant');
  update();
}
