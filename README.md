# Réclame ton vol

**Vol retardé, annulé ou surbooké ? Calcule l'indemnité que la compagnie te doit (250, 400 ou 600 € par passager) et génère ta lettre de réclamation. Gratuit, sans inscription, 0 % de commission.**

👉 **https://reclametonvol.pages.dev** · [LinkedIn](https://www.linkedin.com/company/reclametonvol/) · [Facebook](https://www.facebook.com/profile.php?id=61597654792179)

Les agences d'indemnisation gardent de 25 à 35 % de l'indemnité, parfois plus. Or la plupart des compagnies paient à la première réclamation bien rédigée. Cet outil donne à chacun ce qu'il faut pour réclamer seul : le montant exact, une lettre qui cite les bons articles et la bonne jurisprudence, puis les étapes et les dates si la compagnie ne répond pas.

*English: a free, open-source EU261 / UK261 flight compensation calculator and claim-letter generator (French UI, letters in French or English). No sign-up, no commission, nothing leaves the browser.*

## Ce que fait l'outil

- **Calcule** l'indemnité selon le règlement (CE) n° 261/2004 et sa version britannique (UK261) : retard de 3 h ou plus à l'arrivée, annulation, refus d'embarquement.
- **Explique** pourquoi : territoire couvert, palier de distance, réductions de 50 %, effet de la cause annoncée par la compagnie.
- **Génère la lettre** de réclamation en français ou en anglais, puis la mise en demeure si la compagnie ne répond pas.
- **Donne la suite** avec les dates : 2 mois d'attente, Médiateur Tourisme et Voyage (obligatoire avant le tribunal depuis le 7 février 2026), DGAC, tribunal ou procédure européenne de règlement des petits litiges.

Tout se passe dans le navigateur : aucune donnée n'est envoyée à un serveur, aucun cookie, aucun traceur.

## Règles appliquées

Le cœur est dans [`src/domain/eligibility.ts`](src/domain/eligibility.ts), couvert par des tests.

| Règle | Source |
|---|---|
| Vols couverts : départ de l'UE (toute compagnie), ou arrivée dans l'UE sur une compagnie européenne | Article 3 |
| Territoire : UE, régions ultrapériphériques (DROM, Saint-Martin, Canaries, Açores, Madère), EEE et Suisse ; hors Svalbard et Polynésie | Article 3, accords EEE et UE-Suisse |
| 250 € jusqu'à 1 500 km, 400 € au-delà dans l'UE ou jusqu'à 3 500 km, 600 € au-delà | Article 7(1) |
| Distance orthodromique entre le départ et la destination finale | Article 7(4), CJUE Bossen (C-559/16) |
| Retard de 3 h ou plus à l'arrivée = annulation ; réduction de 50 % entre 3 et 4 h au-delà de 3 500 km | CJUE Sturgeon (C-402/07), Nelson (C-581/10) |
| Paris–La Réunion : vol intra-UE, 400 € | Cour de cassation, 12 octobre 2016 |
| Annulation : rien si prévenu 14 jours avant, ou 7 à 13 jours / moins de 7 jours avec réacheminement dans les limites | Article 5(1)(c) |
| Réduction de 50 % si le réacheminement arrive dans les 2, 3 ou 4 h | Article 7(2) |
| Problème technique et grève du personnel de la compagnie ne sont pas des circonstances extraordinaires | CJUE Wallentin-Hermann (C-549/07), Airhelp c. SAS (C-28/20) |
| UK261 : 220, 350 ou 520 £ | Règlement maintenu en droit britannique (guide de la CAA) |
| Prescription en France : 5 ans | Code civil art. 2224, Cass. 1re civ. 10 octobre 2019 n° 18-20.491 ; CJUE Moré (C-139/11) |
| Médiation obligatoire avant le tribunal depuis le 7 février 2026 ; réclamation dans les 12 mois pour saisir le MTV | Décret n° 2025-772 du 5 août 2025 ; conditions du Médiateur Tourisme et Voyage |
| Vols à partir du 23 octobre 2027 : règlement (UE) 2026/2202, réclamation dans les 9 mois | JO L du 2 octobre 2026 |

C'est de l'information juridique générale, pas un conseil juridique personnalisé.

## Développer

Il faut [Bun](https://bun.sh).

```sh
bun install
bun run dev        # http://localhost:5173
bun run test       # tests du domaine (vitest)
bun run build      # site statique dans dist/
```

Les aéroports viennent d'[OurAirports](https://ourairports.com/data/) (domaine public). Pour les régénérer :

```sh
curl -LO https://davidmegginson.github.io/ourairports-data/airports.csv
bun run airports airports.csv
```

Les visuels des réseaux sociaux sont dans [`marketing/`](marketing/) ; `bash scripts/render-images.sh` les regénère avec Edge ou Chrome sans interface. Le kit de lancement (bios, légendes, scripts vidéo, plan) est dans [`marketing/KIT.md`](marketing/KIT.md).

## Déployer

Site statique sur Cloudflare Pages (offre gratuite) :

```sh
bunx wrangler pages project create reclametonvol --production-branch main   # une seule fois
bun run deploy
```

Le lien de pourboire se règle dans [`src/config.ts`](src/config.ts) (`TIP_URL`) : un lien de paiement Stripe à prix libre, ou un lien revolut.me.

## Contribuer

Les ajouts les plus utiles :

- une compagnie manquante dans [`src/data/airlines.ts`](src/data/airlines.ts), avec le lien officiel de son formulaire de réclamation et le pays de sa licence ;
- une décision de justice qui change un cas couvert, avec un test qui la reproduit ;
- une traduction de l'interface.

Chaque règle métier s'écrit test d'abord : le test qui échoue, puis le code.

## Licence

[MIT](LICENSE). Un projet de [Tony's Tech](https://github.com/tonystechofficial), sans lien avec une compagnie aérienne.
