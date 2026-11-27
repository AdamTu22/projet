# Cahier des charges – FoodExpress

**Plateforme de commande et de livraison de repas en ligne**
Projet MEAN Stack – Année universitaire 2026/2027 – Groupe de 5 étudiants

---

## 1. Présentation du projet

### 1.1 Contexte

Les clients veulent commander leurs repas facilement depuis un ordinateur ou un smartphone, et les restaurants ont besoin d'un outil pour présenter leur menu, recevoir des commandes et suivre leurs ventes. FoodExpress met en relation les clients et les restaurants partenaires, sous la supervision d'un administrateur.

### 1.2 Objectifs

- Proposer une interface simple, intuitive et responsive.
- Centraliser les restaurants et leurs menus.
- Permettre aux clients de constituer un panier et de commander en ligne.
- Assurer le suivi de l'état des commandes.
- Offrir aux restaurateurs un espace de gestion (menu, commandes, statistiques).
- Permettre à l'administrateur de superviser la plateforme.
- Garantir la cohérence et la sécurité des données.

### 1.3 Périmètre

Application web complète : front-end Angular, API REST Node.js/Express, base MongoDB. Le paiement se fait à la livraison dans cette première version ; le paiement en ligne est prévu comme extension.

## 2. Acteurs

| Acteur | Description |
|---|---|
| **Visiteur** | Personne non connectée : consulte les restaurants et les menus, peut s'inscrire ou se connecter. |
| **Client** | Visiteur inscrit : gère son panier, passe des commandes, suit leur état, gère son profil. |
| **Restaurateur** | Gère son restaurant, les catégories et les plats de son menu, traite les commandes reçues, consulte ses statistiques. |
| **Administrateur** | Gère les utilisateurs, les restaurants, les catégories de cuisine et consulte les statistiques globales. |

Le diagramme de cas d'utilisation est dans [`uml/01-cas-utilisation.png`](uml/01-cas-utilisation.png).

## 3. Besoins fonctionnels

### Module 1 – Comptes utilisateurs

- **Inscription** : nom, prénom, email, téléphone, mot de passe, confirmation. Tous les champs sont obligatoires, l'email doit être valide et unique, le mot de passe doit contenir au moins 8 caractères avec une majuscule, une minuscule et un chiffre, la confirmation doit correspondre. Le compte créé a le rôle **client**.
- **Connexion** par email et mot de passe, puis redirection vers l'espace correspondant au rôle (accueil pour le client, tableau de bord pour le restaurateur, statistiques pour l'admin).
- **Profil** : consulter ses informations, modifier nom, prénom et téléphone, changer son mot de passe, consulter ses anciennes commandes, se déconnecter.

### Module 2 – Consultation des restaurants

- Page d'accueil avec bannière, barre de recherche, catégories de cuisine et restaurants populaires.
- Chaque restaurant affiche : nom, image, description, adresse, type de cuisine, horaires, état ouvert/fermé, frais de livraison.
- Recherche par nom, filtre par type de cuisine, filtre « ouverts », tri alphabétique, pagination.
- Seuls les restaurants validés par l'administrateur sont visibles.

### Module 3 – Menus et plats

- Le menu d'un restaurant est présenté par catégorie (Entrées, Plats principaux, Pizzas, Sandwichs, Desserts, Boissons...).
- Chaque plat affiche : nom, image, description, prix en DT, catégorie, disponibilité.
- Le restaurateur peut ajouter, modifier et supprimer un plat, changer son prix, sa disponibilité et sa catégorie, et téléverser une photo.
- Un plat indisponible est signalé et ne peut pas être ajouté au panier.

### Module 4 – Panier

- Ajouter un plat, augmenter ou diminuer la quantité, supprimer un plat.
- Afficher le prix unitaire, le sous-total, les frais de livraison et le total.
- Le panier ne contient que des plats d'un seul restaurant et il est conservé pendant la navigation.

Exemple : 2 × Pizza Margherita (15 DT) + 1 × Coca-Cola (3 DT) + 1 × Tiramisu (7 DT) = 40 DT, + 5 DT de livraison = **45 DT**.

### Module 5 – Commandes

- Passer une commande : consulter le panier, saisir l'adresse de livraison, ajouter une remarque, choisir le mode de paiement (à la livraison), confirmer.
- Suivre l'historique de ses commandes et le statut de chacune.
- Cycle de vie : **en attente → acceptée → en préparation → en livraison → livrée**, ou **annulée** (refus) depuis « en attente » ou « acceptée ».

### Module 6 – Espace restaurateur

