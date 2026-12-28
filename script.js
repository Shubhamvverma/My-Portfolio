/* ═══════════ Shubham Verma — portfolio v3 interactions ═══════════ */
'use strict';
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── skills data → chips + marquee ── */
const SKILLS = ['React','Node.js','Express','MongoDB','Java','Spring Boot','Python','JavaScript',
  'HTML','CSS','Tailwind CSS','MySQL','REST APIs','Git / GitHub','Salesforce','Manual Testing / QA','AWS Basics'];
$('#skillChips').innerHTML = SKILLS.map((s, i) =>
  `<span class="chip" style="transition-delay:${i * 45}ms">${s}</span>`).join('');
const mqHalf = SKILLS.map(s => `<span class="mq-item">${s}<i>✦</i></span>`).join('');
$('#marqueeTrack').innerHTML = mqHalf + mqHalf;

/* ── typing rotator ── */
(() => {
  const roles = ['MERN Stack','Java & Spring Boot','Python','REST APIs','Salesforce','AI-powered tools'];
  const el = $('#typed');
  if (reduced) { el.textContent = roles[0]; return; }
  let ri = 0, ci = 0, deleting = false;
  (function tick() {
    const word = roles[ri];
    ci += deleting ? -1 : 1;
    el.textContent = word.slice(0, ci);
    let wait = deleting ? 42 : 88;
    if (!deleting && ci === word.length) { wait = 1700; deleting = true; }
    else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; wait = 380; }
    setTimeout(tick, wait);
  })();
})();

/* ── reveal on scroll ── */
const io = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
$$('.reveal, .skills-box').forEach(el => io.observe(el));

/* ── animated counters ── */
const counterIO = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    counterIO.unobserve(e.target);
    const target = parseFloat(e.target.dataset.target);
    const decimals = parseInt(e.target.dataset.decimals || '0', 10);
    if (reduced) { e.target.textContent = target.toFixed(decimals); continue; }
    const start = performance.now(), dur = 1600;
    (function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      e.target.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
}, { threshold: 0.5 });
$$('.counter').forEach(el => counterIO.observe(el));

/* ── particle canvas (hero) ── */
(() => {
  const canvas = $('#particles'), hero = $('.hero');
  if (!canvas || reduced) return;
  const ctx = canvas.getContext('2d');
  let W, H, pts = [], mouse = { x: -9999, y: -9999 }, running = true;
  const COLORS = ['0,230,118', '34,211,238', '139,92,246'];
  function resize() {
    const r = hero.getBoundingClientRect();
    W = canvas.width = r.width; H = canvas.height = r.height;
    const n = Math.min(90, Math.floor(W * H / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.9 + .7, c: COLORS[Math.floor(Math.random() * 3)]
    }));
  }
  resize(); addEventListener('resize', resize);
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([e]) => { running = e.isIntersecting; }).observe(hero);
  (function frame() {
    requestAnimationFrame(frame);
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400) { const d = Math.sqrt(d2) || 1; p.x += dx / d * 1.1; p.y += dy / d * 1.1; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = `rgba(${p.c},.75)`; ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 < 12100) {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(90,200,180,${(1 - d2 / 12100) * .16})`; ctx.lineWidth = 1; ctx.stroke();
      }
    }
  })();
})();

/* ── 3D tilt + spotlight (cards) ── */
if (finePointer && !reduced) {
  $$('.tilt').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (x * 100) + '%');
      card.style.setProperty('--my', (y * 100) + '%');
      card.style.transform = `perspective(950px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1)';
      card.style.transform = '';
      setTimeout(() => card.style.transition = '', 720);
    });
  });

  /* photo card tilt + chip parallax */
  const wrap = $('#photoWrap'), card = $('#photoCard'), chips = $$('.float-chip');
  wrap.addEventListener('pointermove', e => {
    const r = wrap.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `rotateX(${-y * 11}deg) rotateY(${x * 13}deg)`;
    chips.forEach(ch => {
      const d = parseFloat(ch.dataset.depth || 20);
      ch.style.transform = `translate(${x * d}px, ${y * d}px)`;
    });
  });
  wrap.addEventListener('pointerleave', () => {
    card.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)';
    card.style.transform = '';
    chips.forEach(ch => { ch.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)'; ch.style.transform = ''; });
    setTimeout(() => { card.style.transition = ''; chips.forEach(ch => ch.style.transition = ''); }, 820);
  });

  /* magnetic buttons */
  $$('.magnetic').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * .22}px, ${y * .32}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transition = 'transform .55s cubic-bezier(.22,1,.36,1)';
      btn.style.transform = '';
      setTimeout(() => btn.style.transition = '', 570);
    });
  });

  /* custom cursor */
  const glow = $('#cursor-glow'), dot = $('#cursor-dot');
  let mx = -500, my = -500, gx = -500, gy = -500;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px'; dot.style.opacity = 1;
  });
  (function cursorLoop() {
    gx += (mx - gx) * .09; gy += (my - gy) * .09;
    glow.style.left = gx + 'px'; glow.style.top = gy + 'px';
    requestAnimationFrame(cursorLoop);
  })();
  $$('a, button, .chip, .project, .ach').forEach(el => {
    el.addEventListener('pointerenter', () => dot.classList.add('hovering'));
    el.addEventListener('pointerleave', () => dot.classList.remove('hovering'));
  });
}

/* ── scroll: progress, nav state, timeline draw, back-to-top ── */
const progress = $('#progress'), nav = $('#nav'), toTop = $('#toTop'),
      timeline = $('#timeline'), timelineFill = $('#timelineFill');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  nav.classList.toggle('scrolled', scrollY > 24);
  toTop.classList.toggle('show', scrollY > 650);
  if (timeline && timelineFill) {
    const r = timeline.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * .72 - r.top) / r.height, 0), 1);
    timelineFill.style.transform = `scaleY(${reduced ? 1 : p})`;
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

/* ── active nav link ── */
const navIO = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) {
    $$('.nav-links a').forEach(a => a.classList.toggle('active', a.dataset.nav === e.target.id));
  }
}, { rootMargin: '-38% 0px -55% 0px' });
['about', 'projects', 'journey', 'achievements', 'contact'].forEach(id => {
  const el = document.getElementById(id); if (el) navIO.observe(el);
});

/* ── mobile menu ── */
const menuBtn = $('#menuBtn'), navLinks = $('#navLinks');
menuBtn.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuBtn.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
});
navLinks.addEventListener('click', e => {
  if (e.target.tagName === 'A') { navLinks.classList.remove('open'); menuBtn.classList.remove('open'); }
});
