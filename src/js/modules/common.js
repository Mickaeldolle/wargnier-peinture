// Comportements partagés par toutes les pages.

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Année courante dans le pied de page. */
export function initYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = year;
  });
}

/** Bouton « Gérer les cookies » : ouvre le panneau Axeptio, en le chargeant au besoin. */
export function initCookieSettings() {
  const toPolicy = () => {
    window.location.href = '/politique-confidentialite.html';
  };
  let pending = false;

  document.querySelectorAll('[data-cookie-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (typeof window.openAxeptioCookies === 'function') {
        window.openAxeptioCookies();
        return;
      }
      if (!window.loadAxeptio) {
        toPolicy();
        return;
      }
      if (pending) return;
      pending = true;

      // Pas de panneau disponible (SDK bloqué, configuration non publiée) : page dédiée.
      let timer = setTimeout(toPolicy, 8000);
      const open = () => {
        if (typeof window.openAxeptioCookies !== 'function') return;
        clearTimeout(timer);
        pending = false;
        window.openAxeptioCookies();
      };
      window.loadAxeptio(() => {
        if (!pending) return;
        clearTimeout(timer);
        timer = setTimeout(toPolicy, 2000);
        window._axcb.push(open);
      }, () => {
        clearTimeout(timer);
        toPolicy();
      });
    });
  });
}

export function initCommon() {
  const root = document.documentElement;
  // Si le repli de la page a déjà tout réaffiché, ne pas re-masquer le contenu.
  if (!root.hasAttribute('data-js-fallback')) root.classList.add('js');
  initYear();
  initCookieSettings();
}
