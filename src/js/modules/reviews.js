// Avis clients : texte long replié avec un bouton « Lire la suite » accessible.

export function initReviews() {
  document.querySelectorAll('[data-review]').forEach((quote, i) => {
    quote.classList.add('is-clamped');
    // Inutile de replier un avis court.
    if (quote.scrollHeight <= quote.clientHeight + 4) {
      quote.classList.remove('is-clamped');
      return;
    }
    const id = quote.id || `avis-${i + 1}`;
    quote.id = id;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'review__more';
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-expanded', 'false');
    button.textContent = 'Lire la suite';
    quote.after(button);

    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      quote.classList.toggle('is-clamped', expanded);
      button.setAttribute('aria-expanded', String(!expanded));
      button.textContent = expanded ? 'Lire la suite' : 'Réduire';
    });
  });
}
