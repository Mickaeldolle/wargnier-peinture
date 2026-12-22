// En-tête : état « défilé » et menu mobile accessible.

export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  // L'en-tête devient opaque dès que l'on quitte le haut de page.
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none;';
  document.body.prepend(sentinel);
  new IntersectionObserver(([entry]) => {
    header.classList.toggle('is-scrolled', !entry.isIntersecting);
  }).observe(sentinel);

  initMobileMenu(header);
}

function initMobileMenu(header) {
  const toggle = header.querySelector('[data-menu-toggle]');
  const menu = header.querySelector('[data-menu]');
  if (!toggle || !menu) return;

  const desktop = window.matchMedia('(min-width: 1024px)');
  let isOpen = false;

  // Menu ouvert : le reste de la page sort de la tabulation et des lecteurs d'écran.
  const setBackgroundInert = (inert) => {
    document.querySelectorAll('main, .site-footer, [data-mobile-bar]').forEach((el) => {
      el.inert = inert;
    });
  };

  const open = () => {
    isOpen = true;
    menu.hidden = false;
    // Laisse le navigateur appliquer `hidden=false` avant l'animation.
    requestAnimationFrame(() => menu.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fermer le menu');
    header.classList.add('menu-is-open');
    document.body.classList.add('no-scroll');
    setBackgroundInert(true);
    menu.querySelector('a')?.focus({ preventScroll: true });
  };

  const close = ({ restoreFocus = true } = {}) => {
    if (!isOpen) return;
    isOpen = false;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
    header.classList.remove('menu-is-open');
    document.body.classList.remove('no-scroll');
    setBackgroundInert(false);
    const done = () => {
      if (!isOpen) menu.hidden = true;
    };
    menu.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 350); // filet de sécurité si aucune transition (mouvement réduit)
    if (restoreFocus) toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener('click', () => (isOpen ? close() : open()));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) close({ restoreFocus: false });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) close();
  });
  document.addEventListener('click', (event) => {
    if (isOpen && !header.contains(event.target)) close({ restoreFocus: false });
  });
  desktop.addEventListener('change', (event) => {
    if (event.matches) close({ restoreFocus: false });
  });
}
