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

/** Bouton « Gérer les cookies » : rouvre le panneau Axeptio s'il est chargé. */
export function initCookieSettings() {
  document.querySelectorAll('[data-cookie-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (typeof window.openAxeptioCookies === 'function') {
        window.openAxeptioCookies();
      } else {
        window.location.href = '/politique-confidentialite.html';
      }
    });
  });
}

export function initCommon() {
  document.documentElement.classList.add('js');
  initYear();
  initCookieSettings();
}
