# Modélisation MongoDB – FoodExpress

Base de données : **`foodexpress`** (MongoDB, modélisée avec Mongoose).
Les schémas sont dans `backend/models/`. Toutes les collections ont les champs automatiques `_id`, `createdAt` et `updatedAt` (`timestamps: true`).

## Vue d'ensemble

| Collection | Modèle | Rôle |
|---|---|---|
| `users` | `User.js` | Comptes : clients, restaurateurs, administrateurs |
| `restaurants` | `Restaurant.js` | Restaurants partenaires |
| `categories` | `Category.js` | Catégories de cuisine (générales) et catégories de plats (par restaurant) |
| `dishes` | `Dish.js` | Plats proposés par les restaurants |
| `orders` | `Order.js` | Commandes passées par les clients, avec leurs articles |

![Diagramme de classes](uml/02-classes.png)

## Relations

| Relation | Cardinalité | Représentation |
|---|---|---|
| Un restaurateur possède des restaurants | `users` 1 — 0..n `restaurants` | référence `restaurants.owner` → `users._id` |
| Un restaurant a des catégories de plats | `restaurants` 1 — 0..n `categories` | référence `categories.restaurant` → `restaurants._id` |
| Une catégorie contient des plats | `categories` 1 — 0..n `dishes` | référence `dishes.categorie` → `categories._id` |
| Un restaurant propose des plats | `restaurants` 1 — 0..n `dishes` | référence `dishes.restaurant` → `restaurants._id` |
| Un client passe des commandes | `users` 1 — 0..n `orders` | référence `orders.client` → `users._id` |
| Un restaurant reçoit des commandes | `restaurants` 1 — 0..n `orders` | référence `orders.restaurant` → `restaurants._id` |
| Une commande contient des articles | `orders` 1 — 1..n articles | **sous-documents** `orders.articles[]` |
| Un article correspond à un plat | article 0..n — 1 `dishes` | référence `articles.plat` → `dishes._id` |

**Pourquoi des références ?** Les restaurants, plats et utilisateurs sont lus et modifiés séparément (menu, gestion, administration). Les références (`ObjectId` + `populate()`) évitent de dupliquer ces données.

**Pourquoi des sous-documents pour les articles ?** Un article n'existe que dans sa commande. Le nom et le prix du plat y sont **copiés au moment de l'achat** : si le restaurateur change le prix ou supprime le plat, l'historique des commandes ne change pas (remarque importante de la section 5 du cahier des charges).

## Collection `users`

