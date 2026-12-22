// V4 : lumière du hero, progression, section active, barre mobile, spot des cartes.
import { prefersReducedMotion } from './common.js';

export function initSignature() {
  const reduce = prefersReducedMotion();
  const hero = document.querySelector('.hero');
  const bar = document.querySelector('[data-mobile-bar]');
  const progress = document.querySelector('.scroll-progress');

  // Halo qui suit le pointeur (désactivé si mouvement réduit)
  if (hero && !reduce && matchMedia('(hover: hover)').matches) {
    let raf = 0;
    hero.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
        hero.style.setProperty('--my', `${e.clientY - r.top}px`);
        raf = 0;
      });
    }, { passive: true });
  }

  // Spot lumineux des cartes
  if (!reduce) {
    document.querySelectorAll('.service-card, .review, .step').forEach((el) => {
      let raf = 0;
      let last;
      el.addEventListener('pointermove', (e) => {
        last = e;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--cx', `${last.clientX - r.left}px`);
          el.style.setProperty('--cy', `${last.clientY - r.top}px`);
          raf = 0;
        });
      }, { passive: true });
    });
  }

  // Progression de lecture + barre mobile (après le hero, avant le formulaire)
  const contact = document.getElementById('contact');
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress && max > 0) progress.style.setProperty('--progress', (scrollY / max).toFixed(4));
    if (bar) {
      const pastHero = hero ? scrollY > hero.offsetHeight * 0.6 : scrollY > 400;
      const atContact = contact ? contact.getBoundingClientRect().top < innerHeight * 0.6 : false;
      bar.classList.toggle('is-visible', pastHero && !atContact);
    }
  };
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  // Lien de navigation actif
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const map = new Map();
  links.forEach((a) => {
    const sec = document.querySelector(a.getAttribute('href'));
    if (sec) map.set(sec, a);
  });
  if ('IntersectionObserver' in window && map.size) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.removeAttribute('aria-current'));
        map.get(en.target)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    // Toutes les sections : celles sans lien (hero, approche…) effacent l'état actif.
    document.querySelectorAll('main > section').forEach((sec) => io.observe(sec));
  }
}
