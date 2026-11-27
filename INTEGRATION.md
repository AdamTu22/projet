# Notes d'intégration

Les dossiers `Student-1` à `Student-5` n'ont pas été modifiés : tout a été copié ici puis harmonisé.

## Conventions communes retenues (celles du cahier des charges)

| Point | Choix | Pourquoi |
|---|---|---|
| Noms des champs | français, comme la section 5 du cahier des charges (`nom`, `prenom`, `telephone`, `typeCuisine`, `fraisLivraison`, `prix`, `disponible`, `articles`, `quantite`, `prixUnitaire`, `statut`…) | les étudiants 1, 2 et 4 avaient des noms anglais différents les uns des autres |
| Rôles | `client`, `restaurateur`, `admin` | Étudiant 1 utilisait `CLIENT / RESTAURANT / ADMIN` |
| Statuts de commande | `en_attente`, `acceptee`, `en_preparation`, `en_livraison`, `livree`, `annulee` | cycle de vie du module 5 |
| Statut restaurant | `en_attente`, `valide`, `suspendu` | Étudiant 2 utilisait `pending / approved / suspended` |
| Fichiers backend | `authController.js`, `authMiddleware.js`… (section 4.3) | Étudiant 1 utilisait `AuthController.js`, `AuthMiddleware.js` |
| Middlewares | `const { protect, optionalAuth } = require('../middleware/authMiddleware')` et `const { authorizeRoles } = require('../middleware/roleMiddleware')` | trois signatures différentes chez les étudiants 1, 2, 3 et 5 |
| Port API | 5000 (3000 au départ, changé pour éviter le conflit avec WAMP) | commun |
| Angular | 22, composants standalone, Bootstrap 5, sans SSR | version des étudiants 1, 2 et 4 ; le SSR plantait avec `localStorage` |
| Erreurs API | `{ message }` en français | |

**Angular 22 met les composants en `OnPush` par défaut.** Les pages des étudiants 2, 4 et 5 modifient de simples propriétés après un appel HTTP : sans réglage, l'écran ne se mettait pas à jour (chargement infini). Ces composants ont maintenant `changeDetection: ChangeDetectionStrategy.Eager`, et zone.js est activé (`provideZoneChangeDetection`).

## Par étudiant

### Étudiant 1 : authentification et utilisateurs
- Backend repris presque tel quel (contrôle `isActive` à chaque requête, bcrypt, express-validator), avec les champs et rôles harmonisés et les messages de validation en français.
- **Front-end non livré** (le dossier ne contient que le projet Angular vide). Complété à l'intégration : pages `login` et `register` avec validation des formulaires (mêmes règles que le serveur), page `profile` (consultation, modification nom/prénom/téléphone, changement de mot de passe, lien vers les commandes, déconnexion), page `admin-dashboard/users` (liste paginée, recherche, filtre rôle/état, activation/désactivation). `AuthService`, `authInterceptor` et `roleGuard` finalisés ; `UserService` ajouté.
- Messages d'erreur de `userController.js` traduits en français.

### Étudiant 2 : restaurants et catégories
- Backend repris avec les champs du cahier des charges (`horaires` devient un texte comme dans l'exemple ; `city`, `phone` et le tableau `categories` sont retirés).
- Corrections : `routes/categoryRoutes.js` manquait (le fichier `routes/categoryController.js` était une copie du contrôleur) ; `restaurant.model.ts` était dans `pages/restaurants/` alors que les imports pointaient vers `core/models/` ; `home.component.ts` était en double dans `core/models/`.
- `Category` sert aux deux usages : sans `restaurant` = catégorie de cuisine (admin), avec `restaurant` = catégorie de plats (restaurateur).
- **Page `pages/restaurants` absente** : ajoutée à l'intégration (recherche, filtre cuisine, ouverts, tri, pagination). À relire par l'Étudiant 2.
- Le menu de l'Étudiant 3 est intégré dans `restaurant-details`.
- Page **`admin-dashboard/categories`** ajoutée (ajout, modification, suppression des catégories de cuisine).
- L'admin choisit le **propriétaire** (compte restaurateur) quand il crée ou modifie un restaurant ; la liste admin affiche le propriétaire.
- Une catégorie encore utilisée (plats, ou restaurants pour un type de cuisine) ne peut plus être supprimée.

### Étudiant 3 : menus et plats
- Repris tel quel (modèle `Dish`, upload multer, contrôle du propriétaire, menu par catégorie, manage-dishes, 12 tests). Les stubs ont été supprimés et remplacés par le vrai code des autres étudiants.

### Étudiant 4 : panier et commandes
- Le backend acceptait le client, les prix et les frais de livraison envoyés par Angular, et les routes n'étaient pas protégées. Réécrit en gardant sa structure : client = utilisateur du jeton, nom et prix relus en base, plat disponible et du bon restaurant, quantité ≥ 1, total calculé par le serveur, frais du restaurant, transitions du cycle de vie, restaurateur limité à ses restaurants.
- Front : identifiants client/restaurant codés en dur retirés, frais de livraison fixes (7 DT) remplacés par ceux du restaurant, panier passé aux noms du cahier des charges.
- **`cart.html` était vide** (« cart works! ») : gabarit écrit à partir de `cart.ts` et `cart.css`. À relire par l'Étudiant 4.
- Ajout de `GET /api/orders/:id` (détail d'une commande).

### Étudiant 5 : dashboards, statistiques, intégration
- Dashboard restaurateur, gestion des commandes et statistiques admin repris (HTML/CSS gardés).
- Adapté au modèle de commande final (champs français) ; le restaurant n'est plus lu dans `?restaurantId=` envoyé par le client ni dans le `localStorage` : le serveur prend les restaurants du restaurateur connecté. Les routes en double `/api/restaurant-dashboard/orders` sont remplacées par les routes officielles `/api/orders/restaurant` et `/api/orders/:id/status`.
- Page **`restaurant-dashboard/my-restaurant`** ajoutée : le restaurateur crée son restaurant (en attente de validation), modifie ses informations (horaires, frais, image, ouvert/fermé) et gère les catégories de son menu.
- Partie « intégration » faite ici : `server.js`, `app.routes.ts`, `app.config.ts`, `.env.example`, seed commun (`npm run seed`), collection Postman, README, tests d'intégration commandes + statistiques (`tests/order.test.js`).

## Vérifications faites
- `npm test` dans `backend` : 30 tests sur 30 passent (MongoDB 7), dont `tests/admin.test.js` (utilisateurs, profil, propriétaire, catégories).
- `ng build` du frontend : OK.
- Parcours complet dans un navigateur : client (menu, panier, commande, suivi), restaurateur (stats, accepter une commande, manage-dishes), admin (statistiques, restaurants, utilisateurs, catégories), inscription, profil, « Mon restaurant ».

## Ports
API **5000**, Angular **4300**, Docker front **8090** (au lieu de 3000 / 4200 / 80, pour ne pas entrer en conflit avec WAMP).
