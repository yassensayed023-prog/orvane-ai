(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  if (!body) return;

  const overlay = document.createElement('div');
  overlay.className = 'orvane-transition';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div class="transition-stars" aria-hidden="true"></div>
    <div class="transition-mark">
      <div class="transition-orb"><i></i><i></i><i></i><b></b></div>
      <div class="transition-wordmark">ORVANE <span>AI</span></div>
      <div class="transition-caption">INTELLIGENCE IN MOTION</div>
      <div class="transition-line"><i></i></div>
    </div>`;
  body.appendChild(overlay);

  // Give the current page a visible, short arrival motion; don't disable it just
  // because the operating system requests reduced motion for other interfaces.
  requestAnimationFrame(() => {
    body.classList.add('page-ready');
    window.setTimeout(() => body.classList.remove('page-ready'), 1000);
  });

  let navigating = false;
  // Coming back with the Back button can restore the page from bfcache with the overlay still active.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    overlay.classList.remove('is-active');
    body.classList.remove('is-leaving');
    navigating = false;
  });
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || navigating || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;
    event.preventDefault();
    navigating = true;
    overlay.classList.add('is-active');
    body.classList.add('is-leaving');
    const delay = reduceMotion ? 180 : 680;
    window.setTimeout(() => { window.location.assign(url.href); }, delay);
  });
})();
