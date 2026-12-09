/* The Big Sister Foundation — motion + interactions */
(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // If anything goes wrong, never leave content hidden.
  const failsafe = setTimeout(() => html.classList.add('no-anim'), 3500);

  /* ---------- always-on basics ---------- */
  const toggle = $('.nav__toggle'), links = $('.nav__links');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); toggle.setAttribute('aria-expanded', false);
  }));
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- newsletter form (Vercel function) ---------- */
  const form = $('#signup');
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('button', form), msg = $('.signup__msg', form);
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Please enter a valid email, sis.'; form.email.focus(); return; }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Sending…'; msg.textContent = '';
    try {
      const r = await fetch('/api/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company: form.company.value })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Something went wrong');
      msg.textContent = 'You’re in! Big Sis letters are on their way ♡';
      btn.textContent = 'Subscribed ♡'; form.reset();
      burst(btn);
    } catch (err) {
      msg.textContent = 'Hmm, that didn’t go through. Please try again in a moment.';
      btn.textContent = label; btn.disabled = false;
    }
  });

  function burst(el) {
    if (reduce || !window.gsap) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      const h = document.createElement('span');
      h.textContent = '♥';
      h.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;color:${i % 2 ? '#FCCFFF' : '#fff'};font-size:${14 + Math.random() * 16}px;pointer-events:none;z-index:200`;
      document.body.appendChild(h);
      gsap.to(h, {
        x: (Math.random() - .5) * 260, y: -60 - Math.random() * 180, rotation: (Math.random() - .5) * 90,
        opacity: 0, duration: 1.2 + Math.random() * .6, ease: 'power2.out', onComplete: () => h.remove()
      });
    }
  }

  /* ---------- floating hearts in footer (CSS-driven) ---------- */
  const hearts = $('.hearts');
  if (hearts && !reduce) for (let i = 0; i < 14; i++) {
    const h = document.createElement('i');
    h.style.setProperty('--s', 14 + Math.random() * 34 + 'px');
    h.style.setProperty('--d', 9 + Math.random() * 10 + 's');
    h.style.setProperty('--dl', -Math.random() * 18 + 's');
    h.style.left = Math.random() * 100 + '%';
    hearts.appendChild(h);
  }

  /* ---------- text splitting ---------- */
  $$('.split .line').forEach(line => {
    const inner = document.createElement('span'); inner.className = 'li';
    [...line.childNodes].forEach(n => { if (!(n.nodeType === 1 && n.classList.contains('underline'))) inner.appendChild(n); });
    line.prepend(inner);
  });
  $$('.split-words').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });
  $$('.reveal-words').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w} </span>`).join('');
  });

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    clearTimeout(failsafe); html.classList.add('no-anim'); return;
  }

  /* ---------- motion ---------- */
  gsap.registerPlugin(ScrollTrigger);
  clearTimeout(failsafe);

  // Smooth scroll
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -84 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Draw-on helper for SVG paths
  const prepDraw = p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); return l; };

  /* Progress bar + hide-on-scroll nav */
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 'top top', end: 'max',
    onUpdate: self => {
      nav.classList.toggle('is-scrolled', self.scroll() > 10);
      if (!links.classList.contains('open')) nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 400);
    }
  });

  /* HERO intro */
  const underline = $('.underline path'); prepDraw(underline);
  const arrow = $('.hero__note .draw'); prepDraw(arrow);
  const pols = $$('.hero .polaroid');
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .fromTo('.nav', { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .9 })
    .fromTo('.hero h1 .li', { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.2, stagger: .12 }, '-=.6')
    .fromTo('.hero [data-intro]', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: .12 }, '-=.9')
    .to(underline, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' }, '-=.8')
    .fromTo(pols,
      { opacity: 0, y: -420, rotation: i => (i % 2 ? 28 : -24), scale: 1.15 },
      { opacity: 1, y: 0, rotation: i => +pols[i].dataset.rot, scale: 1, duration: 1.1, stagger: .16, ease: 'back.out(1.5)' }, '-=1.2')
    .fromTo('.hero__note', { opacity: 0, scale: .4, rotation: -20 }, { opacity: 1, scale: 1, rotation: 0, duration: .7, ease: 'back.out(2.5)' }, '-=.5')
    .to(arrow, { strokeDashoffset: 0, duration: .6, ease: 'power2.out' }, '-=.4')
    .fromTo('.float-heart', { scale: 0 }, { scale: 1, duration: .8, stagger: .1, ease: 'back.out(2)' }, '-=.6');

  gsap.to('.fh1', { y: -18, rotation: 10, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.fh2', { y: 14, rotation: -12, duration: 3.1, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.hero__note span', { rotation: 10, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.5 });

  // Polaroid scroll parallax + mouse parallax + click-to-front
  let topZ = 10;
  pols.forEach(p => {
    const d = +p.dataset.depth;
    gsap.to(p, { yPercent: -18 * d, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    p.addEventListener('click', () => {
      p.style.zIndex = ++topZ;
      gsap.fromTo(p, { rotation: +p.dataset.rot }, { rotation: +p.dataset.rot + (Math.random() > .5 ? 8 : -8), duration: .25, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    });
  });
  if (fine) {
    const coll = $('.hero__collage');
    window.addEventListener('mousemove', e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      pols.forEach(p => { const d = +p.dataset.depth; gsap.to(p, { x: nx * 30 * d, rotationY: nx * 10, rotationX: -ny * 8, duration: 1, ease: 'power3.out', overwrite: 'auto' }); });
      gsap.to('.float-heart', { x: -nx * 40, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
    });
  }

  /* LETTER */
  gsap.fromTo('.letter', { clipPath: 'inset(12% 8% 12% 8% round 48px)', scale: .94 },
    { clipPath: 'inset(0% 0% 0% 0% round 48px)', scale: 1, ease: 'none', scrollTrigger: { trigger: '.letter', start: 'top 95%', end: 'top 35%', scrub: true } });
  $$('.letter .write').forEach((w, i) => gsap.fromTo(w, { clipPath: 'inset(0 100% 0 0)' },
    { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: w, start: i ? 'top 85%' : 'top 75%' } }));
  gsap.fromTo('.letter__text .w', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '.letter__text', start: 'top 80%', end: 'bottom 45%', scrub: true } });
  const lh = $('.letter__heart path'); prepDraw(lh);
  gsap.to(lh, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.letter', start: 'top 60%', end: 'bottom 60%', scrub: true } });
  gsap.fromTo('.letter__mark', { rotation: -25, scale: .6, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 1.2, ease: 'elastic.out(1, .5)', scrollTrigger: { trigger: '.letter', start: 'top 60%' } });
  gsap.to('.letter__mark', { y: -10, rotation: 6, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  /* Generic reveals */
  $$('.split-words').forEach(h => gsap.fromTo($$('.w > span', h), { yPercent: 110, rotation: 4 },
    { yPercent: 0, rotation: 0, duration: 1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: b => gsap.fromTo(b, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, stagger: .1, ease: 'power3.out' })
  });
  gsap.set('[data-reveal]', { opacity: 0 });

  /* PROGRAMMES */
  gsap.set('.prog', { opacity: 0, y: 80 });
  ScrollTrigger.batch('.prog', {
    start: 'top 88%',
    onEnter: b => {
      gsap.to(b, { opacity: 1, y: 0, duration: 1, stagger: .12, ease: 'expo.out' });
      gsap.fromTo(b.map(x => $('.prog__img', x)), { clipPath: 'inset(100% 0 0 0 round 28px)' }, { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.2, stagger: .12, ease: 'expo.out' });
      gsap.fromTo(b.map(x => $('img', x)), { scale: 1.35 }, { scale: 1, duration: 1.6, stagger: .12, ease: 'expo.out', clearProps: 'transform' });
    }
  });

  /* IMPACT counters */
  $$('.count').forEach(c => {
    const to = +c.dataset.to, o = { v: 0 }; c.textContent = '0';
    gsap.to(o, { v: to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%' }, onUpdate: () => c.textContent = Math.round(o.v) });
  });
  const sq = $('.squig path'); prepDraw(sq);
  gsap.to(sq, { strokeDashoffset: 0, duration: 1.2, delay: .6, ease: 'power2.inOut', scrollTrigger: { trigger: sq, start: 'top 85%' } });
  gsap.fromTo('.stat', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: .12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });

  /* MARQUEE: infinite, reacts to scroll speed */
  const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
  let skewTo = gsap.quickTo('.marquee__track', 'skewX', { duration: .5, ease: 'power3' });
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate: self => {
      const v = self.getVelocity();
      loop.timeScale(gsap.utils.clamp(-6, 6, 1 + v / 300) || 1);
      skewTo(gsap.utils.clamp(-12, 12, -v / 200));
      gsap.delayedCall(.25, () => { loop.timeScale(1); skewTo(0); });
    }
  });

  /* MOMENTS: horizontal pinned gallery on desktop, playful reveals on mobile */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1025px)', () => {
    const track = $('.moments');
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.moments-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$('.moments .polaroid').forEach((p, i) => gsap.fromTo(p, { rotation: i % 2 ? 10 : -10 }, {
      rotation: i % 2 ? -3 : 3, ease: 'none',
      scrollTrigger: { trigger: '.moments-pin', start: 'top top', end: () => '+=' + dist(), scrub: true }
    }));
  });
  mm.add('(max-width: 1024px)', () => {
    gsap.set('.moments .polaroid', { opacity: 0, y: 60 });
    ScrollTrigger.batch('.moments .polaroid', {
      start: 'top 90%',
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, rotation: i => (i % 2 ? 3 : -3), duration: .9, stagger: .1, ease: 'back.out(1.6)' })
    });
  });

  /* GET INVOLVED cards */
  gsap.fromTo('.gi', { opacity: 0, y: 120, rotation: i => [-4, 3, -2][i] }, {
    opacity: 1, y: 0, rotation: 0, duration: 1.1, stagger: .14, ease: 'expo.out',
    scrollTrigger: { trigger: '.cards3', start: 'top 85%' }
  });

  /* FOOTER */
  gsap.fromTo('.footer h2 .li', { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.2, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 75%' } });
  gsap.fromTo('.footer__mark', { rotation: -200, scale: 0 }, { rotation: 0, scale: 1, duration: 1.6, ease: 'elastic.out(1, .55)', scrollTrigger: { trigger: '.footer', start: 'top 70%' } });

  /* Desktop-only micro-interactions */
  if (fine) {
    // Magnetic buttons
    $$('.magnetic').forEach(b => {
      const xTo = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .3); yTo((e.clientY - r.top - r.height / 2) * .4); });
      b.addEventListener('mouseleave', () => { gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1, .4)' }); });
    });
    // 3D tilt cards
    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        gsap.to(c, { rotationY: nx * 10, rotationX: -ny * 10, y: -6, transformPerspective: 900, duration: .5, ease: 'power3.out' });
      });
      c.addEventListener('mouseleave', () => gsap.to(c, { rotationY: 0, rotationX: 0, y: 0, duration: .8, ease: 'elastic.out(1, .5)' }));
    });
  }

  // Lines are now masked off-screen by their tweens; safe to make them visible.
  gsap.set('.split .li', { visibility: 'visible' });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
