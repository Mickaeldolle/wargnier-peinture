import '@fontsource-variable/josefin-sans/wght.css';
import '../styles/main.css';

import { initCommon } from './modules/common.js';
import { initHeader } from './modules/header.js';
import { initReveal } from './modules/reveal.js';
import { initReviews } from './modules/reviews.js';
import { initSignature } from './modules/signature.js';
import { initContactForm } from './modules/contact.js';

initCommon();
initHeader();
initReviews();
initReveal();
// Signale au script inline que l'apparition au défilement est en place.
document.documentElement.setAttribute('data-js-ready', '');
initContactForm();
initSignature();
