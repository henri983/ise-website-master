# ISE — Institut des Soirées Étudiantes

> Plateforme de billetterie événementielle dédiée aux étudiants de la métropole lilloise.  
> Réservation en ligne · Billets QR Code · Dashboard admin · Scanner d'entrée

---

## Sommaire

1. [Présentation](#1-présentation)
2. [Stack technique](#2-stack-technique)
3. [Architecture](#3-architecture)
4. [Prérequis](#4-prérequis)
5. [Installation & lancement](#5-installation--lancement)
6. [Variables d'environnement](#6-variables-denvironnement)
7. [URLs du projet](#7-urls-du-projet)
8. [Comptes de test](#8-comptes-de-test)
9. [Parcours utilisateur](#9-parcours-utilisateur)
10. [Parcours administrateur](#10-parcours-administrateur)
11. [Pages & routes](#11-pages--routes)
12. [API — Endpoints](#12-api--endpoints)
13. [Modèle de données](#13-modèle-de-données)
14. [Structure des fichiers](#14-structure-des-fichiers)
15. [Commandes Docker utiles](#15-commandes-docker-utiles)
16. [Résolution des problèmes fréquents](#16-résolution-des-problèmes-fréquents)
17. [Sécurité](#17-sécurité)
18. [Améliorations futures](#18-améliorations-futures)

---

## 1. Présentation

ISE est une application web SaaS full-stack de billetterie pour événements étudiants.

**Ce qu'un utilisateur peut faire :**

- Créer un compte et se connecter
- Parcourir le catalogue d'événements (filtres : nom, ville, prix)
- Consulter le détail d'un événement avec compte à rebours
- Ajouter des billets au panier
- Appliquer un code promo
- Valider une commande
- Accéder à ses billets avec QR Code unique
- Consulter l'historique de ses commandes

**Ce qu'un administrateur peut faire :**

- Consulter le dashboard (CA, statistiques globales)
- Créer, modifier, supprimer des événements
- Créer des types de billets par événement
- Gérer les codes promo (%, montant fixe)
- Consulter la liste des utilisateurs
- Consulter toutes les commandes
- Scanner les QR Codes à l'entrée (caméra ou manuel)
- Marquer un billet comme utilisé (check-in)

---

## 2. Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 19, Vite 6, React Router v6, Axios, Context API, CSS custom |
| Backend | Node.js, Express.js, nodemon |
| Base de données | PostgreSQL 16 |
| Auth | JWT (jsonwebtoken), bcryptjs |
| QR Code | qrcode (génération), html5-qrcode (scan caméra) |
| Sécurité | Helmet, express-rate-limit, CORS |
| Containerisation | Docker, Docker Compose |

---

## 3. Architecture

```
Navigateur
    │
    ▼
ise_frontend  (React/Vite)       → http://localhost:5173
    │  (appels HTTP/REST)
    ▼
ise_backend   (Express API)      → http://localhost:5000/api
    │  (requêtes SQL via pg)
    ▼
ise_database  (PostgreSQL 16)    → localhost:5432
```

Les trois services tournent dans des conteneurs Docker isolés sur le réseau `ise_network`.

```
ise-website-master/
├── docker-compose.yml       ← orchestration des 3 services
├── .env                     ← variables d'environnement (à créer)
├── backend/                 ← API Express
├── frontend/                ← App React/Vite
└── database/
    └── init.sql             ← schéma + données initiales
```

---

## 4. Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (inclut Docker Compose)
- Git
- Un navigateur récent (Chrome, Firefox, Edge)

> Aucune installation de Node.js ou PostgreSQL n'est nécessaire en local.  
> Tout s'exécute dans Docker.

---

## 5. Installation & lancement

### Étape 1 — Cloner le projet

```bash
git clone <url-du-repo>
cd ise-website-master
```

### Étape 2 — Créer le fichier `.env`

Créer un fichier `.env` à la **racine du projet** (à côté de `docker-compose.yml`) :

```env
APP_NAME=ISE
APP_ENV=development

FRONTEND_PORT=5173
VITE_API_URL=http://localhost:5000/api

BACKEND_PORT=5000
JWT_SECRET=ise_super_secret_jwt_key_change_me
JWT_EXPIRES_IN=7d

POSTGRES_USER=ise_admin
POSTGRES_PASSWORD=ise_password
POSTGRES_DB=ise_ticketing
POSTGRES_PORT=5432
DATABASE_URL=postgresql://ise_admin:ise_password@database:5432/ise_ticketing
```

> **Important :** sans ce fichier `.env`, Docker Compose refuse de démarrer.

### Étape 3 — Lancer le projet

```bash
docker compose up --build
```

Le premier lancement télécharge les images Docker et installe les dépendances npm (~2-3 minutes).  
Les lancements suivants sont beaucoup plus rapides (images en cache).

### Étape 4 — Ouvrir l'application

```
http://localhost:5173
```

### Lancement en arrière-plan

```bash
docker compose up -d --build
```

### Arrêt

```bash
# Arrêter les conteneurs
docker compose down

# Arrêter + supprimer la base de données (repart de zéro)
docker compose down -v
```

---

## 6. Variables d'environnement

| Variable | Description | Exemple |
|----------|-------------|---------|
| `FRONTEND_PORT` | Port d'écoute du frontend | `5173` |
| `VITE_API_URL` | URL de l'API appelée par React | `http://localhost:5000/api` |
| `BACKEND_PORT` | Port d'écoute de l'API Express | `5000` |
| `JWT_SECRET` | Clé secrète pour signer les tokens JWT | `ise_super_secret_...` |
| `JWT_EXPIRES_IN` | Durée de validité du token | `7d` |
| `POSTGRES_USER` | Utilisateur PostgreSQL | `ise_admin` |
| `POSTGRES_PASSWORD` | Mot de passe PostgreSQL | `ise_password` |
| `POSTGRES_DB` | Nom de la base de données | `ise_ticketing` |
| `POSTGRES_PORT` | Port exposé de PostgreSQL | `5432` |
| `DATABASE_URL` | URL de connexion complète (utilisée par le backend) | `postgresql://ise_admin:ise_password@database:5432/ise_ticketing` |

> Dans `DATABASE_URL`, l'hôte est `database` (nom du service Docker), pas `localhost`.

---

## 7. URLs du projet

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:5173 | Interface utilisateur React |
| API | http://localhost:5000/api | Base de l'API REST |
| Health check | http://localhost:5000/api/health | Vérification que l'API répond |

---

## 8. Comptes de test

### Administrateur

| Champ | Valeur |
|-------|--------|
| Email | `admin@ise-lille.fr` |
| Mot de passe | `Admin@123456` |
| Accès | Dashboard, événements, promos, users, scanner |

### Créer un compte utilisateur

Aller sur http://localhost:5173/register et remplir le formulaire.

Exemple :

| Champ | Valeur |
|-------|--------|
| Prénom | `Cyrille` |
| Nom | `Kouam` |
| Email | `etudiant@ise.fr` |
| Mot de passe | `Password123` |

---

## 9. Parcours utilisateur

```
1.  /register      → Créer un compte
2.  /login         → Se connecter
3.  /catalogue     → Parcourir les événements (filtres disponibles)
4.  /events/:id    → Consulter le détail d'un événement
                     → Ajouter un billet au panier
5.  /cart          → Vérifier le panier
                     → Appliquer un code promo (ex : WELCOME10)
                     → Valider la commande
6.  /my-tickets    → Consulter ses billets
                     → Afficher le QR Code de chaque billet
7.  /orders        → Historique des commandes
8.  /orders/:id    → Détail d'une commande et billets associés
9.  /profile       → Infos du compte + raccourcis
```

---

## 10. Parcours administrateur

```
1.  /login              → Se connecter avec admin@ise-lille.fr
2.  /admin              → Dashboard : CA, stats, dernières commandes, top événements
3.  /admin/events       → Créer un événement + ajouter des types de billets
4.  /admin/promo-codes  → Créer un code promo (% ou montant fixe)
5.  /admin/users        → Liste de tous les comptes inscrits
6.  /admin/orders       → Liste de toutes les commandes
7.  /admin/scanner      → Scanner un QR Code (caméra ou saisie manuelle)
                          → Marquer le billet comme utilisé (check-in)
```

---

## 11. Pages & routes

### Pages publiques

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing Page | Accueil avec hero, "comment ça marche", features, événements à la une, CTA |
| `/catalogue` | Catalogue | Liste des événements avec filtres (nom, ville, prix) |
| `/events/:id` | Détail événement | Description, infos, compte à rebours, sélection de billets |
| `/login` | Connexion | Formulaire email + mot de passe |
| `/register` | Inscription | Formulaire prénom, nom, email, mot de passe |
| `/*` | 404 | Page introuvable |

### Pages utilisateur (connexion requise)

| Route | Page | Description |
|-------|------|-------------|
| `/profile` | Profil | Infos du compte, raccourcis, déconnexion |
| `/cart` | Panier | Articles, code promo, résumé, validation de commande |
| `/my-tickets` | Mes billets | Billets achetés avec QR Code affichable |
| `/orders` | Commandes | Historique des commandes |
| `/orders/:id` | Détail commande | Informations de paiement + billets associés |

### Pages admin (rôle admin requis)

| Route | Page | Description |
|-------|------|-------------|
| `/admin` | Dashboard | Statistiques globales, CA, dernières commandes, top événements |
| `/admin/events` | Événements | Formulaire création/édition événement + types de billets |
| `/admin/promo-codes` | Codes promo | Création et gestion des codes de réduction |
| `/admin/users` | Utilisateurs | Liste de tous les comptes avec rôles |
| `/admin/orders` | Commandes | Toutes les commandes avec statuts |
| `/admin/scanner` | Scanner QR | Scan caméra ou manuel + check-in |

---

## 12. API — Endpoints

Base URL : `http://localhost:5000/api`

### Authentification

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `POST` | `/auth/register` | — | Créer un compte |
| `POST` | `/auth/login` | — | Se connecter, reçoit un JWT |
| `GET` | `/auth/me` | JWT | Récupérer le profil connecté |

### Événements

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `GET` | `/events` | — | Liste des événements (filtres : search, city, price) |
| `GET` | `/events/featured` | — | Événements mis en avant (landing page) |
| `GET` | `/events/:id` | — | Détail d'un événement + types de billets |
| `POST` | `/events` | Admin | Créer un événement |
| `PUT` | `/events/:id` | Admin | Modifier un événement |
| `DELETE` | `/events/:id` | Admin | Supprimer un événement |
| `POST` | `/events/:id/ticket-types` | Admin | Ajouter un type de billet |

### Commandes

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `POST` | `/orders` | JWT | Créer une commande depuis le panier |
| `GET` | `/orders/me` | JWT | Commandes de l'utilisateur connecté |
| `GET` | `/orders/:id` | JWT | Détail d'une commande |

### Billets

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `GET` | `/tickets/me` | JWT | Billets de l'utilisateur connecté |
| `GET` | `/tickets/:id/qrcode` | JWT | Générer le QR Code d'un billet |
| `POST` | `/tickets/verify` | Admin | Vérifier un QR Code à l'entrée |
| `PUT` | `/tickets/:id/check-in` | Admin | Marquer un billet comme utilisé |

### Codes promo

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `POST` | `/promo-codes/validate` | JWT | Valider un code promo sur un panier |
| `GET` | `/promo-codes` | Admin | Lister tous les codes |
| `POST` | `/promo-codes` | Admin | Créer un code promo |
| `DELETE` | `/promo-codes/:id` | Admin | Supprimer un code |

### Admin

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `GET` | `/admin/stats` | Admin | Statistiques globales (CA, users, billets…) |
| `GET` | `/admin/users` | Admin | Liste de tous les utilisateurs |
| `GET` | `/admin/orders` | Admin | Liste de toutes les commandes |

### Divers

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `GET` | `/health` | — | Vérification santé de l'API |

---

## 13. Modèle de données

### `users`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `first_name` | VARCHAR | Prénom |
| `last_name` | VARCHAR | Nom |
| `email` | VARCHAR UNIQUE | Email (identifiant de connexion) |
| `password_hash` | VARCHAR | Mot de passe hashé (bcrypt) |
| `role` | ENUM | `user` ou `admin` |
| `created_at` | TIMESTAMP | Date d'inscription |

### `events`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `title` | VARCHAR | Nom de l'événement |
| `description` | TEXT | Description |
| `category` | VARCHAR | Catégorie (soirée, gala…) |
| `location` | VARCHAR | Nom du lieu |
| `address` | VARCHAR | Adresse complète |
| `city` | VARCHAR | Ville |
| `start_date` | TIMESTAMP | Date de début |
| `end_date` | TIMESTAMP | Date de fin |
| `image_url` | VARCHAR | URL de l'image |
| `status` | ENUM | `published`, `draft`, `cancelled` |
| `total_capacity` | INTEGER | Capacité totale |

### `ticket_types`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `event_id` | UUID FK | Événement associé |
| `name` | VARCHAR | Nom du type (ex : Early Bird) |
| `price` | NUMERIC | Prix du billet |
| `ticket_kind` | ENUM | `free` ou `paid` |
| `quantity_available` | INTEGER | Nombre total disponible |
| `quantity_sold` | INTEGER | Nombre vendu |

### `orders`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `user_id` | UUID FK | Utilisateur |
| `promo_code_id` | UUID FK | Code promo appliqué (nullable) |
| `total_amount` | NUMERIC | Montant total payé |
| `status` | ENUM | `completed`, `pending`, `cancelled` |
| `created_at` | TIMESTAMP | Date de commande |

### `tickets`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `order_id` | UUID FK | Commande |
| `user_id` | UUID FK | Utilisateur |
| `event_id` | UUID FK | Événement |
| `ticket_type_id` | UUID FK | Type de billet |
| `qr_code` | VARCHAR UNIQUE | Valeur QR Code (`ISE-…`) |
| `status` | ENUM | `valid`, `used`, `cancelled` |

### `payments`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `order_id` | UUID FK | Commande |
| `amount` | NUMERIC | Montant |
| `method` | VARCHAR | Méthode (`mock_payment`) |
| `status` | ENUM | `paid`, `pending`, `failed` |
| `transaction_reference` | VARCHAR | Référence de transaction |

### `promo_codes`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `code` | VARCHAR UNIQUE | Code (ex : `WELCOME10`) |
| `discount_type` | ENUM | `percent` ou `fixed` |
| `discount_value` | NUMERIC | Valeur de la réduction |
| `max_uses` | INTEGER | Nombre max d'utilisations |
| `used_count` | INTEGER | Nombre d'utilisations actuelles |
| `expires_at` | TIMESTAMP | Date d'expiration |
| `is_active` | BOOLEAN | Actif ou non |

---

## 14. Structure des fichiers

```
ise-website-master/
│
├── docker-compose.yml
├── .env                          ← à créer (non versionné)
├── README.md
│
├── database/
│   └── init.sql                  ← schéma SQL + données initiales
│
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js                 ← point d'entrée Express
│   └── src/
│       ├── config/
│       │   └── db.js             ← connexion PostgreSQL (pool)
│       ├── controllers/          ← logique des routes
│       │   ├── admin.controller.js
│       │   ├── auth.controller.js
│       │   ├── event.controller.js
│       │   ├── order.controller.js
│       │   ├── promo.controller.js
│       │   └── ticket.controller.js
│       ├── middlewares/
│       │   ├── auth.middleware.js      ← vérification JWT
│       │   ├── role.middleware.js      ← vérification rôle admin
│       │   ├── security.middleware.js  ← Helmet, CORS, rate-limit
│       │   ├── validate.middleware.js  ← validation des champs
│       │   └── error.middleware.js     ← gestion centralisée des erreurs
│       ├── routes/               ← définition des routes Express
│       ├── services/             ← requêtes SQL métier
│       └── utils/
│           ├── generateToken.js  ← création JWT
│           └── validators.js     ← règles de validation
│
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── index.html                ← point d'entrée HTML + Google Fonts
    └── src/
        ├── main.jsx              ← montage React
        ├── App.jsx               ← shell : Navbar + Router + Footer
        ├── styles/
        │   └── index.css         ← design system complet (CSS custom)
        ├── context/
        │   ├── AuthContext.jsx   ← état global auth (JWT, user, login/logout)
        │   └── CartContext.jsx   ← état global panier (localStorage)
        ├── components/
        │   ├── Navbar.jsx        ← barre de navigation (hamburger mobile)
        │   ├── Footer.jsx        ← pied de page avec colonnes de liens
        │   ├── EventCard.jsx     ← carte événement réutilisable
        │   ├── LoadingSpinner.jsx
        │   ├── ProtectedRoute.jsx  ← redirige vers /login si non connecté
        │   └── AdminRoute.jsx      ← redirige si rôle non admin
        ├── pages/
        │   ├── LandingPage.jsx
        │   ├── CataloguePage.jsx
        │   ├── EventDetailsPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── ProfilePage.jsx
        │   ├── CartPage.jsx
        │   ├── MyTicketsPage.jsx
        │   ├── OrdersPage.jsx
        │   ├── OrderDetailsPage.jsx
        │   ├── NotFoundPage.jsx
        │   └── admin/
        │       ├── AdminDashboard.jsx
        │       ├── AdminEvents.jsx
        │       ├── AdminOrders.jsx
        │       ├── AdminPromoCodes.jsx
        │       ├── AdminScanner.jsx
        │       └── AdminUsers.jsx
        ├── router/
        │   └── AppRouter.jsx     ← toutes les routes React
        └── services/             ← appels Axios vers l'API
            ├── api.js            ← instance Axios + injection du JWT
            ├── authService.js
            ├── eventService.js
            ├── orderService.js
            ├── ticketService.js
            ├── promoService.js
            ├── adminService.js
            └── adminEventService.js
```

---

## 15. Commandes Docker utiles

### Statut des conteneurs

```bash
docker ps
```

### Logs en direct

```bash
docker logs -f ise_frontend     # logs Vite
docker logs -f ise_backend      # logs Express + erreurs API
docker logs -f ise_database     # logs PostgreSQL
```

### Redémarrer un service

```bash
docker compose restart backend
docker compose restart frontend
docker compose restart backend frontend
```

### Reconstruire après modification du code

```bash
docker compose up --build
```

### Accéder à la base PostgreSQL

```bash
docker exec -it ise_database psql -U ise_admin -d ise_ticketing
```

Commandes SQL utiles :

```sql
\dt                                                          -- lister les tables
SELECT id, first_name, email, role FROM users;              -- voir les users
SELECT id, title, status FROM events;                       -- voir les événements
SELECT id, qr_code, status FROM tickets;                    -- voir les billets
SELECT code, discount_type, discount_value FROM promo_codes; -- voir les promos
\q                                                           -- quitter
```

### Repartir de zéro (base incluse)

```bash
docker compose down -v
docker compose up --build
```

---

## 16. Résolution des problèmes fréquents

### Le projet ne démarre pas (variables manquantes)

```
level=warning msg="The POSTGRES_PASSWORD variable is not set"
```

**Cause :** le fichier `.env` est absent.  
**Solution :** créer le `.env` à la racine du projet (voir [section 5](#5-installation--lancement)).

---

### Page blanche sur le frontend

**Étapes de diagnostic :**

1. Ouvrir la console du navigateur (`F12 > Console`)
2. Vérifier les erreurs réseau (`F12 > Network`)
3. Consulter les logs du frontend :

```bash
docker logs ise_frontend --tail 100
```

---

### L'API ne répond pas

Tester le health check :

```bash
curl http://localhost:5000/api/health
```

Voir les logs backend :

```bash
docker logs ise_backend --tail 150
```

---

### Erreur de connexion à la base

**Symptôme :** le backend crashe avec une erreur `ECONNREFUSED` ou `password authentication failed`.

**Solution :** vérifier que `DATABASE_URL` dans `.env` utilise bien `database` comme hôte (et non `localhost`) :

```env
DATABASE_URL=postgresql://ise_admin:ise_password@database:5432/ise_ticketing
```

---

### Mot de passe admin perdu ou invalide

Réinitialiser le hash directement en base :

```powershell
# Windows PowerShell
$hash = docker exec ise_backend node -e "const bcrypt=require('bcryptjs'); console.log(bcrypt.hashSync('Admin@123456',10));"
$hash = $hash.Trim()
docker exec -i ise_database psql -U ise_admin -d ise_ticketing -c "INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES ('Admin', 'ISE', 'admin@ise-lille.fr', '$hash', 'admin') ON CONFLICT (email) DO UPDATE SET password_hash = '$hash', role = 'admin';"
```

Puis redémarrer :

```bash
docker compose restart backend
```

---

### Port déjà utilisé

**Symptôme :** `bind: address already in use`

**Solution :** changer le port dans `.env` :

```env
FRONTEND_PORT=3000
BACKEND_PORT=3001
```

---

## 17. Sécurité

| Mécanisme | Détail |
|-----------|--------|
| **Authentification** | JWT signé avec `JWT_SECRET`, expiration configurable |
| **Mots de passe** | Hashés avec bcrypt (coût 10) |
| **Routes protégées** | Middleware `protect` sur toutes les routes privées |
| **Routes admin** | Middleware `authorizeRoles('admin')` en plus de `protect` |
| **Headers HTTP** | Helmet (Content-Security-Policy, XSS protection…) |
| **Rate limiting** | express-rate-limit sur les routes d'auth |
| **CORS** | Restreint au frontend local |
| **Validation** | Validation email et mot de passe (min 8 caractères) côté backend |

> Le paiement est **simulé** (aucune carte bancaire réelle). Prévu pour intégration Stripe future.

---

## 18. Améliorations futures

- [ ] Intégration Stripe (paiement réel)
- [ ] Emails de confirmation de commande
- [ ] Export PDF des billets
- [ ] Annulation et remboursement de commande
- [ ] Upload d'images pour les événements
- [ ] Pagination du catalogue et des tables admin
- [ ] Recherche avancée (dates, catégories)
- [ ] Notifications push / email
- [ ] Déploiement cloud (Railway, Render, VPS)
- [ ] Reverse proxy Nginx + HTTPS
- [ ] CI/CD avec GitHub Actions
- [ ] Tests unitaires et E2E (Vitest, Playwright)
- [ ] Monitoring (Prometheus, Grafana)

---

## Auteur

Projet réalisé dans le cadre d'un apprentissage Full-Stack — React, Node.js, PostgreSQL, Docker, architecture SaaS.

**ISE — Institut des Soirées Étudiantes** · Lille, France