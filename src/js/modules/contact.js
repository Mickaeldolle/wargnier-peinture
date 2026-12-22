// Formulaire de contact : validation accessible + envoi via EmailJS (chargé à la demande).

const EMAILJS = {
  // Version figée : en changer impose de recalculer l'empreinte `integrity`.
  sdk: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js',
  integrity: 'sha384-SALc35EccAf6RzGw4iNsyj7kTPr33K7RoGzYu+7heZhT8s0GZouafRiCg1qy44AS',
  publicKey: '8SKxUt94XDmjW5dQ2',
  serviceId: 'service_386oinm',
  templateId: 'template_o0hm4k6',
};

const MESSAGES = {
  valueMissing: 'Ce champ est obligatoire.',
  typeMismatch: 'Adresse e-mail invalide.',
  invalidPhone: 'Numéro de téléphone invalide.',
  success: 'Merci ! Votre demande a bien été envoyée, je vous recontacte très vite.',
  error:
    "Oups, l'envoi n'a pas fonctionné. Appelez-moi au 06 19 10 73 75 ou écrivez à wargnierpeinture51@gmail.com.",
};

// Délai global d'un envoi (chargement du SDK compris).
const TIMEOUT_MS = 15000;

let sdkPromise;
let sdkScript;
function resetSdk() {
  sdkScript?.remove();
  sdkScript = undefined;
  sdkPromise = undefined;
}

function loadEmailJs() {
  if (window.emailjs) return Promise.resolve(window.emailjs);
  sdkPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    sdkScript = script;
    script.src = EMAILJS.sdk;
    script.integrity = EMAILJS.integrity;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = () => {
      window.emailjs.init({ publicKey: EMAILJS.publicKey });
      resolve(window.emailjs);
    };
    script.onerror = () => {
      resetSdk();
      reject(new Error('EmailJS indisponible'));
    };
    document.head.append(script);
  });
  return sdkPromise;
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new DOMException('Délai dépassé', 'TimeoutError')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Numéro français, ou international (+ / 00) de 8 à 15 chiffres.
function isValidPhone(value) {
  const digits = value.replace(/[\s.\-/()]/g, '');
  if (/^(\+|00)33/.test(digits)) return /^(\+|00)330?[1-9]\d{8}$/.test(digits);
  return /^0[1-9]\d{8}$/.test(digits) || /^(\+|00)[1-9]\d{7,14}$/.test(digits);
}

function fieldError(input) {
  const v = input.validity;
  if (v.valid) return '';
  if (v.valueMissing) return MESSAGES.valueMissing;
  if (v.typeMismatch) return MESSAGES.typeMismatch;
  return input.validationMessage;
}

function showError(input) {
  if (input.name === 'phone') {
    input.setCustomValidity(!input.value || isValidPhone(input.value) ? '' : MESSAGES.invalidPhone);
  }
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

  // Le formulaire n'est envoyable qu'une fois ce module en place.
  form.noValidate = true;
  form.setAttribute('data-ready', '');
  form.removeAttribute('data-fallback');
  submit.disabled = false;

  const onSent = () => {
    form.reset();
    fields.forEach((input) => input.removeAttribute('aria-invalid'));
    setStatus('success', MESSAGES.success);
    window.gtag?.('event', 'generate_lead', { method: 'formulaire_contact' });
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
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

    const deadline = Date.now() + TIMEOUT_MS;
    let sending;
    let stillSending = false;
    try {
      const emailjs = await withTimeout(loadEmailJs(), TIMEOUT_MS);
      sending = emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
        from_name: 'Wargnier Peinture – site web',
        from_email: 'contact@wargnierpeinture.fr',
        to_email: 'wargnierpeinture51@gmail.com',
        to_name: 'Wargnier Peinture',
        reply_to: data.email,
        message,
      });
      await withTimeout(sending, deadline - Date.now());
      onSent();
    } catch (error) {
      console.error(error);
      // On conserve la saisie pour que le visiteur ne perde pas son message.
      setStatus('error', MESSAGES.error);
      if (error?.name === 'TimeoutError') {
        if (sending) {
          // L'envoi peut encore aboutir : le bouton reste bloqué tant qu'on ne sait pas.
          stillSending = true;
          sending.then(onSent, () => {}).finally(() => {
            submit.disabled = false;
          });
        } else {
          resetSdk();
        }
      }
    } finally {
      submit.disabled = stillSending;
      submit.textContent = submitLabel;
    }
  });
}
