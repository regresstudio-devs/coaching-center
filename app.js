(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Weak devices keep the main scroll animations and drop the costly extras. iPhones report no memory figure.
  const lite = navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 || Boolean(navigator.connection?.saveData);
  document.documentElement.classList.toggle('lite', lite);

  /* ---------- menu + progress (work without any library) ---------- */
  const btn = $('.menu-toggle'), menu = $('.mobile-menu');
  const shade = document.createElement('div');
  shade.className = 'menu-backdrop';
  shade.dataset.lenisPrevent = menu.dataset.lenisPrevent = '';
  menu.before(shade);
  const setMenu = open => {
    menu.classList.toggle('open', open);
    shade.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu-open', open);
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    btn.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
  };
  btn?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  shade.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });
  matchMedia('(min-width: 1001px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  const bar = $('.scroll-progress span');
  let max = 1, queued = false;
  const progress = () => { queued = false; bar.style.transform = `scaleX(${Math.min(1, scrollY / max)})`; };
  const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); progress(); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(progress); } }, { passive: true });
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);

  // session status in words, from the dates in the page (academy time)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  $$('.session-row').forEach(row => {
    if (today < row.dataset.from || today > row.dataset.to) return;
    const ends = new Date(row.dataset.to).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const name = row.querySelector('strong').textContent;
    row.querySelector('p').insertAdjacentHTML('beforeend', `<br><b>In session now, ends ${ends}</b>`);
    $('.announcement>span').textContent = `${name} in progress, ends ${ends}`;
  });

  /* Without GSAP, or with reduced motion, the page stays fully visible and static. */
  if (reduced || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // mobile toolbars must not re-measure the pins
  document.documentElement.classList.add('motion');

  /* ---------- smooth scroll, driven by GSAP's clock ---------- */
  let lenis;
  if (!lite && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(a.getAttribute('href') === '#top' ? 0 : target, { offset: -68, duration: 1.4 });
    }));
  }

  /* ---------- text splitting ---------- */
  const split = (el, byChar) => {
    const out = [];
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 1) return n.tagName !== 'BR' && walk(n);
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(word => {
        if (!word) return;
        if (/^\s+$/.test(word)) return frag.append(word);
        const w = document.createElement('span'); w.className = 'w';
        if (byChar) [...word].forEach(ch => {
          const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; w.append(c); out.push(c);
        });
        else { w.textContent = word; out.push(w); }
        frag.append(w);
      });
      n.replaceWith(frag);
    });
    walk(el);
    return out;
  };
  const lines = el => {
    const groups = [[]];
    [...el.childNodes].forEach(n => n.nodeName === 'BR' ? groups.push([]) : groups.at(-1).push(n));
    el.textContent = '';
    return groups.map(nodes => {
      const mask = document.createElement('span'), inner = document.createElement('span');
      mask.className = 'ln'; inner.className = 'ln-in';
      inner.append(...nodes); mask.append(inner); el.append(mask, ' ');
      return inner;
    });
  };
  const scrub = (trigger, start, end) => ({ trigger, start, end, scrub: 1, invalidateOnRefresh: true });
  const once = (trigger, start = 'top 85%') => ({ trigger, start, once: true });

  /* Elements with their own choreography leave the generic reveal. */
  const special = '.display,.statement,.contact-title,.ambition-copy h2,.ambition-copy p,.achiever-image,.hero .reveal';
  $$(special).forEach(el => el.classList.remove('reveal'));

  /* ---------- 1. hero: letters launch in, then the title splits apart on scroll ---------- */
  const title = $('.hero-title');
  title.setAttribute('aria-label', 'Make your ambition accelerate.');
  const chars = split(title, true);
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from(chars, { yPercent: 110, rotateX: -80, autoAlpha: 0, duration: 1.2, stagger: .028 })
    .from('.hero-photo', { autoAlpha: 0, y: 24, duration: 1 }, .15)
    .from('.hero .eyebrow,.hero-lead,.hero-actions,.hero-meta', { y: 30, autoAlpha: 0, stagger: .1, duration: .9 }, .5)
