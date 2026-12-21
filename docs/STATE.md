# État du projet

Mis à jour le 2026-12-21.

## À faire (prochaine action d'abord)

1. **Instagram `@reclametonvol`** : formulaire rempli dans le navigateur intégré de Claude (e-mail `reclametonvol@gmail.com`, nom « Réclame ton vol », nom de profil `reclametonvol`, disponible le 2026-12-21). Tony saisit le mot de passe et sa date de naissance, clique « Envoyer » (acceptation des conditions) et tape le code reçu sur la boîte Gmail du projet. Ensuite Claude met bio, photo (`marketing/out/avatar-rond.png`) et premières publications du kit, chaque publication montrée à Tony avant envoi.
2. **TikTok `@reclametonvol`** : formulaire d'inscription par e-mail ouvert dans un second onglet, e-mail saisi. Tony choisit sa date de naissance, le mot de passe, clique « Envoyer le code » et tape le code. Puis même suite qu'Instagram (nom d'utilisateur à régler sur `reclametonvol`).
3. **Pourboire** : Tony fournit un lien revolut.me ou un lien de paiement Stripe (prix « les clients choisissent le montant », minimum 0,50 €). Ensuite Claude met le lien dans `TIP_URL` de [`src/config.ts`](../src/config.ts), lance `bun run test`, `bun run build`, `bun run deploy` et vérifie le bouton sur le site.
4. **Facebook** : la page appartient au profil personnel de Tony. Tony se connecte à Facebook dans le navigateur intégré ; Claude ouvre le réglage du nom d'utilisateur de la page, saisit `reclametonvol` et s'arrête à la demande de mot de passe.
5. Search Console : vérifier dans quelques jours que le sitemap passe de « Impossible de récupérer » à « Opération effectuée » (état fréquent juste après l'ajout d'une propriété ; le fichier répond 200 en `application/xml`). Sinon, le renvoyer.
6. Suivre le plan des deux premières semaines du kit (vidéos, groupes, AlternativeTo, Show HN).

## Fait récemment

- 2026-12-21 : compte Google dédié au projet `reclametonvol@gmail.com` (créé par Tony, identifiants chez lui).
- 2026-12-21 : Google Search Console, propriété « préfixe d'URL » `https://reclametonvol.pages.dev/` validée par balise meta dans `index.html` (le fichier HTML aurait été redirigé par Pages, qui retire `.html`), `sitemap.xml` envoyé.

- 2026-12-11 : site en production sur https://reclametonvol.pages.dev (Cloudflare Pages), dépôt public https://github.com/tonystechofficial/reclametonvol.
- 2026-12-11 : page LinkedIn https://www.linkedin.com/company/reclametonvol/ (logo, bannière, description, premier post avec le carrousel A en PDF).
- 2026-12-11 : page Facebook https://www.facebook.com/profile.php?id=61597654792179 (photo, couverture, bio, bouton « En savoir plus », premier post avec le carrousel A).
- 2026-12-11 : kit de lancement [`marketing/KIT.md`](../marketing/KIT.md), visuels et vidéos dans `marketing/out/`.

## Bloqué

- Points 1 à 4 ci-dessus : chacun attend l'étape de Tony qui y est décrite.