- Tableau de bord : nombre total de commandes, commandes en attente, commandes acceptées, chiffre d'affaires, plats les plus commandés.
- Consulter les nouvelles commandes et leur détail, accepter ou refuser, faire avancer le statut.
- Gérer son restaurant (informations, horaires, frais, ouvert/fermé), les catégories de son menu et ses plats. Un nouveau restaurant attend la validation de l'administrateur.

### Module 7 – Espace administrateur

- **Utilisateurs** : liste, recherche, filtre par rôle et par état, activation ou désactivation d'un compte.
- **Restaurants** : ajout (avec choix du restaurateur propriétaire), modification, suppression, validation ou suspension.
- **Catégories de cuisine** : ajout, modification, suppression.
- **Statistiques** : nombre de clients, de restaurants, de commandes et chiffre d'affaires global.

## 4. Règles de gestion

1. Un email ne peut être associé qu'à un seul compte.
2. Un utilisateur doit être authentifié pour passer une commande.
3. Un client ne peut commander que des plats disponibles.
4. Une commande contient au moins un article.
5. La quantité de chaque article est supérieure ou égale à 1.
6. Le total est calculé par le serveur, jamais accepté tel quel depuis Angular.
7. Un restaurateur ne peut modifier que les commandes de ses restaurants.
8. Le statut d'une commande respecte le cycle de vie défini.
9. Une commande livrée ne peut plus être modifiée.
10. Un utilisateur désactivé ne peut plus accéder à son compte.
11. Les mots de passe sont hachés (bcrypt) avant stockage.
12. Les autorisations sont vérifiées côté serveur, même si les pages sont protégées côté Angular.

Règles complémentaires retenues par le groupe :

- Le nom et le prix d'un plat sont copiés dans la commande au moment de l'achat.
- Un restaurant non validé ou fermé ne peut pas recevoir de commande.
- Une catégorie encore utilisée ne peut pas être supprimée.
- Un administrateur ne peut pas désactiver son propre compte.

## 5. Besoins non fonctionnels

| Exigence | Réponse apportée |
|---|---|
| Ergonomie | Interface Bootstrap épurée, messages d'erreur en français sous chaque champ |
| Responsive | Grille Bootstrap, menu repliable, tableaux adaptés aux petits écrans |
| Sécurité | JWT, bcrypt, contrôle des rôles côté serveur (`authMiddleware`, `roleMiddleware`), validation avec express-validator |
| Performance | Pagination des restaurants et des utilisateurs, index MongoDB |
| Maintenabilité | Code découpé en modèles, contrôleurs, routes, middlewares (back) et composants, services, guards (front) |
| Fiabilité | Gestion des erreurs, vérification de la cohérence des commandes, tests d'intégration |

## 6. Architecture technique

| Couche | Technologie |
|---|---|
| Front-end | Angular 22 (composants standalone), Bootstrap 5 |
| Back-end | Node.js, Express 5 (API REST) |
| Base de données | MongoDB, ODM Mongoose |
| Authentification | JWT (jsonwebtoken), bcryptjs |
| Fichiers | multer (photos des plats) |
| Tests | node:test + supertest, collection Postman |

Ports en développement : API **5000**, Angular **4300**.

## 7. Interfaces

| Écran | Contenu |
|---|---|
| Accueil | Navigation, bannière, recherche, catégories de cuisine, restaurants populaires, pied de page |
| Liste des restaurants | Recherche, filtres, tri, pagination |
| Menu d'un restaurant | Plats par catégorie, ajout au panier |
| Panier et commande | Articles, quantités, frais de livraison, total, adresse, paiement |
| Suivi des commandes | Historique et avancement du statut |
| Dashboard restaurateur | Statistiques, mon restaurant, plats, commandes |
| Dashboard administrateur | Statistiques, restaurants, catégories, utilisateurs |

## 8. Livrables

| Livrable | Emplacement |
|---|---|
| Cahier des charges | `docs/cahier-des-charges.md` (ce document) |
| Diagrammes UML | `docs/uml/` |
| Modélisation MongoDB | `docs/modelisation-mongodb.md` |
| Code source | `backend/` et `frontend/` |
| Base de données (script) | `backend/seeds/seed.js` (`npm run seed`) |
| Documentation technique | `README.md` |
| Collection Postman | `postman/FoodExpress.postman_collection.json` |

## 9. Répartition du travail

| Étudiant | Responsabilité | Modules |
|---|---|---|
| Étudiant 1 | Authentification, utilisateurs, sécurité | 1, 7 (utilisateurs) |
| Étudiant 2 | Restaurants et catégories | 2, 7 (restaurants, catégories) |
| Étudiant 3 | Menus et plats | 3 |
| Étudiant 4 | Panier, commandes, suivi | 4, 5 |
| Étudiant 5 | Dashboards, statistiques, intégration, qualité | 6, 7 (statistiques) |
