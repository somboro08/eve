# EventFlow Pro

Application de gestion d’événements construite avec Next.js, React, TypeScript, Prisma et PostgreSQL. **Bun est le gestionnaire de paquets du projet** (`bun.lock`).

## Prérequis

- Bun 1.3.14 (voir le champ `packageManager` dans `package.json`)
- PostgreSQL accessible depuis l’application

## Démarrage local

1. Copier `.env.example` vers `.env` et renseigner `DATABASE_URL` avec une URL PostgreSQL, ainsi que les secrets nécessaires aux fonctions que vous utilisez.
2. Installer les dépendances et générer le client Prisma :

   ```sh
   bun install
   bun run prisma:generate
   ```

3. Créer/appliquer les migrations en développement :

   ```sh
   bun run prisma:migrate
   ```

4. Lancer l’application :

   ```sh
   bun run dev
   ```

## Commandes utiles

```sh
bun run dev             # serveur local
bun run build           # build de production
bun run start            # serveur de production
bun run typecheck       # vérification TypeScript
bun run prisma:generate # régénérer le client après une modification du schéma
bun run prisma:migrate  # migration de développement
bun run prisma:deploy   # appliquer les migrations existantes en production
```

Le schéma de données est défini dans `prisma/schema.prisma`. Les migrations actives, prévues pour PostgreSQL, se trouvent dans `prisma/migrations`. Ne pas utiliser `prisma db push` en production : utiliser `prisma:deploy` pour conserver un historique de migrations.

## Variables d’environnement

Voir `.env.example`. `DATABASE_URL` doit être une URL PostgreSQL (`postgresql://…`). Les identifiants OAuth et les paramètres email ne sont nécessaires que pour les fonctions correspondantes. Ne jamais versionner le fichier `.env`.

## Base de données

PostgreSQL est la base de données utilisée par l’application. Les données de la base locale historique ont été importées dans `eventflow`; le schéma et la migration baseline sont dans `prisma/schema.prisma` et `prisma/migrations`.
## Déploiement Render

Le Blueprint Render est défini dans `render.yaml`. Consultez [DEPLOY_RENDER.md](DEPLOY_RENDER.md) pour préparer PostgreSQL, les variables d’environnement, les URI OAuth et le stockage persistant des téléversements.
