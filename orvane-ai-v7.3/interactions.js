/* Orvane V7.3 — reliable scroll reveals and a small, lightweight cursor aura. */
(() => {
  const body = document.body;
  if (!body || body.dataset.orvaneInteractionsReady === 'true') return;
  body.dataset.orvaneInteractionsReady = 'true';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Animate meaningful content blocks, not the fixed navigation or the intro overlay.
  const selectors = [
    '.hero-copy', '.hero .visual', '.ticker',
    '.section-heading', '.path-card', '.signal-copy', '.signal-visual',
    '.manifesto-inner > *', '.mini-stats > div',
    '.inner-page > .eyebrow', '.inner-page > h1', '.inner-page > .inner-lead',
    '.inner-hero-art', '.content-grid > .content-block',
    '.content-block > .number', '.content-block > h2', '.content-block > p',
    '.content-block > .note', '.content-block > .concepts', '.content-block > .use-list',
    '.timeline > div', '.concepts > div', '.use-list > div',
    '.quiz-panel > *', '.next-panel > *', '.neural-playground > *',
    '.prompt-lab > *', '.final-note', '.footer > *',
    '.page-heading', '.welcome > *', '.feature-card', '.app-footer',
    '.main .view.active-view > *'
  ].join(',');

  const items = [...document.querySelectorAll(selectors)].filter((el, index, all) => {
    if (el.closest('.cinematic-intro, .splash, header, nav, .sidebar')) return false;
    if (el.classList.contains('hidden') || el.getAttribute('aria-hidden') === 'true') return false;
    // Avoid animating the same element twice when selectors overlap.
    return all.indexOf(el) === index;
  });

  if ('IntersectionObserver' in window && items.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('scroll-reveal-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -5% 0px' });

    // Set up classes first, then activate the CSS gate so there is no flash on load.
    items.forEach((el, index) => {
      el.classList.add('scroll-reveal-item');
      if (el.matches('.path-card, .feature-card, .mini-stats > div, .timeline > div, .concepts > div, .use-list > div')) {
        el.style.setProperty('--reveal-delay', `${(index % 4) * 65}ms`);
      }
    });
    body.classList.add('scroll-reveal-enabled');
    items.forEach(el => observer.observe(el));
  } else {
    items.forEach(el => el.classList.add('scroll-reveal-visible'));
  }

  // Tiny cursor halo: deliberately subtle, no large ring and no extra center dot.
  if (hasFinePointer && !reducedMotion) {
    const glow = document.createElement('span');
    glow.className = 'orvane-pointer-glow';
    glow.setAttribute('aria-hidden', 'true');
    body.appendChild(glow);
    let frame = 0;
    let x = -100, y = -100;
    const onMove = event => {
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        glow.style.transform = `translate3d(${x - 30}px, ${y - 30}px, 0)`;
        glow.classList.add('is-active');
        frame = 0;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', () => glow.classList.remove('is-active'));
    document.addEventListener('pointerleave', () => glow.classList.remove('is-active'));
  }
})();
