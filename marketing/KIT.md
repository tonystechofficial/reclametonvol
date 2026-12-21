# Kit de lancement — Réclame ton vol

Tout ce qu'il faut pour faire connaître l'outil : comptes, bios, visuels, textes prêts à coller, plan des deux premières semaines. Les visuels sont dans [`out/`](out/) et se regénèrent avec `bash scripts/render-images.sh`.

## Le message en une phrase

**Ton vol a eu 3 h de retard, a été annulé ou surbooké : la compagnie te doit peut-être 250, 400 ou 600 € par passager. Réclame-les toi-même en 3 minutes, sans laisser 35 % à une agence.**

Ce qui le rend crédible, à répéter partout :

- gratuit, sans inscription, 0 % de commission ;
- rien ne quitte le navigateur (pas de compte, pas de cookie, pas de traceur) ;
- code ouvert sur GitHub, règles et jurisprudence citées ;
- la lettre cite les bons articles et la bonne jurisprudence, en français ou en anglais.

## À qui on parle

| Public | Pourquoi c'est pour eux | Où les trouver |
|---|---|---|
| Voyageurs des fêtes | Pic de retards et d'annulations en décembre et en été | Instagram, TikTok, Facebook |
| Outre-mer (Réunion, Antilles, Guyane) | Paris–Réunion ou Paris–Antilles : 400 € par passager (vol intérieur à l'UE de plus de 1 500 km) | Groupes Facebook des communautés ultramarines |
| Familles | L'indemnité est due **par passager**, enfants compris : 4 personnes × 600 € = 2 400 € | Facebook, Instagram |
| Étudiants, Erasmus, expatriés | Low cost, budgets serrés, réclamations souvent abandonnées | TikTok, groupes d'expatriés |
| Voyageurs d'affaires | Réclament rarement, alors que l'indemnité leur revient | LinkedIn |

## Comptes

| Réseau | État | Lien |
|---|---|---|
| LinkedIn (page) | Créée, logo, bannière, description, premier post avec le carrousel A | https://www.linkedin.com/company/reclametonvol/ |
| Facebook (page) | Créée, photo, couverture, bio, bouton vers le site, premier post avec le carrousel A | https://www.facebook.com/profile.php?id=61597654792179 |
| Instagram | Créé, bio et photo ; lien de bio à mettre dans l'appli | https://www.instagram.com/reclametonvol/ |
| TikTok | Créé ; bio et photo à remettre depuis l'appli | https://www.tiktok.com/@reclametonvol |

Pour Facebook, le nom d'utilisateur `reclametonvol` demande le mot de passe de Tony : Paramètres › Nom › Nom de profil.

Photo de profil sur Instagram et TikTok : [`out/avatar-rond.png`](out/avatar-rond.png) (le logo tient dans le cercle).

## Bios

- **Instagram** (150 caractères max) : `Vol retardé, annulé ou surbooké ? Jusqu'à 600 € par passager ✈️ Calcule ton indemnité et réclame-la toi-même, 0 % de commission 👇`
- **TikTok** (80 caractères max) : `Vol retardé ou annulé ? Jusqu'à 600 €. Réclame-les sans commission 👇`
- **Lien de bio** : `https://reclametonvol.pages.dev`
- **Facebook** (déjà en place) : `Vol retardé ou annulé ? Calcule ton indemnité (jusqu'à 600 €) et réclame-la sans commission.`

## Visuels prêts

| Fichier | Format | Usage |
|---|---|---|
| `out/carrousel-a-1.png` … `-7.png` | 1080×1350 | Carrousel « Ce que la compagnie te doit » (Instagram, Facebook) |
| `out/carrousel-b-1.png` … `-7.png` | 1080×1350 | Carrousel « 5 excuses des compagnies » |
| `out/carrousel-a.pdf`, `out/carrousel-b.pdf` | PDF 7 pages | Posts document sur LinkedIn (le A est publié) |
| `out/story-a-*.png`, `out/story-b-*.png` | 1080×1920 | Stories Instagram et Facebook |
| `out/video-a.mp4`, `out/video-b.mp4` | 1080×1920, 21 s, sans son | Reels et TikTok : ajouter une musique tendance dans l'appli avant de publier |
| `out/couverture-facebook.png` | 1640×624 | Couverture Facebook (en place) |
| `out/banniere-linkedin.png` | 1584×396 | Bannière LinkedIn (en place) |

## Légendes prêtes à coller

### Carrousel A — Ce que la compagnie te doit

```
Ton vol a eu plus de 3 h de retard ? Glisse jusqu'au bout 👉

La compagnie te doit peut-être 250, 400 ou 600 € par passager, enfants compris. C'est le règlement européen 261/2004.

Les agences récupèrent cet argent pour toi… et gardent jusqu'à 35 %. Avec Réclame ton vol, tu calcules ton indemnité et tu génères ta lettre toi-même : gratuit, sans inscription, 0 % de commission.

🔗 Lien en bio : reclametonvol.pages.dev

Enregistre ce post pour ton prochain vol ✈️

#volretardé #volannulé #droitsdespassagers #voyage #astucevoyage #bonplan #indemnisation #aéroport #vacances #noël
```

### Carrousel B — 5 excuses des compagnies

```
« Conditions météo », « problème technique », « on vous a trouvé un autre vol »… 5 phrases que les compagnies disent pour ne pas payer, et ce que dit vraiment la loi 👉

Un problème technique n'est presque jamais une circonstance extraordinaire (CJUE, Wallentin-Hermann). Une grève du personnel de la compagnie non plus (CJUE, 2021).

Vérifie ton cas en 1 minute, gratuitement : reclametonvol.pages.dev (lien en bio)

#volretardé #volannulé #droitsdespassagers #ryanair #easyjet #airfrance #voyage #astucevoyage #consommation
```

### Reels et TikTok (vidéo A ou B)

```
Ton vol a eu 3 h de retard ? La compagnie te doit peut-être jusqu'à 600 €. Calcule-le gratuitement, lien en bio ✈️💶 #volretardé #voyage #astuce #droitsdespassagers #fyp
```

## Cinq scripts face caméra (TikTok, Reels, 20 à 40 s)

Tourner au téléphone, à la verticale, sous-titres activés dans l'appli. Première phrase dans les 2 premières secondes.

1. **« Ne donne pas 35 % à une agence »**
   - Accroche : « Ton vol a eu plus de 3 h de retard ? Ne donne surtout pas 35 % à une agence. »
   - Corps : « La compagnie te doit 250, 400 ou 600 € par passager. Les agences envoient la même lettre que toi, puis gardent un tiers. Cette lettre, je l'ai mise dans un outil gratuit. »
   - Montrer l'écran : choisir l'aéroport, la compagnie, le retard, le montant s'affiche, la lettre se génère.
   - Fin : « Lien en bio, c'est gratuit et open source. »
2. **« Le problème technique »**
   - Accroche : « La compagnie t'a dit "problème technique" ? Elle doit quand même payer. »
   - Corps : « La Cour de justice de l'UE l'a jugé en 2008 : une panne fait partie de l'activité normale d'une compagnie. Ce n'est pas une circonstance extraordinaire. »
   - Fin : « Calcule ce qu'on te doit, lien en bio. »
3. **« Toute la famille »**
   - Accroche : « Quatre personnes, un vol annulé : 2 400 €. »
   - Corps : « L'indemnité est due par passager, enfants compris, sauf ceux qui voyagent gratuitement. Sur un vol de plus de 3 500 km, c'est 600 € chacun. »
   - Fin : « Fais le calcul pour ta famille, lien en bio. »
4. **« Paris–Réunion »**
   - Accroche : « Ton Paris–Réunion a eu 4 h de retard ? Voilà combien on te doit. »
   - Corps : « La Réunion fait partie de l'UE. Pour la Cour de cassation, c'est un vol intérieur à l'UE de plus de 1 500 km : 400 € par passager. Même chose pour les Antilles et la Guyane. »
   - Fin : « Lien en bio pour générer ta lettre. »
5. **« Trop tard ? Non »**
   - Accroche : « Ton vol retardé date de l'été dernier ? Tu peux encore réclamer. »
   - Corps : « En France, tu as 5 ans pour agir. Mais écris vite : pour passer par le médiateur, qui est gratuit, il faut avoir écrit à la compagnie dans l'année qui suit le vol. »
   - Fin : « La lettre est prête en 3 minutes, lien en bio. »

## Post LinkedIn pour le profil de Tony (à publier par lui)

```
J'ai lancé un petit outil gratuit et open source : Réclame ton vol.

Quand un vol a plus de 3 h de retard ou est annulé, la compagnie doit souvent 250, 400 ou 600 € par passager. Beaucoup de gens passent par une agence qui garde jusqu'à 35 %, ou abandonnent.

L'outil calcule l'indemnité (distance, perturbation, cause annoncée), génère la lettre de réclamation en français ou en anglais avec les articles et la jurisprudence, puis donne les étapes si la compagnie ne répond pas.

Côté technique : site statique en TypeScript, règles métier écrites test d'abord, hébergé gratuitement sur Cloudflare Pages. Aucune donnée ne quitte le navigateur.

👉 https://reclametonvol.pages.dev
💻 https://github.com/tonystechofficial/reclametonvol

Si vous voyagez pour les fêtes, gardez le lien. Et les contributions sont bienvenues (une compagnie manquante, une décision de justice, une traduction).
```

## Plan des deux premières semaines

Rythme réaliste pour une personne : un post par jour sur un réseau, une vidéo tous les deux jours.

| Jour | Action |
|---|---|
| J0 | Pages LinkedIn et Facebook en ligne, premier carrousel publié (fait) |
| J0 | Tony crée Instagram et TikTok, met bio, photo et lien, publie la vidéo A |
| J1 | Tony publie le post LinkedIn perso ci-dessus ; carrousel B sur Facebook |
| J2 | Script 1 en vidéo (TikTok + Reels) |
| J3 | Fiche sur AlternativeTo comme alternative gratuite aux agences d'indemnisation |
| J4 | Script 3 (familles) ; story Instagram avec le carrousel A |
| J5 | Groupes Facebook outre-mer et expatriés : un message utile, dans les groupes qui autorisent les liens |
| J6 | Script 4 (Réunion) ; partage dans les groupes ultramarins |
| J7 | « Show HN » sur Hacker News, en anglais, angle open source et règles testées |
| J8–J14 | Scripts 2 et 5, rediffusion des carrousels, réponses aux commentaires ; à chaque grève ou tempête dans l'actu, une vidéo « ton vol a été annulé ? voilà ce qu'on te doit » le jour même |

Règles pour les groupes et forums : lire le règlement du groupe avant de poster, répondre d'abord à une question réelle (« mon vol a été annulé, j'ai droit à quoi ? »), donner la réponse dans le message et le lien en complément. Jamais le même message copié dans dix groupes le même jour.

