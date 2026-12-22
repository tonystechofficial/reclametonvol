# État du projet

Mis à jour le 2026-12-22.

## À faire (prochaine action d'abord)

1. **Instagram, carrousel A** : à publier par Tony depuis l'appli (`marketing/out/carrousel-a-1.png` … `-7.png`, légende « Carrousel A » du kit, approuvée le 2026-12-22). Le site web d'Instagram, dans le navigateur intégré, n'ouvre que le parcours mobile à une seule image.
1b. **TikTok, vidéo A** : publiée le 2026-12-22 depuis TikTok Studio, « contenu en cours d'examen » et visibilité « Moi uniquement » pendant l'examen. Vérifier qu'elle passe en public ; sinon régler « Tout le monde » dans TikTok Studio.
2. **TikTok, profil** : `@reclametonvol` existe, mais la bio et la photo envoyées depuis le web n'ont pas été prises (réponse 200, rien d'affiché, compte créé le jour même). Les remettre depuis l'appli TikTok, ou réessayer dans quelques jours. Le nom affiché (« reclametonvol ») ne peut changer qu'à partir du 2026-12-29 : le passer à « Réclame ton vol ».
3. **Instagram, lien de bio** : le site web du profil ne se modifie que dans l'appli mobile. Tony y ajoute `https://reclametonvol.pages.dev`.
4. **Pourboire** : Tony fournit un lien revolut.me ou un lien de paiement Stripe (prix « les clients choisissent le montant », minimum 0,50 €). Ensuite Claude met le lien dans `TIP_URL` de [`src/config.ts`](../src/config.ts), lance `bun run test`, `bun run build`, `bun run deploy` et vérifie le bouton sur le site.
5. **Facebook** : la page appartient au profil personnel de Tony. Tony se connecte à Facebook dans le navigateur intégré ; Claude ouvre le réglage du nom d'utilisateur de la page, saisit `reclametonvol` et s'arrête à la demande de mot de passe.
6. Search Console : vérifier dans quelques jours que le sitemap passe de « Impossible de récupérer » à « Opération effectuée » (le fichier répond 200 en `application/xml`). Sinon, le renvoyer.
7. Suivre le plan des deux premières semaines du kit (vidéos, groupes, AlternativeTo, Show HN).

## Fait récemment

- 2026-12-22 : test du calculateur en production (Paris CDG → La Réunion, Air France, 4 h de retard, problème technique, 2 passagers) : 800 € (2 × 400 €), lettre générée avec Sturgeon, Nelson et Wallentin-Hermann.
- 2026-12-22 : Instagram https://www.instagram.com/reclametonvol/ (bio du kit, photo `avatar-rond.png`) et TikTok https://www.tiktok.com/@reclametonvol créés par Tony avec `reclametonvol@gmail.com`.
- 2026-12-21 : compte Google dédié au projet `reclametonvol@gmail.com` (créé par Tony, identifiants chez lui).
- 2026-12-21 : Google Search Console, propriété « préfixe d'URL » `https://reclametonvol.pages.dev/` validée par balise meta dans `index.html` (le fichier HTML aurait été redirigé par Pages, qui retire `.html`), `sitemap.xml` envoyé.

- 2026-12-11 : site en production sur https://reclametonvol.pages.dev (Cloudflare Pages), dépôt public https://github.com/tonystechofficial/reclametonvol.
- 2026-12-11 : page LinkedIn https://www.linkedin.com/company/reclametonvol/ (logo, bannière, description, premier post avec le carrousel A en PDF).
- 2026-12-11 : page Facebook https://www.facebook.com/profile.php?id=61597654792179 (photo, couverture, bio, bouton « En savoir plus », premier post avec le carrousel A).
- 2026-12-11 : kit de lancement [`marketing/KIT.md`](../marketing/KIT.md), visuels et vidéos dans `marketing/out/`.

## Bloqué

- Points 1 à 4 ci-dessus : chacun attend l'étape de Tony qui y est décrite.