;

  const mm = gsap.matchMedia();

  /* Transition 1: emblem glides to the centre, its layers fly at the viewer one by one,
     then the next section irises out from the middle and settles back. */
  const hero = $('.hero'), art = $('.hero-art'), band = $('.source-image-band');
  if (band) {
    hero.append(band);
    band.classList.add('hero-reveal');
    // Fixed to the screen and clipped by the band, so the photo stays put while the section scrolls.
    const photo = document.createElement('i');
    photo.className = 'band-bg';
    band.prepend(photo);
    // CSS sticky holds the hero instead of a JavaScript pin, so nothing jumps when scrolling back.
    const track = document.createElement('div');
    track.className = 'hero-track';
    hero.before(track); track.append(hero);
    let top = 0;
    const distance = () => innerHeight * 2.4;
    const layout = () => {
      const natural = track.getBoundingClientRect().top + scrollY;
      top = Math.min(natural, innerHeight - hero.offsetHeight);
      hero.style.top = `${top}px`;
      track.style.height = `${hero.offsetHeight + distance()}px`;
    };
    layout();
    ScrollTrigger.addEventListener('refreshInit', layout);
    // How far the emblem must travel so its centre meets the screen's centre while the hero is held.
    const toX = () => hero.offsetWidth / 2 - (art.offsetLeft + art.offsetWidth / 2);
    const toY = () => innerHeight / 2 - top - (art.offsetTop + art.offsetHeight / 2);
    const stage = $('.emblem3d-stage');
    // Draw each SVG layer into a canvas once, so scrolling never has to redraw the vectors.
    const size = Math.round(Math.min(1040, stage.clientWidth * Math.min(devicePixelRatio || 1, lite ? 1.25 : 2)));
    const layers = $$('img', stage).map(img => {
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = Math.round(size * 1060 / 1040);
      canvas.style.cssText = img.style.cssText;
      img.after(canvas);
      const paint = () => { canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height); img.remove(); };
      img.decode().then(paint, () => canvas.remove()); // if decoding fails, keep the image
      return canvas;
    }).reverse(); // front layer leaves first
    // While the scroll sequence is running, hover and idle sway are switched off.
    // Follows the animation itself (not the scrollbar), so hover stays off until the rewind has landed.
    const lock = function () { stage.toggleAttribute('data-locked', this.progress() > .002); };
    gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: lock,
      scrollTrigger: {
        trigger: track,
        start: () => track.getBoundingClientRect().top + scrollY - top,
        end: () => '+=' + distance(),
        scrub: lenis ? true : .5, invalidateOnRefresh: true
      }
    })
      .fromTo('.hero-copy', { x: 0, autoAlpha: 1 }, { x: -80, autoAlpha: 0, duration: .3, ease: 'sine.inOut' }, 0)
      .fromTo(art, { x: 0, y: 0, scale: 1 }, { x: toX, y: toY, scale: 1.1, force3D: true, duration: .5, ease: 'sine.inOut' }, 0)
      .fromTo(layers, { scale: 1 }, { scale: 5, force3D: true, duration: .36, stagger: .09, ease: 'sine.inOut' }, .5)
      .fromTo(layers, { opacity: 1 }, { opacity: .001, duration: .16, stagger: .09 }, .7)
      .fromTo(photo, lite ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 50%)' },
        { ...(lite ? { opacity: 1 } : { clipPath: 'circle(75% at 50% 50%)' }), duration: .36, ease: 'sine.inOut' }, 1.08)
      .fromTo($('strong', band), { scale: 2.2, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: .3, ease: 'sine.inOut' }, 1.24)
      .to({}, { duration: .04 });
  }

  // These repaint on every scrolled frame, so weak devices get the plain, fully visible text.
  if (!lite) {
    /* ---------- 3. manifesto: words ink in as you read ---------- */
    const quote = $('.ambition-copy');
    gsap.fromTo(split($('h2', quote)), { opacity: .12 },
      { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: scrub(quote, 'top 85%', 'top 30%') });
    $$('p', quote).forEach(p => gsap.fromTo(split(p), { opacity: .14 },
      { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: scrub(p, 'top 90%', 'bottom 60%') }));

    /* ---------- section transitions: one shape everywhere, each dark sheet widens into place ---------- */
    $$('.belief,.achievers,.course,.contact').forEach(sec => gsap.fromTo(sec,
      { clipPath: 'inset(0% 4% 0% 4% round 32px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: scrub(sec, 'top bottom', 'top 30%') }));

    /* ---------- 4. belief ---------- */
    gsap.fromTo(split($('.statement')), { opacity: .12 },
      { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: scrub('.statement', 'top 85%', 'bottom 45%') });
  }

  /* ---------- headings rise out of masks ---------- */
  $$('.display').forEach(h => gsap.from(lines(h), { yPercent: 115, duration: 1.1, stagger: .12, ease: 'expo.out', scrollTrigger: once(h) }));

  /* ---------- 5. pathways: a stacked deck deals itself out ---------- */
  mm.add('(min-width: 1001px)', () => {
    const cards = $$('.path-card'), grid = $('.path-grid');
    gsap.from(cards, {
      x: i => grid.clientWidth / 2 - cards[i].offsetLeft + grid.offsetLeft - cards[i].offsetWidth / 2,
      y: 140, rotate: i => (i - 1.5) * 9, stagger: .06, ease: 'power2.out',
      scrollTrigger: scrub(grid, 'top 95%', 'top 35%')
    });
  });
  const rise = (sel) => $$(sel).forEach(el => gsap.from(el, { y: 32, autoAlpha: 0, duration: .7, ease: 'power3.out', scrollTrigger: once(el, 'top 94%') }));
  mm.add('(max-width: 1000px)', () => rise('.path-card'));

  /* ---------- 6. achievers ---------- */
  if (!lite) gsap.from('.achiever-image', { clipPath: 'inset(0% 100% 0% 0%)', ease: 'none', scrollTrigger: scrub('.featured-achiever', 'top 85%', 'top 30%') });
  gsap.from('.achiever-copy>*', { x: 80, autoAlpha: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: once('.achiever-copy', 'top 75%') });
  rise('.student-row');

  /* ---------- horizontal journeys: vertical scroll drives the row sideways (desktop) ---------- */
  // CSS sticky holds the row (no JavaScript pin, so no jumps on touch screens); scroll only moves it on x.
  const sideways = (section, row) => {
    const track = document.createElement('div');
    track.className = 'slide-track';
    row.before(track); track.append(row);
    const travel = () => Math.max(0, parseFloat(getComputedStyle(section).paddingLeft) + row.scrollWidth - section.clientWidth);
    let top = 0;
    const layout = () => {
      top = Math.round(innerHeight / 2 + 34 - row.offsetHeight / 2);
      row.style.top = `${top}px`;
      track.style.height = `${row.offsetHeight + travel()}px`;
    };
    layout();
    ScrollTrigger.addEventListener('refreshInit', layout);
    gsap.to(row, { x: () => -travel(), ease: 'none', force3D: true, scrollTrigger: {
      trigger: track, start: () => `top ${top}px`, end: () => `+=${travel()}`, scrub: lenis || lite ? true : .4, invalidateOnRefresh: true } });
    // Fetch and decode the row's pictures before they slide in, not while they do.
    ScrollTrigger.create({ trigger: track, start: 'top 250%', once: true,
      onEnter: () => row.querySelectorAll('img').forEach(img => { img.loading = 'eager'; img.decode().catch(() => {}); }) });
    return () => {
      ScrollTrigger.removeEventListener('refreshInit', layout);
      row.style.top = '';
      track.replaceWith(row);
    };
  };
  /* ---------- 7. method ---------- */
  mm.add('(min-width: 1001px)', () => {
    const undo = sideways($('.method'), $('.method-track'));
    gsap.from('.method-card', { y: 48, autoAlpha: 0, stagger: .1, duration: .7, ease: 'power3.out', scrollTrigger: once('.method-track') });
    return undo;
  });

  /* ---------- 8. scholarship ---------- */
  gsap.from('.scholar-visual', { y: 32, autoAlpha: 0, duration: .7, ease: 'power3.out', scrollTrigger: once('.scholar-visual') });
  const count = (el, trigger) => {
    const node = el.firstChild, text = node.textContent;
    const prefix = text.match(/^\D*/)[0], end = Number(text.replace(/\D/g, '')), n = { v: 0 };
    gsap.to(n, { v: end, duration: 1.2, ease: 'power3.out', scrollTrigger: once(trigger, 'top bottom'),
      onUpdate: () => node.textContent = prefix + Math.round(n.v).toLocaleString('en-IN') });
  };
  /* ---------- 9. course: cover swings open, sessions slide in ---------- */
  gsap.from('.course-facts>div', { y: 60, autoAlpha: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: once('.course-facts') });
  mm.add('(min-width: 1001px)', () => sideways($('.course'), $('.course-book')));
  /* Upright phones and tablets get the same sideways journeys; .h-scroll lays the row out flat. */
  const flat = (section, row) => {
    row.classList.add('h-scroll');
    const undo = sideways(section, row);
    return () => { undo(); row.classList.remove('h-scroll'); };
  };
  mm.add('(max-width: 1000px) and (orientation: portrait) and (min-height: 600px)', () => {
    const undo = [flat($('.method'), $('.method-track')), flat($('.course'), $('.course-book'))];
    return () => undo.forEach(f => f());
  });
  mm.add('(max-width: 560px) and (orientation: portrait) and (min-height: 600px)', () => flat($('.pathways'), $('.path-grid')));
  gsap.from('.crash-course', { scale: .85, autoAlpha: 0, ease: 'none', scrollTrigger: scrub('.crash-course', 'top 98%', 'top 70%') });

  /* ---------- 10. offers, policies, contact ---------- */
  gsap.from('.offer-card', { y: 48, autoAlpha: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: once('.offer-grid') });
  $$('.discount').forEach(d => count(d, d));
  gsap.from('.policy-grid article', { y: 90, autoAlpha: 0, stagger: .15, duration: 1, ease: 'power3.out', scrollTrigger: once('.policy-grid') });
  const big = $('.contact-title');
  big.setAttribute('aria-label', "Let's talk about your goal.");
  gsap.from(lines(big), { yPercent: 105, stagger: .12, duration: 1, ease: 'expo.out', scrollTrigger: once(big) });
  gsap.from('.contact-bottom>div', { y: 60, autoAlpha: 0, stagger: .15, duration: .9, scrollTrigger: once('.contact-bottom', 'top 95%') });

  /* ---------- everything else that was marked .reveal ---------- */
  $$('.reveal').forEach(el => gsap.fromTo(el, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, ease: 'power3.out', scrollTrigger: once(el, 'top 92%') }));

  /* ---------- pointer: magnetic buttons ---------- */
  if (matchMedia('(pointer: fine)').matches) $$('.pill,.nav-cta').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .35 }), y = gsap.quickTo(b, 'y', { duration: .35 });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .4); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  // pins add height, so triggers must be re-ordered by page position before measuring
  const refresh = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
  refresh();
  addEventListener('load', refresh);
  document.fonts?.ready.then(refresh);
})();