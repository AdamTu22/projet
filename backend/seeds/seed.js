// Données de test de la base "foodexpress" (comptes, restaurants, catégories, plats, une commande).
// ATTENTION : vide d'abord les collections. Lancer avec : npm run seed
// Mot de passe de tous les comptes : Password123
//   admin@foodexpress.com    admin
//   resto1@foodexpress.com   restaurateur, propriétaire de "Pizza House"
//   resto2@foodexpress.com   restaurateur, propriétaire de "Dar Tounsi"
//   client@foodexpress.com   client
// (Étudiant 5 : script de données de test commun.)
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Dish = require('../models/Dish');
const Order = require('../models/Order');

const PASSWORD = 'Password123';

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Remplissage de la base ${mongoose.connection.name} ...`);

    await Promise.all([
      User.deleteMany({}), Restaurant.deleteMany({}), Category.deleteMany({}),
      Dish.deleteMany({}), Order.deleteMany({})
    ]);

    const hash = await bcrypt.hash(PASSWORD, 12);
    const user = (prenom, nom, email, telephone, role) => ({ prenom, nom, email, telephone, role, password: hash });

    const [admin, resto1, resto2, client] = await User.create([
      user('Admin', 'FoodExpress', 'admin@foodexpress.com', '20000001', 'admin'),
      user('Ali', 'Ben Salah', 'resto1@foodexpress.com', '20000002', 'restaurateur'),
      user('Sana', 'Trabelsi', 'resto2@foodexpress.com', '20000003', 'restaurateur'),
      user('Ahmed', 'Ali', 'client@foodexpress.com', '22123456', 'client')
    ]);

    // Catégories de cuisine générales (gérées par l'admin)
    await Category.create(['Pizza', 'Fast-food', 'Tunisien', 'Italien'].map((nom) => ({ nom })));

    const [pizzaHouse, darTounsi] = await Restaurant.create([
      { nom: 'Pizza House', description: 'Restaurant spécialisé en pizzas', adresse: 'Centre-ville', typeCuisine: 'Italien', fraisLivraison: 5, horaires: '10:00 - 23:00', statut: 'valide', owner: resto1._id },
      { nom: 'Dar Tounsi', description: 'Cuisine tunisienne traditionnelle', adresse: 'La Marsa', typeCuisine: 'Tunisien', fraisLivraison: 4, horaires: '11:00 - 22:00', statut: 'valide', owner: resto2._id },
      { nom: 'Burger Corner', description: 'Burgers et frites', adresse: 'Lac 2', typeCuisine: 'Fast-food', fraisLivraison: 3, horaires: '12:00 - 00:00', statut: 'en_attente', owner: resto2._id }
    ]);

    // Catégories de plats de chaque restaurant
    const cats = async (restaurant, noms) => {
      const created = await Category.create(noms.map((nom) => ({ nom, restaurant: restaurant._id })));
      return Object.fromEntries(created.map((c) => [c.nom, c._id]));
    };
    const ph = await cats(pizzaHouse, ['Entrées', 'Pizzas', 'Desserts', 'Boissons']);
    const dt = await cats(darTounsi, ['Entrées', 'Plats principaux', 'Sandwichs', 'Boissons']);

    const plat = (restaurant, categorie, nom, prix, description, disponible = true) =>
      ({ restaurant: restaurant._id, categorie, nom, prix, description, disponible });

    const dishes = await Dish.create([
      plat(pizzaHouse, ph['Entrées'], 'Salade César', 9, 'Laitue, poulet grillé, parmesan, croûtons'),
      plat(pizzaHouse, ph['Pizzas'], 'Pizza Margherita', 15, 'Tomate, mozzarella et basilic'),
      plat(pizzaHouse, ph['Pizzas'], 'Pizza 4 Fromages', 18, 'Mozzarella, gorgonzola, emmental, parmesan'),
      plat(pizzaHouse, ph['Pizzas'], 'Pizza Thon', 16, 'Tomate, mozzarella, thon, olives', false),
      plat(pizzaHouse, ph['Desserts'], 'Tiramisu', 7, 'Mascarpone, café, cacao'),
      plat(pizzaHouse, ph['Boissons'], 'Coca-Cola', 3, 'Canette 33 cl'),
      plat(darTounsi, dt['Entrées'], "Brik à l'œuf", 4, 'Feuille de malsouka, œuf, thon, persil'),
      plat(darTounsi, dt['Plats principaux'], 'Couscous agneau', 22, 'Semoule, légumes, agneau'),
      plat(darTounsi, dt['Plats principaux'], 'Ojja merguez', 14, 'Tomate, piment, œufs, merguez'),
      plat(darTounsi, dt['Sandwichs'], 'Fricassé', 3.5, 'Thon, œuf, olives, harissa'),
      plat(darTounsi, dt['Boissons'], 'Citronnade', 4, 'Citron frais maison', false)
    ]);

    // Une commande d'exemple (l'exemple du cahier des charges : 2 pizzas, 1 Coca, 1 tiramisu)
    const byName = (nom) => dishes.find((d) => d.nom === nom);
    const articles = [
      { plat: byName('Pizza Margherita')._id, nom: 'Pizza Margherita', quantite: 2, prixUnitaire: 15 },
      { plat: byName('Coca-Cola')._id, nom: 'Coca-Cola', quantite: 1, prixUnitaire: 3 },
      { plat: byName('Tiramisu')._id, nom: 'Tiramisu', quantite: 1, prixUnitaire: 7 }
    ];
    await Order.create({
      client: client._id,
      restaurant: pizzaHouse._id,
      articles,
      adresseLivraison: 'Avenue Habib Bourguiba',
      remarque: 'Sans oignons',
      sousTotal: 40,
      fraisLivraison: 5,
      total: 45,
      modePaiement: 'livraison',
      statut: 'en_attente'
    });

    console.log('Base remplie.');
    console.log(`Comptes : admin@ / resto1@ / resto2@ / client@foodexpress.com (mot de passe ${PASSWORD})`);
    console.log(`(admin id : ${admin._id})`);
  } catch (error) {
    console.error('Échec du seed :', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
