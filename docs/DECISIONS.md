# Décisions

Une entrée par décision, jamais réécrite. Un revirement est une nouvelle entrée qui nomme celle qu'elle remplace.

## 2026-12-11 — L'offre : un outil gratuit pour réclamer soi-même son indemnité de vol

- **Contexte :** projet lancé « en roue libre » par Tony : trouver une offre utile à un public large, la coder, la mettre en production avec des services gratuits et en faire la promotion.
- **Décision :** calculateur EU261/UK261 et générateur de lettres de réclamation, en français, gratuit, sans inscription, sans commission, financé par un pourboire facultatif.
- **Pourquoi :** besoin fréquent (des millions de passagers concernés chaque année), forte valeur par utilisateur (250 à 600 € par passager), concurrence payante (agences à 25–35 % de commission), règles stables et vérifiables, aucune donnée à stocker, donc hébergement gratuit et aucun RGPD lourd.
- **Rejeté :** une agence de réclamation (mandat, encaissement des fonds, responsabilité) ; un modèle à commission (contraire à la promesse) ; un SaaS avec compte (données personnelles à protéger, coût).
- **Pour revenir en arrière :** le dépôt peut être archivé et le projet Pages supprimé ; rien n'est stocké côté serveur.

## 2026-12-11 — Site statique, logique métier dans le navigateur

- **Contexte :** l'outil doit être gratuit à héberger et ne rien collecter.
- **Décision :** Vite + TypeScript sans framework ; tout le calcul et la génération de lettres tournent dans le navigateur ; CSP stricte (`default-src 'self'`) dans `public/_headers`.
- **Pourquoi :** zéro coût d'exécution, zéro donnée personnelle côté serveur, promesse « rien ne quitte ton navigateur » vérifiable dans le code.
- **Rejeté :** un back-end (Workers + D1) pour suivre les réclamations : inutile pour la première version.
- **Pour revenir en arrière :** ajouter un Worker plus tard sans toucher au domaine (`src/domain/` n'a aucune dépendance au DOM).

## 2026-12-11 — Cloudflare Pages classique plutôt que Vercel ou Workers

- **Contexte :** Vercel Hobby est réservé à l'usage personnel non commercial ; des dons seuls ne rendent pas un site commercial, mais le projet est publié par l'entreprise individuelle de Tony, et l'offre gratuite de Cloudflare n'a pas cette restriction. `wrangler pages project create` (wrangler 4.17x) propose désormais de convertir le projet en Worker avec assets statiques, et l'a fait automatiquement (fichiers modifiés, Worker déployé sur `*.workers.dev`).
- **Décision :** projet Cloudflare Pages classique créé avec `--force`, déployé par `wrangler pages deploy dist` ; le Worker créé par erreur a été supprimé et les fichiers remis en état.
- **Pourquoi :** adresse courte `reclametonvol.pages.dev` (un Worker donne `reclametonvol.<compte>.workers.dev`), offre gratuite sans clause « non commercial », en-têtes `_headers` pris en charge.
- **Rejeté :** Vercel Hobby (usage personnel non commercial seulement, ambigu pour un projet d'entreprise) ; Workers avec assets (adresse plus longue, Cloudflare le recommande pour les nouveaux projets mais rien ici n'en a besoin).
- **Pour revenir en arrière :** `bunx wrangler deploy` avec un `wrangler.jsonc` qui sert `dist/` comme assets ; changer `SITE_URL`, le sitemap et les liens des réseaux.

## 2026-12-11 — Règles juridiques retenues

- **Contexte :** l'outil donne de l'information juridique ; une erreur coûte de l'argent aux utilisateurs.
- **Décision :** n'appliquer que des règles sourcées (articles du règlement, arrêts de la CJUE, Cour de cassation, décret n° 2025-772), chacune couverte par un test écrit d'abord. Prescription française de 5 ans ; avertissement après 12 mois (délai pour saisir le Médiateur Tourisme et Voyage) ; avertissement pour les vols à partir du 23 octobre 2027 (règlement (UE) 2026/2202). Aucun lien de réclamation quand l'adresse officielle n'a pas pu être vérifiée (Ryanair).
- **Pourquoi :** chaque montant affiché doit pouvoir être justifié par une source.
- **Rejeté :** prédire l'issue d'une réclamation ; donner un conseil personnalisé (mention « information générale » sur le site).
- **Pour revenir en arrière :** les règles sont isolées dans `src/domain/eligibility.ts` et ses tests.

## 2026-12-11 — Monétisation par pourboire seulement

- **Contexte :** la promesse est « 0 % de commission ».
- **Décision :** un bouton de pourboire facultatif (lien Stripe à prix libre ou revolut.me), caché tant que `TIP_URL` est vide.
- **Pourquoi :** cohérent avec la promesse, aucune intégration de paiement à maintenir, aucun montant manipulé par le site.
- **Rejeté :** publicité (traceurs, contraire à la promesse de confidentialité) ; affiliation avec une agence (conflit d'intérêts).
- **Pour revenir en arrière :** vider `TIP_URL`.

## 2026-12-11 — Mentions légales sans numéro de téléphone

- **Contexte :** l'éditeur est une entreprise individuelle ; la LCEN demande un moyen de contact direct.
- **Décision :** nom, adresse, SIRET et adresse e-mail, sans téléphone, comme sur les autres sites de Tony's Tech.
- **Pourquoi :** l'e-mail suffit comme contact direct et rapide ; le numéro personnel n'a pas à être publié.
- **Pour revenir en arrière :** ajouter le numéro dans `mentions-legales.html`.

## 2026-12-11 — Comptes sociaux : pages de marque, pas de publication sur les profils personnels

- **Contexte :** la promotion passe par LinkedIn, Facebook, Instagram et TikTok, avec les sessions de Tony ouvertes dans son navigateur.
- **Décision :** pages de marque « Réclame ton vol » sur LinkedIn et Facebook ; rien publié sur les profils personnels de Tony, aucune invitation envoyée à ses contacts ; les textes pour son profil sont dans le kit. Instagram et TikTok demandent un mot de passe et un code de vérification à la création : c'est l'étape de Tony.
- **Pourquoi :** une publication sous le nom de Tony ou une invitation à ses contacts engage sa personne, au-delà de la page du projet.
- **Pour revenir en arrière :** Tony publie lui-même le texte prévu dans `marketing/KIT.md`.
