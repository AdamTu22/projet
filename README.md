# FoodExpress (projet MEAN Stack intégré)

Plateforme de commande et de livraison de repas en ligne : MongoDB, Express.js, Angular, Node.js.
Ce dossier regroupe le travail des 5 étudiants dans un seul projet qui s'installe et se lance.

## Structure

```
MEANstack-objectif/
├── backend/          API Express (config, models, controllers, routes, middleware, seeds, tests)
├── frontend/         Application Angular 22 (core, shared, pages, menu, restaurant-dashboard, admin-dashboard)
├── infrastructure/   Docker (MongoDB, backend, frontend + nginx)
├── postman/          Collection Postman de toutes les routes
├── INTEGRATION.md    Ce qui a été changé lors de la fusion, étudiant par étudiant
└── README.md
```

## Prérequis

- Node.js 22.22+ ou 24 (`node -v`)
- MongoDB (local, ou `docker compose up -d mongo` dans `infrastructure/`)
- Angular CLI (facultatif) : `npm install -g @angular/cli`

## 1. Backend (port 5000)

```bash
cd backend
npm install
copy .env.example .env      # Windows (cp sur Mac/Linux), puis changer JWT_SECRET
npm run seed                # données de test (vide la base foodexpress !)
npm run dev                 # http://localhost:5000
npm test                    # 21 tests API (utilise des bases de test séparées)
```

Générer un JWT_SECRET : `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

## 2. Frontend (port 4300)

```bash
cd frontend
npm install
npm start                   # http://localhost:4300
```

## Comptes de test (après `npm run seed`)

Mot de passe pour tous : **Password123**

| Email | Rôle | Remarque |
|---|---|---|
| client@foodexpress.com | client | a déjà une commande en attente |
| resto1@foodexpress.com | restaurateur | propriétaire de Pizza House |
| resto2@foodexpress.com | restaurateur | propriétaire de Dar Tounsi et Burger Corner (en attente de validation) |
| admin@foodexpress.com | admin | |

## Scénario de démonstration

1. Client : Accueil → Pizza House → ajouter 2 Pizza Margherita + 1 Coca-Cola → Panier → Commander → adresse → Valider.
2. Restaurateur (resto1) : Tableau de bord → Commandes → Accepter → En préparation → En livraison → Livrée.
3. Client : Mes commandes → le suivi avance à chaque étape.
4. Admin : Statistiques, Restaurants (valider Burger Corner).

## Pages de l'application

| Espace | Pages |
|---|---|
| Public | Accueil, Restaurants (recherche, filtres, tri), Menu d'un restaurant, Connexion, Inscription |
| Client | Panier, Commande (checkout), Mes commandes (suivi), Profil |
| Restaurateur | Tableau de bord, Mon restaurant (infos + catégories du menu), Mes plats, Commandes reçues, Profil |
| Administrateur | Statistiques, Restaurants, Catégories de cuisine, Utilisateurs, Profil |

## Routes principales de l'API

| Méthode | Route | Accès |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/auth/me | connecté |
| PUT | /api/users/me, /api/users/me/password | connecté |
| GET, PATCH | /api/users, /api/users/:id/status | admin |
| GET | /api/restaurants, /api/restaurants/:id | public |
| POST, PUT, DELETE | /api/restaurants(/:id) | restaurateur propriétaire / admin |
| PATCH | /api/restaurants/:id/status | admin |
| GET | /api/categories(?restaurant=) | public |
| POST, PUT, DELETE | /api/categories(/:id) | admin / restaurateur propriétaire |
| GET | /api/dishes, /api/dishes/:id | public |
| POST, PUT, PATCH, DELETE | /api/dishes(/:id) | restaurateur propriétaire / admin |
| POST | /api/orders | client |
| GET | /api/orders/my-orders | connecté |
| GET | /api/orders/restaurant | restaurateur / admin |
| GET | /api/orders/:id | client, restaurateur concerné, admin |
| PUT | /api/orders/:id/status | restaurateur propriétaire / admin |
| GET | /api/dashboard/restaurant | restaurateur / admin |
| GET | /api/dashboard/admin | admin |

Le détail et des exemples sont dans `postman/FoodExpress.postman_collection.json`.

## Docker (optionnel)

```bash
cd infrastructure
copy .env.example .env      # mettre le même JWT_SECRET
docker compose up --build   # front http://localhost:8090, API http://localhost:5000
```


## Documentation de conception

- [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md) : cahier des charges du groupe (présentation, besoins, fonctionnalités)
- [`docs/uml/`](docs/uml/README.md) : diagrammes UML (cas d'utilisation, classes, séquences)
- [`docs/modelisation-mongodb.md`](docs/modelisation-mongodb.md) : collections, champs et relations
