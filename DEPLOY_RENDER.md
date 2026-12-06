# Déploiement sur Render

Le dépôt contient un Blueprint `render.yaml` pour l’application Next.js. Il utilise Bun, génère le client Prisma pendant le build et applique les migrations avec la commande de pré-déploiement.

## Avant le premier déploiement

1. Créez une base PostgreSQL Render dans la région **Frankfurt** et copiez son URL interne.
2. Dans Render, créez un Blueprint depuis le dépôt. Render demandera les variables marquées `sync: false` : renseignez `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`. Le secret NextAuth est généré automatiquement.
3. Ajoutez dans les consoles OAuth les URI de rappel `https://<domaine>/api/auth/callback/github` et `https://<domaine>/api/auth/callback/google`. `NEXTAUTH_URL` suit automatiquement l’URL Render du service.
4. Après le premier déploiement, vérifiez `/api/health` et testez l’inscription, les deux fournisseurs OAuth, la création d’un formulaire et le téléversement d’un fichier.

Le service web et le disque persistant de 1 Go sont payants. Le disque conserve les fichiers téléversés, mais Render limite un service avec disque à une instance et ses déploiements peuvent entraîner une courte interruption. La base PostgreSQL n’est pas créée par le Blueprint : cela évite de choisir ou d’engager automatiquement un plan de base de données. Utilisez l’URL **interne** de cette base dans `DATABASE_URL`.

Pour un déploiement sans disque ou une architecture à plusieurs instances, remplacez le stockage local par un service d’objets avant la mise en production. Le système de téléversement lit `UPLOADS_DIR`; sur Render, le Blueprint le définit à `/var/data/uploads` et sert les fichiers persistants par `/api/uploads/<nom-du-fichier>`.

Le Blueprint configure la commande de pré-déploiement `bun run prisma:deploy`. Render réserve cette étape aux services web payants. Ne remplacez pas les migrations de production par `prisma db push`.
