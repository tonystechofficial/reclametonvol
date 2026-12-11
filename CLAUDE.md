# Réclame ton vol

Outil gratuit et open source (MIT) qui calcule l'indemnité EU261/UK261 et génère la lettre de réclamation. Site statique en production sur https://reclametonvol.pages.dev.

## Dossier du projet

- État : @docs/STATE.md
- Décisions : [docs/DECISIONS.md](docs/DECISIONS.md) (lire celles qui touchent la zone modifiée)
- Carte : [docs/PROJECT-MAP.md](docs/PROJECT-MAP.md)

## Règles

- Bun pour tout (`bun install`, `bun run …`, `bunx wrangler …`) ; tests avec `bun run test` (Vitest).
- Toute règle métier de `src/domain/` s'écrit test d'abord, avec sa source (article, arrêt) dans le test ou le README.
- Déployer : `bun run deploy` (tests, build, Cloudflare Pages). Le projet Pages est classique : ne pas accepter la conversion en Worker que propose wrangler.
- Dépôt public : aucun secret, aucune donnée personnelle d'utilisateur, aucun nom de client.
- La CSP de `public/_headers` interdit les scripts et styles en ligne : pas d'attribut `style=` dans le HTML du site.
