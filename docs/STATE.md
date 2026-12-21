# État du projet

Mis à jour le 2026-12-21.

## À faire (prochaine action d'abord)

Vérifié le 2026-12-21 dans le navigateur intégré de Claude : aucune session ouverte sur Google, Facebook, Instagram ni TikTok. Les quatre points attendent une action de Tony.

1. **Pourboire** : Tony fournit un lien revolut.me ou un lien de paiement Stripe (prix « les clients choisissent le montant », minimum 0,50 €). Ensuite Claude met le lien dans `TIP_URL` de [`src/config.ts`](../src/config.ts), lance `bun run test`, `bun run build`, `bun run deploy` et vérifie le bouton sur le site.
2. **Google Search Console** : Tony se connecte à Google dans le navigateur intégré. Claude ajoute la propriété « préfixe d'URL » `https://reclametonvol.pages.dev/`, dépose le fichier HTML de validation dans `public/`, déploie, valide, puis soumet `sitemap.xml`.
3. **Instagram et TikTok `@reclametonvol`** : Tony indique l'adresse e-mail du compte et la date de naissance à saisir (formulaire Instagram : e-mail, mot de passe, date de naissance, nom, nom de profil ; TikTok : téléphone ou e-mail). Claude remplit le reste, Tony tape le mot de passe et le code de vérification. Ensuite bio, photo (`marketing/out/avatar-rond.png`) et premières publications du kit, chaque publication montrée à Tony avant envoi.
4. **Facebook** : Tony se connecte à Facebook dans le navigateur intégré. Claude ouvre Paramètres › Nom › Nom de profil de la page, saisit `reclametonvol` et s'arrête à la demande de mot de passe.
5. Suivre le plan des deux premières semaines du kit (vidéos, groupes, AlternativeTo, Show HN).

## Fait récemment

- 2026-12-11 : site en production sur https://reclametonvol.pages.dev (Cloudflare Pages), dépôt public https://github.com/tonystechofficial/reclametonvol.
- 2026-12-11 : page LinkedIn https://www.linkedin.com/company/reclametonvol/ (logo, bannière, description, premier post avec le carrousel A en PDF).
- 2026-12-11 : page Facebook https://www.facebook.com/profile.php?id=61597654792179 (photo, couverture, bio, bouton « En savoir plus », premier post avec le carrousel A).
- 2026-12-11 : kit de lancement [`marketing/KIT.md`](../marketing/KIT.md), visuels et vidéos dans `marketing/out/`.

## Bloqué

- Points 1 à 4 ci-dessus : chacun attend l'étape de Tony qui y est décrite.
