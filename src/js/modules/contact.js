// Formulaire de contact : validation accessible + envoi via EmailJS (chargé à la demande).

const EMAILJS = {
  sdk: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js',
  publicKey: '8SKxUt94XDmjW5dQ2',
  serviceId: 'service_386oinm',
  templateId: 'template_o0hm4k6',
};

const MESSAGES = {
  valueMissing: 'Ce champ est obligatoire.',
  typeMismatch: 'Adresse e-mail invalide.',
  patternMismatch: 'Numéro de téléphone invalide.',
  success: 'Merci ! Votre demande a bien été envoyée, je vous recontacte très vite.',
  error:
    "Oups, l'envoi n'a pas fonctionné. Appelez-moi au 06 19 10 73 75 ou écrivez à wargnierpeinture51@gmail.com.",
};

let sdkPromise;
function loadEmailJs() {
  if (window.emailjs) return Promise.resolve(window.emailjs);
  sdkPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = EMAILJS.sdk;
    script.async = true;
    script.onload = () => {
      window.emailjs.init({ publicKey: EMAILJS.publicKey });
      resolve(window.emailjs);
    };
    script.onerror = () => {
      sdkPromise = undefined;
      reject(new Error('EmailJS indisponible'));
    };
    document.head.append(script);
  });
  return sdkPromise;
}

function fieldError(input) {
  const v = input.validity;
  if (v.valid) return '';
  if (v.valueMissing) return MESSAGES.valueMissing;
  if (v.typeMismatch) return MESSAGES.typeMismatch;
  if (v.patternMismatch) return MESSAGES.patternMismatch;
  return input.validationMessage;
}

function showError(input) {
  const field = input.closest('.field');
  let error = field.querySelector('.field__error');
  const message = fieldError(input);
  if (!error) {
    error = document.createElement('p');
    error.className = 'field__error';
    error.id = `${input.id}-erreur`;
    field.append(error);
  }
  error.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (message) input.setAttribute('aria-describedby', error.id);
  else input.removeAttribute('aria-describedby');
  return !message;
}

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('[type="submit"]');
  const submitLabel = submit.textContent;
  const fields = [...form.querySelectorAll('input:not([name="website"]), textarea, select')];

  // Précharge le SDK dès que l'utilisateur commence à remplir le formulaire.
  form.addEventListener('focusin', () => loadEmailJs().catch(() => {}), { once: true });

  fields.forEach((input) => {
    input.addEventListener('blur', () => {
      if (input.value) showError(input);
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') showError(input);
    });
  });

  const setStatus = (type, text) => {
    status.textContent = text;
    status.dataset.state = type;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const invalid = fields.filter((input) => !showError(input));
    if (invalid.length) {
      invalid[0].focus();
      setStatus('error', 'Merci de corriger les champs signalés.');
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    // Champ piège anti-robots : on simule un succès sans rien envoyer.
    if (data.website) {
      form.reset();
      setStatus('success', MESSAGES.success);
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Envoi en cours…';
    setStatus('pending', '');

    const message = [
      `Nom : ${data.name}`,
      `Téléphone : ${data.phone}`,
      `E-mail : ${data.email}`,
      `Commune : ${data.city || 'non précisée'}`,
      `Type de travaux : ${data.service || 'non précisé'}`,
      '',
      'Message :',
      data.message,
    ].join('\n');

    try {
      const emailjs = await loadEmailJs();
      await emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
        from_name: 'Wargnier Peinture – site web',
        from_email: 'contact@wargnierpeinture.fr',
        to_email: 'wargnierpeinture51@gmail.com',
        to_name: 'Wargnier Peinture',
        reply_to: data.email,
        message,
      });
      form.reset();
      fields.forEach((input) => input.removeAttribute('aria-invalid'));
      setStatus('success', MESSAGES.success);
      window.gtag?.('event', 'generate_lead', { method: 'formulaire_contact' });
    } catch (error) {
      console.error(error);
      // On conserve la saisie pour que le visiteur ne perde pas son message.
      setStatus('error', MESSAGES.error);
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }
  });
}
