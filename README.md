# OutilCraft

Suite de 12 mini-outils web gratuits, rapides et 100 % respectueux de la vie privée (traitement local dans le navigateur + 3 fonctions serverless Vercel).

## Outils inclus
- **Boîte à outils** (`/outils`) — JSON, Base64, unités, mots de passe/UUID, texte, couleurs WCAG, Gzip
- **Générateur de factures** (`/factures`) — Micro-entreprise (art. 293 B CGI) & TVA, export PDF
- **Simulateurs fiscaux FR & PT** (`/simulateur-fiscal`) — Micro-entreprise France vs Recibos Verdes Portugal
- **Flashcards de chinois** (`/chinois-flashcards`) — Hanzi → Pinyin, traduction FR, audio zh-CN, export Anki
- **PDF vers Anki** (`/pdf-anki`) — Extraction PDF locale + cartes Q/R & Cloze
- **Monitoring Uptime** (`/uptime`) — Vérification HTTP & latence en direct (`/api/check`)
- **Générateur README** (`/readme-generator`) — Presets SaaS/CLI/Lib + badges shields.io
- **Lettres de motivation** (`/lettre-motivation`) — Modèles modulaires FR/EN sans clé LLM payante
- **Résumés YouTube** (`/resume-youtube`) — Métadonnées, sous-titres & résumé extractif (`/api/youtube`)
- **Raccourcisseur de liens** (`/shortener`) — Redirection active (`/api/r`) + UTM + stats locales
- **Mentions légales & RGPD** (`/mentions-legales`) — Modèles LCEN, CNIL et CGU
- **Conversion d'images en masse** (`/convertisseur-images`) — WebP/PNG/JPEG + compression + export ZIP

## Monétisation prête à activer
- **Google AdSense / Ezoic** : renseignez votre Publisher ID dans `public/ads.txt` et `public/assets/common.js`.
- **Stripe / Lemon Squeezy (Options Pro)** : renseignez `proCheckoutUrl` dans `public/assets/common.js`.
- **Affiliation fiscale** : remplacez les liens partenaires sur `/simulateur-fiscal`.