## Réponses types aux commentaires

- **« C'est une arnaque ? »** — « Aucune inscription, aucun paiement, aucune donnée envoyée : tout se passe dans ton navigateur et le code est public sur GitHub. Tu envoies toi-même la lettre à la compagnie. »
- **« La compagnie a dit "météo" »** — « La météo peut être une circonstance extraordinaire, mais c'est à la compagnie de le prouver. Si d'autres vols sont partis au même moment, demande-lui la preuve dans ta lettre. »
- **« Elle ne répond pas »** — « Après 2 mois sans réponse satisfaisante : le Médiateur Tourisme et Voyage (gratuit, obligatoire avant le tribunal depuis février 2026), puis le tribunal. L'outil donne les dates et la mise en demeure. »
- **« Et pour un bon d'achat ? »** — « Tu peux refuser un bon : l'indemnité est due en argent, sauf si tu acceptes un bon par écrit. »
- **« Combien ça coûte ? »** — « Rien. Il y a un bouton de pourboire facultatif pour soutenir le projet. »

## Mesurer

Le site ne mesure rien aujourd'hui, et c'est un argument (« rien ne quitte ton navigateur »). Pour savoir ce qui marche :

- statistiques des réseaux (portée, clics sur le lien de bio) ;
- étoiles et visites du dépôt GitHub ;
- en option, Cloudflare Web Analytics, sans cookie : à activer dans le tableau de bord Pages, ajouter `static.cloudflareinsights.com` et `cloudflareinsights.com` à la CSP de `public/_headers`, et mettre à jour la page de confidentialité.