| Champ | Type | Contraintes |
|---|---|---|
| `nom` | String | obligatoire |
| `prenom` | String | obligatoire |
| `email` | String | obligatoire, **unique**, en minuscules (règle 1) |
| `telephone` | String | 8 à 15 chiffres (vérifié à l'inscription) |
| `password` | String | obligatoire, **haché avec bcrypt** (règle 11), jamais renvoyé (`select: false`) |
| `role` | String | `client` (par défaut), `restaurateur`, `admin` |
| `isActive` | Boolean | `true` par défaut ; `false` = compte bloqué (règle 10) |

```json
{
  "nom": "Ali", "prenom": "Ahmed", "email": "client@foodexpress.com",
  "telephone": "22123456", "password": "$2b$12$...", "role": "client", "isActive": true
}
```

## Collection `restaurants`

| Champ | Type | Contraintes |
|---|---|---|
| `nom` | String | obligatoire, 100 caractères max |
| `description` | String | 1000 caractères max |
| `adresse` | String | obligatoire |
| `typeCuisine` | String | obligatoire (nom d'une catégorie de cuisine : Italien, Tunisien...) |
| `image` | String | URL de l'image |
| `fraisLivraison` | Number | ≥ 0, 0 par défaut |
| `horaires` | String | ex. `"10:00 - 23:00"` |
| `isOpen` | Boolean | ouvert / fermé, géré par le restaurateur |
| `statut` | String | `en_attente` (par défaut), `valide`, `suspendu` (géré par l'admin) |
| `owner` | ObjectId → `users` | obligatoire, compte restaurateur propriétaire |

Index : `nom` ; `{ typeCuisine, statut }` (filtre de la liste publique).
Seuls les restaurants `valide` sont visibles par les clients et peuvent recevoir des commandes.

```json
{
  "nom": "Pizza House", "description": "Restaurant spécialisé en pizzas",
  "adresse": "Centre-ville", "typeCuisine": "Italien", "image": "pizza-house.jpg",
  "fraisLivraison": 5, "horaires": "10:00 - 23:00", "isOpen": true,
  "statut": "valide", "owner": "ObjectId(USER_ID)"
}
```

## Collection `categories`

Une seule collection pour les deux types de catégories :

| `restaurant` | Signification | Géré par |
|---|---|---|
| `null` | Catégorie de **cuisine** générale (Pizza, Tunisien, Fast-food...) | administrateur |
| ObjectId | Catégorie de **plats** d'un restaurant (Entrées, Pizzas, Boissons...) | restaurateur propriétaire |

| Champ | Type | Contraintes |
|---|---|---|
| `nom` | String | obligatoire, 50 caractères max |
| `description` | String | 300 caractères max |
| `restaurant` | ObjectId → `restaurants` | `null` par défaut |

Index unique : `{ nom, restaurant }` (pas deux fois « Pizzas » dans le même restaurant).
Une catégorie encore utilisée par des plats (ou par des restaurants pour une cuisine) ne peut pas être supprimée.

```json
{ "nom": "Pizzas", "description": "Différents types de pizzas", "restaurant": "ObjectId(RESTAURANT_ID)" }
```

## Collection `dishes`

| Champ | Type | Contraintes |
|---|---|---|
| `nom` | String | obligatoire, 100 caractères max |
| `description` | String | 1000 caractères max |
| `prix` | Number | obligatoire, ≥ 0 (en DT) |
| `image` | String | `/uploads/dishes/...` (envoyée avec multer) ou URL |
| `disponible` | Boolean | `true` par défaut ; un plat indisponible ne peut pas être commandé (règle 3) |
| `categorie` | ObjectId → `categories` | obligatoire |
| `restaurant` | ObjectId → `restaurants` | obligatoire |

Index : `restaurant` ; `{ restaurant, categorie }` (affichage du menu par catégorie) ; index texte sur `nom` et `description`.

```json
{
  "nom": "Pizza Margherita", "description": "Tomate, mozzarella et basilic",
  "prix": 15, "image": "pizza.jpg", "disponible": true,
  "categorie": "ObjectId(CATEGORY_ID)", "restaurant": "ObjectId(RESTAURANT_ID)"
}
```

## Collection `orders`

| Champ | Type | Contraintes |
|---|---|---|
| `client` | ObjectId → `users` | obligatoire, pris dans le jeton JWT (jamais envoyé par Angular) |
| `restaurant` | ObjectId → `restaurants` | obligatoire |
| `articles` | tableau de sous-documents | au moins 1 article (règle 4) |
| `articles.plat` | ObjectId → `dishes` | obligatoire |
| `articles.nom` | String | copié depuis le plat au moment de l'achat |
| `articles.quantite` | Number | ≥ 1 (règle 5) |
| `articles.prixUnitaire` | Number | copié depuis le plat au moment de l'achat |
| `adresseLivraison` | String | obligatoire |
| `remarque` | String | facultative |
| `sousTotal` | Number | calculé par le serveur : Σ prixUnitaire × quantite (règle 6) |
| `fraisLivraison` | Number | copié depuis le restaurant |
| `total` | Number | calculé par le serveur : sousTotal + fraisLivraison |
| `modePaiement` | String | `livraison` (par défaut) ; `en_ligne` prévu pour une extension |
| `statut` | String | `en_attente` (par défaut), `acceptee`, `en_preparation`, `en_livraison`, `livree`, `annulee` |

Cycle de vie (règle 8), vérifié par le serveur ; une commande livrée ou annulée ne change plus (règle 9) :

```
en_attente ──► acceptee ──► en_preparation ──► en_livraison ──► livree
     │             │
     └──► annulee ◄┘
```

```json
{
  "client": "ObjectId(USER_ID)", "restaurant": "ObjectId(RESTAURANT_ID)",
  "articles": [
    { "plat": "ObjectId(DISH_ID)", "nom": "Pizza Margherita", "quantite": 2, "prixUnitaire": 15 }
  ],
  "adresseLivraison": "Avenue Habib Bourguiba", "remarque": "Sans oignons",
  "sousTotal": 30, "fraisLivraison": 5, "total": 35,
  "modePaiement": "livraison", "statut": "en_attente"
}
```

## Agrégations utilisées (statistiques)

`backend/controllers/dashboardController.js` :

- **Restaurateur** : nombre de commandes, commandes en attente et acceptées, chiffre d'affaires (hors commandes annulées), plats les plus commandés (`$unwind` sur `articles`, `$group` par plat, `$sort`, `$limit`).
- **Administrateur** : nombre de clients, de restaurants, de commandes et chiffre d'affaires global.

## Données de test

`npm run seed` (dans `backend`) remplit la base avec 4 comptes, 3 restaurants, les catégories, 11 plats et une commande. Voir le README pour les comptes.
