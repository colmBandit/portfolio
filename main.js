/* ── Malcolm Mmari — main.js ── */

document.documentElement.classList.remove('no-js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const escapeHTML = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

const ARROW_UR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 11L11 5M6 5h5v5"/></svg>';

// ── Navbar scroll state ──────────────────────────────────
(function initNav() {
  const wrap = document.getElementById('nav-wrap');
  if (!wrap) return;
  const onScroll = () => wrap.classList.toggle('scrolled', window.scrollY > 24);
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

// ── Card spotlight follows the pointer ───────────────────
(function initSpotlight() {
  if (reduceMotion) return;
  document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - r.left}px`);
    card.style.setProperty('--y', `${e.clientY - r.top}px`);
  }, { passive: true });
})();

// ── Nairobi local time ───────────────────────────────────
(function initClock() {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit' });
  const tick = () => { const t = fmt.format(new Date()); els.forEach(el => { el.textContent = t; }); };
  tick();
  setInterval(tick, 15000);
})();

// ── Animated stat counters ───────────────────────────────
(function initCounters() {
  if (reduceMotion) return;
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      let start = 0;
      const step = t => {
        if (!start) start = t;
        const p = Math.min((t - start) / 1400, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      setTimeout(() => { el.textContent = target; }, 1600);
    }, { threshold: 0.5 });
    io.observe(el);
  });
})();

// ── GitHub repos ─────────────────────────────────────────
(function initGitHub() {
  const list = document.getElementById('repo-list');
  if (!list) return;
  const LANG_COLORS = {
    JavaScript:'#D4FF24', TypeScript:'#4C93FF', Python:'#0066FF',
    HTML:'#EEF2F8', CSS:'#95A1B8', default:'#4C93FF',
  };
  list.innerHTML = '<div class="repo-skel"></div>'.repeat(4);

  const empty = () => {
    list.innerHTML = `
      <div class="repo-empty">
        <h3>Most work is private</h3>
        <p>Client and company code lives in private repositories. Happy to walk you through it.</p>
        <a href="https://github.com/colmBandit" target="_blank" rel="noopener" class="btn btn-ghost">Visit GitHub</a>
      </div>`;
  };

  fetch('https://api.github.com/users/colmBandit/repos?sort=updated&per_page=8')
    .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(repos => {
      repos = repos.filter(r => !r.private);
      if (!repos.length) return empty();
      list.innerHTML = repos.map(r => {
        const lc = LANG_COLORS[r.language] || LANG_COLORS.default;
        return `
          <a href="${escapeHTML(r.html_url)}" target="_blank" rel="noopener" class="repo">
            <span class="repo-name">${escapeHTML(r.name)}${r.fork ? '<span class="repo-fork">fork</span>' : ''}</span>
            <span class="repo-desc">${escapeHTML(r.description || '—')}</span>
            <span class="repo-lang">${r.language ? `<i style="background:${lc}"></i>${escapeHTML(r.language)}` : ''}</span>
            <span class="repo-arrow">${ARROW_UR}</span>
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
  const echo = s => line(`<span class="t-prompt">&gt;&gt;&gt; </span><span class="t-in">${escapeHTML(s)}</span>`);

  if (reduceMotion) {
    sequence.forEach(s => { echo(s.in); s.out.forEach(([t, c]) => line(escapeHTML(t), 't-out ' + c)); });
    return;
  }

  let si = 0, ci = 0;
  const typeChar = () => {
    const step = sequence[si];
    if (ci < step.in.length) {
      typed.textContent += step.in[ci++];
      setTimeout(typeChar, 38 + Math.random() * 40);
      return;
    }
    setTimeout(() => {
      echo(step.in);
      step.out.forEach(([t, c]) => line(escapeHTML(t), 't-out ' + c));
      typed.textContent = ''; ci = 0; si++;
      if (si < sequence.length) setTimeout(typeChar, 500);
      else setTimeout(() => { si = 0; out.innerHTML = ''; typeChar(); }, 5000);
    }, 350);
  };

  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { setTimeout(typeChar, 400); o.disconnect(); }
  }, { threshold: 0.3 }).observe(document.querySelector('.terminal'));
})();

// ── Abstract accent lines ────────────────────────────────
(function initLines() {
  const hosts = document.querySelectorAll('[data-lines]');
  if (!hosts.length) return;
  const NS = 'http://www.w3.org/2000/svg';
  // Each preset is a fan of cubic curves: start, two control points, end (1440×800 space)
  const PRESETS = {
    hero: { from: [-120, 430], c1: [520, 900], c2: [1180, 660], to: [1600, -40], count: 22, spread: 260 },
    head: { from: [380, 700],  c1: [820, 760], c2: [1100, 80],  to: [1560, 120], count: 18, spread: 240 },
    cta:  { from: [-80, 640],  c1: [420, 200], c2: [1000, 760], to: [1520, 260], count: 16, spread: 220 },
  };
  hosts.forEach((host, n) => {
    const p = PRESETS[host.dataset.lines];
    if (!p) return;
    const id = `lines-grad-${n}`;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1440 800');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.innerHTML = `
      <defs>
        <linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
          <stop offset="0"   stop-color="#4C93FF" stop-opacity="0"/>
          <stop offset=".22" stop-color="#4C93FF" stop-opacity=".7"/>
          <stop offset=".5"  stop-color="#D4FF24" stop-opacity="1"/>
          <stop offset=".8"  stop-color="#D4FF24" stop-opacity=".55"/>
          <stop offset="1"   stop-color="#D4FF24" stop-opacity="0"/>
        </linearGradient>
      </defs>`;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'lines-g');
    for (let i = 0; i < p.count; i++) {
      const t = i / (p.count - 1);
      const o = (t - 0.5) * p.spread;
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d',
        `M${p.from[0]} ${p.from[1] + o} C${p.c1[0]} ${p.c1[1] + o * 1.8} ${p.c2[0]} ${p.c2[1] - o * 1.1} ${p.to[0]} ${p.to[1] + o * 0.5}`);
      path.setAttribute('pathLength', '1');
      path.setAttribute('stroke', `url(#${id})`);
      path.style.opacity = (0.22 + 0.7 * (1 - Math.abs(t - 0.5) * 2)).toFixed(2);
      path.style.transitionDelay = `${i * 50}ms`;
      g.appendChild(path);
    }
    svg.appendChild(g);
    host.appendChild(svg);
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { requestAnimationFrame(() => host.classList.add('drawn')); o.disconnect(); }
    }).observe(host);
  });
})();

// ── Footer year ──────────────────────────────────────────
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
