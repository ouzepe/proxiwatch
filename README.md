# ProxiWatch

Application de sécurité entre voisins : bouton SOS, alertes de proximité en temps réel,
gardiens prévenus par SMS / e-mail, annonces de disparition.

> ProxiWatch ne remplace pas les services d’urgence : en cas de danger, appelez le **112** ou le **17**.

## Monorepo

```
apps/mobile      React Native (Expo SDK 58, Expo Router, TypeScript)
apps/api         Node.js (Express 5, TypeScript, Drizzle, Socket.IO, BullMQ)
packages/shared  Types et schémas zod partagés
supabase/        Configuration Supabase locale (Postgres 17 + PostGIS, Storage S3)
ProxiWatch-sources/  Maquette de référence (ne pas modifier)
```

## Prérequis

- Node 22+ et pnpm 9 (`corepack enable`)
- Docker Desktop (Supabase local + Redis)
- Un compte Expo (gratuit) pour les development builds EAS

## Démarrage en local

```bash
pnpm install
cp apps/api/.env.example apps/api/.env        # déjà fait si le fichier existe
cp apps/mobile/.env.example apps/mobile/.env

pnpm services:up     # Redis (docker compose)
pnpm db:start        # Supabase local : Postgres + PostGIS uniquement (léger)
                     # pnpm db:start:full → + Storage et Studio (http://127.0.0.1:54323)
pnpm db:migrate      # applique les migrations Drizzle

pnpm dev:api         # API sur http://localhost:4000  →  curl localhost:4000/health
pnpm dev:mobile      # serveur Metro pour le development build
```

### Development build (obligatoire : cartes, AdMob, localisation en arrière-plan)

L’app n’utilise pas Expo Go. Le build se fait dans le cloud avec EAS :

```bash
cd apps/mobile
npx eas-cli@latest login
npx eas-cli@latest init                                  # lie le projet à votre compte Expo
npx eas-cli@latest build --profile development --platform ios       # ou android
```

Installez le build sur le téléphone (QR code fourni par EAS), puis lancez `pnpm dev:mobile`
et scannez le QR code de Metro. Le téléphone doit être sur le même réseau Wi-Fi que l’ordinateur.

Un nouveau build n’est nécessaire que si les dépendances natives ou `app.config.ts` changent.

## Base de données : Supabase

- Toutes les tables vivent dans le schéma Postgres **`app`**, qui n’est **pas exposé** par
  l’API REST automatique de Supabase : seule notre API y accède.
- Les migrations sont gérées par **Drizzle** (`apps/api/src/db/migrations`).
- Production : renseigner `DATABASE_URL` avec la chaîne de connexion du projet Supabase
  (Project Settings → Database → Session pooler), puis `pnpm db:migrate`.

## Tests

```bash
pnpm test        # tous les paquets
pnpm typecheck
```
