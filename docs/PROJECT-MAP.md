# Carte du projet

## 1. Stack et points d'entrée

- **Outils :** Bun (gestionnaire et scripts), Vite 8 (build multi-pages), TypeScript 7, Vitest 5, wrangler 4 (déploiement).
- **Pages :** `index.html` (outil, FAQ) → `src/main.ts` ; `mentions-legales.html` et `confidentialite.html` → `src/legal.ts`. Les trois entrées sont déclarées dans `vite.config.ts` (`build.rolldownOptions.input`).
- **Hébergement :** Cloudflare Pages, projet `reclametonvol`, branche de production `main`, adresse https://reclametonvol.pages.dev. Déploiement : `bun run deploy` (tests, build, `wrangler pages deploy dist`).
- **Commandes :** `bun run dev`, `bun run test`, `bun run build`, `bun run airports <airports.csv>`, `bash scripts/render-images.sh`.

## 2. Dépendances

- Aucune dépendance d'exécution : le site est du TypeScript compilé sans bibliothèque.
- Données : `public/airports.json` (4 008 aéroports à vols réguliers et code IATA), généré depuis OurAirports (domaine public) par `scripts/build-airports.ts`, chargé à la demande par le navigateur.
- Rendu des visuels : Edge ou Chrome sans interface, ffmpeg pour les vidéos.

## 3. Modules

| Fichier | Rôle |
|---|---|
| `src/domain/eligibility.ts` | Régions, distance orthodromique, décision EU261/UK261 (montant, verdict, raisons, avertissements) |
| `src/domain/letter.ts` | Lettre de réclamation (FR/EN) et mise en demeure (FR), dates |
| `src/domain/airports.ts` | Normalisation, noms de villes en français, recherche d'aéroports classée |
| `src/data/airlines.ts` | Compagnies : région de licence, lien officiel de réclamation vérifié, filiale britannique |
| `src/data/links.ts` | Médiateur Tourisme et Voyage, DGAC, petits litiges européens |
| `src/ui/text.ts` | Textes des raisons et des avertissements |
| `src/main.ts` | Formulaire, liste d'aéroports accessible au clavier, résultat, lettre, étapes, partage, pourboire |
| `src/config.ts` | `SITE_URL`, `REPO_URL`, `TIP_URL`, `AGENCY_COMMISSION` |
| `public/_headers` | CSP stricte et cache |
| `marketing/slides.html` | Source des visuels (carrousels, stories, og, avatar, bannière, couverture) |
| `marketing/KIT.md` | Comptes, bios, légendes, scripts vidéo, plan de lancement |

## 4. Ce qui est testé

- **Testé (77 tests, `bun run test`) :** tout `src/domain/` : distances, territoires, paliers, retards, annulations, refus d'embarquement, causes, dates et avertissements, lettres (pluriels, langues, articles), recherche d'aéroports.
- **Pas testé automatiquement :** l'interface (`src/main.ts`), vérifiée à la main dans le navigateur (desktop et 375 px) ; les liens des compagnies (vérifiés à la main le 2026-12-11) ; les visuels.

## 5. Règles métier et où elles sont codées

| Règle | Où |
|---|---|
| Couverture EU261 : départ UE, ou arrivée UE sur compagnie européenne ; UK261 symétrique | `assess` dans `src/domain/eligibility.ts` |
| Territoire : UE, régions ultrapériphériques, EEE, Suisse ; exclusions Svalbard et Chypre du Nord | `regionOf` |
| Paliers 250/400/600 € (400 € intra-UE au-delà de 1 500 km), 220/350/520 £ | `assess` |
| Retard ≥ 3 h à l'arrivée ; réduction de 50 % entre 3 et 4 h au-delà de 3 500 km | `assess` |
| Annulation : délais de prévenance et limites de réacheminement (article 5) ; réductions de l'article 7(2) | `assess` |
| Causes : problème technique et grève du personnel ne sont pas extraordinaires | `assess`, textes dans `src/ui/text.ts` |
| Prescription 5 ans, avertissement à 12 mois, règlement (UE) 2026/2202 à partir du 23 octobre 2027 | `assess` (avertissements) |
| Lettre : articles cités selon la perturbation, jurisprudence selon la cause, délai de réponse | `src/domain/letter.ts` |
| Mise en demeure : article 1344 du Code civil, 15 jours, médiation obligatoire depuis le 7 février 2026 | `formalNotice` |
