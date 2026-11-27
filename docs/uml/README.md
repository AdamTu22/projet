# Diagrammes UML – FoodExpress

Diagrammes tirés du code fusionné (modèles Mongoose, routes et contrôleurs Express).
Chaque diagramme existe en **PNG** (pour le rapport), en **SVG** (vectoriel) et, sauf le cas d'utilisation, en source **Mermaid** (`.mmd`, modifiable et affichée directement par GitHub ou VS Code).

| Fichier | Type | Contenu |
|---|---|---|
| `01-cas-utilisation` | Cas d'utilisation | Les 4 acteurs (Visiteur, Client, Restaurateur, Administrateur) et leurs cas d'utilisation |
| `02-classes` | Classes | User, Restaurant, Category, Dish, Order et le sous-document Article, avec leurs relations |
| `03-sequence-authentification` | Séquence | Connexion et obtention du JWT |
| `04-sequence-passer-commande` | Séquence | Du panier à la création de la commande (total recalculé côté serveur) |
| `05-sequence-traiter-commande` | Séquence | Le restaurateur fait avancer le statut d'une commande |
| `06-sequence-valider-restaurant` | Séquence | L'administrateur valide ou suspend un restaurant |

Pour modifier un diagramme Mermaid : éditer le `.mmd`, puis le coller dans https://mermaid.live pour exporter une nouvelle image.
