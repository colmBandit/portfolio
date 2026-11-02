/* ── Malcolm Mmari — main.js ── */

document.documentElement.classList.remove('no-js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const escapeHTML = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

// ── Navbar scroll state + progress bar ───────────────────
(function initScroll() {
  const nav = document.getElementById('nav');
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ── Mobile menu ──────────────────────────────────────────
(function initBurger() {
  const btn = document.getElementById('burger');
  const links = document.getElementById('nav-links');
  if (!btn || !links) return;
  const set = open => {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();

// ── Scroll reveal ────────────────────────────────────────
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('visible')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      setTimeout(() => e.target.classList.add('visible'), e.target.dataset.delay || 0);
      io.unobserve(e.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
})();

// ── Hero spotlight follows the pointer ───────────────────
(function initSpotlight() {
  const hero = document.querySelector('.hero');
  if (!hero || reduceMotion) return;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
    hero.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
})();

// ── Marquees: duplicate content for a seamless loop ──────
(function initMarquees() {
  document.querySelectorAll('[data-marquee]').forEach(track => {
    const group = track.firstElementChild;
    if (!group) return;
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });
})();

// ── Animated stat counters ───────────────────────────────
(function initCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (reduceMotion) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      let start = 0;
      const step = t => {
        if (!start) start = t;
        const p = Math.min((t - start) / 1300, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    io.observe(el);
  });
})();

// ── GitHub repos ─────────────────────────────────────────
(function initGitHub() {
  const grid = document.getElementById('gh-grid');
  if (!grid) return;
  const LANG_COLORS = {
    JavaScript:'#D4FF24', TypeScript:'#4D94FF', Python:'#0066FF',
    HTML:'#F2F5FA', CSS:'#7D8AA3', default:'#4D94FF',
  };
  grid.innerHTML = '<div class="gh-skel"></div>'.repeat(3);

  const empty = () => {
    grid.innerHTML = `
      <div class="gh-empty">
        <div class="lock">[ ⌁ ]</div>
        <h3>Most work is private</h3>
        <p>Client and company code lives in private repos. Visit GitHub or reach out for a walkthrough.</p>
        <a href="https://github.com/colmBandit" target="_blank" rel="noopener" class="btn btn-volt">View GitHub <span class="arr">→</span></a>
      </div>`;
  };

  fetch('https://api.github.com/users/colmBandit/repos?sort=updated&per_page=9')
    .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(repos => {
      repos = repos.filter(r => !r.private);
      if (!repos.length) return empty();
      grid.innerHTML = repos.map(r => {
        const lc = LANG_COLORS[r.language] || LANG_COLORS.default;
        return `
          <a href="${escapeHTML(r.html_url)}" target="_blank" rel="noopener" class="gh-card">
            <div class="gh-card-top">
              <span class="gh-card-name">${escapeHTML(r.name)}</span>
              ${r.fork ? '<span class="gh-badge">fork</span>' : ''}
            </div>
            <p class="gh-card-desc">${escapeHTML(r.description || 'No description yet.')}</p>
            <div class="gh-card-foot">
              ${r.language ? `<span class="gh-lang"><i style="background:${lc}"></i>${escapeHTML(r.language)}</span>` : '<span></span>'}
              <span class="gh-arrow">↗</span>
            </div>
          </a>`;
      }).join('');
    })
    .catch(empty);
})();

// ── Python terminal ──────────────────────────────────────
(function initTerminal() {
  const out = document.getElementById('t-output');
  const typed = document.getElementById('t-typed');
  if (!out || !typed) return;

  const sequence = [
    { in: 'import contact', out: [['>>> module loaded: contact.py', 'hl']] },
    { in: 'print(contact.whoami())', out: [['"Malcolm Mmari — Software Engineer"', ''], ['"Nairobi, Kenya  ·  Remote OK"', '']] },
    { in: 'contact.status()', out: [
      ['{ "open_to": "junior roles, contracts, collabs",', 'hl'],
      ['  "focus":   "backend & web engineering",', 'hl'],
      ['  "available": True }', 'ok'],
    ]},
    { in: 'for k, v in contact.links.items(): print(f"{k}: {v}")', out: [
      ['email:      malcolmhnr@gmail.com', ''],
      ['whatsapp:   +254 710 628 802', ''],
      ['instagram:  @malxtechnologies', ''],
      ['linkedin:   in/malcolm-mmari-7346032a9', ''],
      ['github:     github.com/colmBandit', ''],
    ]},
    { in: "print(\"Let's build something.\")", out: [["Let's build something.", 'ok']] },
  ];

  const line = (html, cls) => {
    const span = document.createElement('span');
    span.className = 't-line' + (cls ? ' ' + cls : '');
    span.innerHTML = html;
    out.appendChild(span);
  };

  if (reduceMotion) {
    sequence.forEach(s => {
      line(`<span class="t-prompt">&gt;&gt;&gt; </span><span class="t-in">${escapeHTML(s.in)}</span>`);
      s.out.forEach(([t, c]) => line(escapeHTML(t), 't-out ' + c));
    });
    return;
  }

  let si = 0, ci = 0;
  const typeChar = () => {
    const step = sequence[si];
    if (ci < step.in.length) {
      typed.textContent += step.in[ci++];
      setTimeout(typeChar, 40 + Math.random() * 40);
      return;
    }
    setTimeout(() => {
      line(`<span class="t-prompt">&gt;&gt;&gt; </span><span class="t-in">${escapeHTML(step.in)}</span>`);
      step.out.forEach(([t, c]) => line(escapeHTML(t), 't-out ' + c));
      typed.textContent = ''; ci = 0; si++;
      if (si < sequence.length) setTimeout(typeChar, 500);
      else setTimeout(() => { si = 0; out.innerHTML = ''; typeChar(); }, 5000);
    }, 350);
  };

  const term = document.querySelector('.terminal');
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { setTimeout(typeChar, 400); o.disconnect(); }
  }, { threshold: 0.3 }).observe(term);
})();

// ── Footer year ──────────────────────────────────────────
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
