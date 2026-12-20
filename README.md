# Wargnier Peinture – site vitrine

Site statique (Vite) de Wargnier Peinture, artisan peintre entre Reims et Soissons.

## Commandes

```bash
npm install
npm run dev       # serveur de développement
npm run build     # build de production dans dist/
npm run preview   # sert dist/ en local
```

## Structure

```
index.html                     page d'accueil
mentions-legales.html          mentions légales
politique-confidentialite.html politique de confidentialité
realisation.html               page en préparation (noindex, non liée)
src/js/home.js                 point d'entrée de l'accueil
src/js/page.js                 point d'entrée des pages secondaires
src/js/modules/                en-tête, animations, avis, formulaire
src/styles/tokens.css          variables de design (couleurs, typo, espacements)
src/styles/theme.css           surcouche propre à la variante graphique
public/img/                    images optimisées (AVIF + WebP, plusieurs tailles)
assets-src/                    images originales (non déployées)
scripts/optimize_images.py     régénère public/img/ depuis assets-src/
```

## Images

Ajouter ou remplacer une image dans `assets-src/`, la déclarer dans
`scripts/optimize_images.py`, puis :

```bash
python3 scripts/optimize_images.py   # nécessite Pillow >= 11 (support AVIF)
```

## SEO

- Données structurées JSON-LD (`HousePainter`, `WebSite`, `FAQPage`) dans `index.html`.
- `public/sitemap.xml` et `public/robots.txt` à mettre à jour si une page est ajoutée.
- Redirections 301 des anciennes URL : `public/_redirects` (Netlify) et `vercel.json` (Vercel).

## Formulaire de contact

Envoi via EmailJS (SDK chargé à la demande). Identifiants dans `src/js/modules/contact.js`.
