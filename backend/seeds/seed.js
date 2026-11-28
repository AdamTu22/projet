// Données de test de la base "foodexpress".
// ATTENTION : vide d'abord toutes les collections.
// Lancer avec : npm run seed
//
// Comptes (mot de passe : Password123)
//   admin@foodexpress.com    → admin
//   resto1@foodexpress.com   → restaurateur (Pizza House)
//   resto2@foodexpress.com   → restaurateur (Dar Tounsi)
//   resto3@foodexpress.com   → restaurateur (Burger Corner)
//   resto4@foodexpress.com   → restaurateur (Sushi Zen)
//   resto5@foodexpress.com   → restaurateur (Le Gourmet Français)
//   client@foodexpress.com   → client
//   client2@foodexpress.com  → client
//   client3@foodexpress.com  → client
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User       = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category   = require('../models/Category');
const Dish       = require('../models/Dish');
const Order      = require('../models/Order');

const PASSWORD = 'Password123';

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`\n🌱  Remplissage de la base "${mongoose.connection.name}" …\n`);

    // ── Clear ──────────────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Restaurant.deleteMany({}),
      Category.deleteMany({}),
      Dish.deleteMany({}),
      Order.deleteMany({}),
    ]);

    const hash = await bcrypt.hash(PASSWORD, 12);
    const mkUser = (prenom, nom, email, telephone, role) =>
      ({ prenom, nom, email, telephone, role, password: hash });

    // ── Users ──────────────────────────────────────────────
    const [admin, resto1, resto2, resto3, resto4, resto5, client1, client2, client3] =
      await User.create([
        mkUser('Admin',   'FoodExpress', 'admin@foodexpress.com',   '20000001', 'admin'),
        mkUser('Ali',     'Ben Salah',   'resto1@foodexpress.com',  '20000002', 'restaurateur'),
        mkUser('Sana',    'Trabelsi',    'resto2@foodexpress.com',  '20000003', 'restaurateur'),
        mkUser('Karim',   'Mansour',     'resto3@foodexpress.com',  '20000004', 'restaurateur'),
        mkUser('Yuki',    'Tanaka',      'resto4@foodexpress.com',  '20000005', 'restaurateur'),
        mkUser('Pierre',  'Dubois',      'resto5@foodexpress.com',  '20000006', 'restaurateur'),
        mkUser('Ahmed',   'Ali',         'client@foodexpress.com',  '22123456', 'client'),
        mkUser('Fatma',   'Jebali',      'client2@foodexpress.com', '22234567', 'client'),
        mkUser('Mohamed', 'Khelil',      'client3@foodexpress.com', '22345678', 'client'),
      ]);

    // ── Global cuisine categories (admin-managed) ──────────
    await Category.create([
      { nom: 'Pizza',     description: 'Pizzas italiennes et créatives' },
      { nom: 'Fast-food', description: 'Burgers, wraps et snacks rapides' },
      { nom: 'Tunisien',  description: 'Cuisine tunisienne traditionnelle' },
      { nom: 'Japonais',  description: 'Sushis, ramens et spécialités japonaises' },
      { nom: 'Français',  description: 'Gastronomie et bistrot français' },
      { nom: 'Végétarien', description: 'Plats 100 % végétaux' },
    ]);

    // ── Restaurants ────────────────────────────────────────
    const [pizzaHouse, darTounsi, burgerCorner, sushiZen, leGourmet] =
      await Restaurant.create([
        {
          nom: 'Pizza House',
          description: 'Restaurant spécialisé en pizzas artisanales au feu de bois, pâte maison et ingrédients frais importés d\'Italie.',
          adresse: 'Avenue Habib Bourguiba, Centre-ville, Tunis',
          typeCuisine: 'Pizza',
          fraisLivraison: 5,
          horaires: '10:00 - 23:00',
          statut: 'valide',
          isOpen: true,
          owner: resto1._id,
        },
        {
          nom: 'Dar Tounsi',
          description: 'Cuisine tunisienne traditionnelle préparée avec des recettes ancestrales. Couscous, brik, ojja et bien plus.',
          adresse: 'Rue de La Marsa, La Marsa, Tunis',
          typeCuisine: 'Tunisien',
          fraisLivraison: 4,
          horaires: '11:00 - 22:00',
          statut: 'valide',
          isOpen: true,
          owner: resto2._id,
        },
        {
          nom: 'Burger Corner',
          description: 'Burgers XXL, frites maison et milkshakes dans une ambiance street-food. Ouvert tard le soir !',
          adresse: 'Centre commercial Lac 2, Les Berges du Lac, Tunis',
          typeCuisine: 'Fast-food',
          fraisLivraison: 3,
          horaires: '12:00 - 00:00',
          statut: 'valide',
          isOpen: true,
          owner: resto3._id,
        },
        {
          nom: 'Sushi Zen',
          description: 'Sushis frais, ramens et spécialités japonaises préparés par un chef formé à Tokyo.',
          adresse: 'Avenue Mohamed V, Centre Urbain Nord, Tunis',
          typeCuisine: 'Japonais',
          fraisLivraison: 7,
          horaires: '12:00 - 22:30',
          statut: 'valide',
          isOpen: true,
          owner: resto4._id,
        },
        {
          nom: 'Le Gourmet Français',
          description: 'Bistrot parisien au cœur de Tunis. Croque-monsieurs, quiches, croissants et vins de qualité.',
          adresse: 'Rue de France, Carthage, Tunis',
          typeCuisine: 'Français',
          fraisLivraison: 6,
          horaires: '08:00 - 21:00',
          statut: 'valide',
          isOpen: false,
          owner: resto5._id,
        },
      ]);

    // ── Helper: create dish-categories for a restaurant ────
    const mkCats = async (restaurant, noms) => {
      const created = await Category.create(
        noms.map((nom) => ({ nom, restaurant: restaurant._id }))
      );
      return Object.fromEntries(created.map((c) => [c.nom, c._id]));
    };

    // ── Dish-categories per restaurant ────────────────────
    const ph = await mkCats(pizzaHouse,   ['Entrées', 'Pizzas', 'Pâtes', 'Desserts', 'Boissons']);
    const dt = await mkCats(darTounsi,    ['Entrées', 'Plats principaux', 'Sandwichs', 'Desserts', 'Boissons']);
    const bc = await mkCats(burgerCorner, ['Burgers', 'Accompagnements', 'Hot-Dogs', 'Milkshakes', 'Boissons']);
    const sz = await mkCats(sushiZen,     ['Makis & Nigiris', 'Rolls Spéciaux', 'Ramens', 'Entrées', 'Boissons']);
    const lg = await mkCats(leGourmet,    ['Petit-déjeuner', 'Entrées', 'Plats', 'Desserts', 'Boissons']);

    const plat = (restaurant, categorie, nom, prix, description, disponible = true) =>
      ({ restaurant: restaurant._id, categorie, nom, prix, description, disponible });

    // ── Dishes ─────────────────────────────────────────────
    const dishes = await Dish.create([
      // ── Pizza House ──────────────────────────────────────
      plat(pizzaHouse, ph['Entrées'],  'Bruschetta Tomate',      7,  'Pain grillé, tomates fraîches, basilic, huile d\'olive'),
      plat(pizzaHouse, ph['Entrées'],  'Salade César',           9,  'Laitue romaine, poulet grillé, parmesan, croûtons, sauce César'),
      plat(pizzaHouse, ph['Pizzas'],   'Pizza Margherita',      15,  'Tomate San Marzano, mozzarella fior di latte, basilic frais'),
      plat(pizzaHouse, ph['Pizzas'],   'Pizza 4 Fromages',      18,  'Mozzarella, gorgonzola, emmental, parmesan – sans tomate'),
      plat(pizzaHouse, ph['Pizzas'],   'Pizza Thon & Olives',   16,  'Tomate, mozzarella, thon, olives noires, câpres', false),
      plat(pizzaHouse, ph['Pizzas'],   'Pizza Végétarienne',    15,  'Tomate, mozzarella, poivrons, courgette, aubergine, champignons'),
      plat(pizzaHouse, ph['Pizzas'],   'Pizza Chorizo',         17,  'Tomate, mozzarella, chorizo espagnol, piment doux'),
      plat(pizzaHouse, ph['Pâtes'],    'Penne Arrabiata',       12,  'Penne, sauce tomate épicée, ail, piment, persil'),
      plat(pizzaHouse, ph['Pâtes'],    'Spaghetti Bolognese',   14,  'Spaghetti, sauce bolognaise à la viande de bœuf, parmesan'),
      plat(pizzaHouse, ph['Desserts'], 'Tiramisu Maison',        8,  'Mascarpone, café espresso, cacao amer, boudoirs'),
      plat(pizzaHouse, ph['Desserts'], 'Panna Cotta Fruits',     7,  'Panna cotta vanille, coulis de fruits rouges'),
      plat(pizzaHouse, ph['Boissons'], 'Coca-Cola',              3,  'Canette 33 cl'),
      plat(pizzaHouse, ph['Boissons'], 'Eau minérale',           2,  'Bouteille 50 cl'),
      plat(pizzaHouse, ph['Boissons'], 'Jus d\'orange frais',    5,  'Orange pressée maison'),

      // ── Dar Tounsi ───────────────────────────────────────
      plat(darTounsi, dt['Entrées'],          'Brik à l\'œuf',         4,   'Feuille de malsouka croustillante, œuf, thon, persil, câpres'),
      plat(darTounsi, dt['Entrées'],          'Salade méchouia',       5,   'Tomates et poivrons grillés, ail, harissa, thon, œuf dur'),
      plat(darTounsi, dt['Entrées'],          'Ojja chorba',           6,   'Soupe de légumes épicée aux vermicelles'),
      plat(darTounsi, dt['Plats principaux'], 'Couscous agneau',      22,   'Semoule fine, légumes du soleil, agneau mijoté, bouillon parfumé'),
      plat(darTounsi, dt['Plats principaux'], 'Ojja merguez',         14,   'Tomate, piment vert, œufs, merguez, fromage fondu'),
      plat(darTounsi, dt['Plats principaux'], 'Lablabi',               9,   'Pois chiches, cumin, ail, huile d\'olive, harissa, œuf'),
      plat(darTounsi, dt['Plats principaux'], 'Poulet au four',       16,   'Poulet rôti aux épices tunisiennes, pommes de terre, olives'),
      plat(darTounsi, dt['Sandwichs'],        'Fricassé classique',    3.5, 'Thon, œuf dur, olives, harissa, câpres, pommes de terre'),
      plat(darTounsi, dt['Sandwichs'],        'Fricassé merguez',      4.5, 'Merguez grillée, harissa, frites, salade'),
      plat(darTounsi, dt['Desserts'],         'Baklava miel',          4,   'Pâte feuilletée, pistaches, miel de fleur d\'oranger'),
      plat(darTounsi, dt['Desserts'],         'Makroud datte',         3,   'Semoule, pâte de datte, miel, eau de fleur d\'oranger'),
      plat(darTounsi, dt['Boissons'],         'Citronnade menthe',     4,   'Citron frais, menthe, sucre de canne, eau gazeuse', false),
      plat(darTounsi, dt['Boissons'],         'Thé à la menthe',       2,   'Thé vert, menthe fraîche, pignons'),

      // ── Burger Corner ────────────────────────────────────
      plat(burgerCorner, bc['Burgers'],        'Classic Burger',       10,  'Steak bœuf 180g, cheddar, laitue, tomate, oignon, sauce maison'),
      plat(burgerCorner, bc['Burgers'],        'BBQ Bacon Burger',     13,  'Double steak, bacon croustillant, sauce BBQ fumée, cheddar'),
      plat(burgerCorner, bc['Burgers'],        'Chicken Crispy',       11,  'Poulet pané croustillant, coleslaw, pickle, mayo épicée'),
      plat(burgerCorner, bc['Burgers'],        'Mushroom Swiss',       12,  'Steak, champignons sautés, fromage suisse, oignons caramélisés'),
      plat(burgerCorner, bc['Burgers'],        'Veggie Burger',         9,  'Galette pois chiches-légumes, avocat, tomate, roquette', true),
      plat(burgerCorner, bc['Accompagnements'],'Frites maison',         4,  'Pommes de terre fraîches, sel, sauce au choix'),
      plat(burgerCorner, bc['Accompagnements'],'Onion rings',           5,  'Rondelles d\'oignon en tempura, sauce ranch'),
      plat(burgerCorner, bc['Accompagnements'],'Sweet potato fries',    5,  'Frites de patate douce, dip sriracha'),
      plat(burgerCorner, bc['Hot-Dogs'],       'Hot-Dog New-York',      8,  'Saucisse frankfurt, moutarde, ketchup, oignon frit, relish'),
      plat(burgerCorner, bc['Milkshakes'],     'Milkshake Vanilla',     7,  'Glace vanille, lait entier, chantilly'),
      plat(burgerCorner, bc['Milkshakes'],     'Milkshake Oreo',        8,  'Glace vanille, biscuits Oreo, chantilly'),
      plat(burgerCorner, bc['Boissons'],       'Coca-Cola',             3,  'Canette 33 cl'),
      plat(burgerCorner, bc['Boissons'],       'Ice Tea Pêche',         3,  'Bouteille 50 cl'),

      // ── Sushi Zen ────────────────────────────────────────
      plat(sushiZen, sz['Makis & Nigiris'], 'Maki Saumon (8 pcs)',    9,   'Riz vinaigré, nori, saumon frais'),
      plat(sushiZen, sz['Makis & Nigiris'], 'Maki Thon (8 pcs)',      9,   'Riz vinaigré, nori, thon rouge'),
      plat(sushiZen, sz['Makis & Nigiris'], 'Nigiri Saumon (4 pcs)',  8,   'Riz pressé, tranche de saumon frais'),
      plat(sushiZen, sz['Makis & Nigiris'], 'Nigiri Crevette (4 pcs)',7,   'Riz pressé, crevette cuite'),
      plat(sushiZen, sz['Rolls Spéciaux'],  'Dragon Roll',           16,   'Crevette tempura, avocat, tobiko, sauce anguille'),
      plat(sushiZen, sz['Rolls Spéciaux'],  'Volcano Roll',          15,   'Saumon, fromage frais, spicy mayo gratinée'),
      plat(sushiZen, sz['Rolls Spéciaux'],  'Crispy Chicken Roll',   13,   'Poulet pané, concombre, cream cheese, sauce teriyaki'),
      plat(sushiZen, sz['Ramens'],          'Ramen Miso Poulet',     14,   'Bouillon miso, poulet, œuf mollet, nori, maïs, menma'),
      plat(sushiZen, sz['Ramens'],          'Ramen Tonkotsu',        16,   'Bouillon porc 12h, chashu, œuf mollet, bambou, ciboulette'),
      plat(sushiZen, sz['Entrées'],         'Edamame',                4,   'Fèves de soja vapeur, fleur de sel'),
      plat(sushiZen, sz['Entrées'],         'Gyoza (6 pcs)',           7,   'Raviolis japonais grillés, farce porc-chou, sauce soja-vinaigre'),
      plat(sushiZen, sz['Boissons'],        'Thé vert Matcha',         4,  'Matcha cérémonial japonais, eau 80 °C'),
      plat(sushiZen, sz['Boissons'],        'Limonade Yuzu',           5,  'Jus de yuzu, sucre de canne, eau gazeuse', false),

      // ── Le Gourmet Français ──────────────────────────────
      plat(leGourmet, lg['Petit-déjeuner'], 'Croissant beurre',       3.5, 'Croissant pur beurre, confiture maison'),
      plat(leGourmet, lg['Petit-déjeuner'], 'Pain au chocolat',       3.5, 'Pâte feuilletée, barres de chocolat noir'),
      plat(leGourmet, lg['Petit-déjeuner'], 'Formule brunch',        14,   'Croissant + jus + œufs brouillés + café ou thé'),
      plat(leGourmet, lg['Entrées'],        'Soupe à l\'oignon',      7,   'Oignons caramélisés, bouillon de bœuf, croûtons, gruyère fondu'),
      plat(leGourmet, lg['Entrées'],        'Foie gras mi-cuit',     16,   'Foie gras de canard, chutney de figues, brioche toastée'),
      plat(leGourmet, lg['Plats'],          'Croque-Monsieur',        9,   'Pain de mie, jambon, béchamel, emmental gratiné'),
      plat(leGourmet, lg['Plats'],          'Quiche Lorraine',       10,   'Pâte brisée, lardons, crème fraîche, emmental'),
      plat(leGourmet, lg['Plats'],          'Steak-Frites',          18,   'Entrecôte 200g, frites maison, sauce au poivre ou béarnaise'),
      plat(leGourmet, lg['Plats'],          'Ratatouille Provençale', 12,   'Aubergine, courgette, poivron, tomate, herbes de Provence', false),
      plat(leGourmet, lg['Desserts'],       'Crème Brûlée',           7,   'Crème vanille, caramel craquant, fruits rouges'),
      plat(leGourmet, lg['Desserts'],       'Tarte Tatin',            8,   'Pommes caramélisées, pâte feuilletée, crème fraîche'),
      plat(leGourmet, lg['Boissons'],       'Café Espresso',          2,   'Arabica 100 %, torréfaction française'),
      plat(leGourmet, lg['Boissons'],       'Jus de pomme frais',     4,   'Pommes golden pressées maison'),
    ]);

    // ── Helper: find dish by name ──────────────────────────
    const byName = (nom) => dishes.find((d) => d.nom === nom);

    // ── Sample Orders ──────────────────────────────────────
    // Order 1 – client1, Pizza House, delivered
    await Order.create({
      client: client1._id,
      restaurant: pizzaHouse._id,
      articles: [
        { plat: byName('Pizza Margherita')._id,  nom: 'Pizza Margherita',  quantite: 2, prixUnitaire: 15 },
        { plat: byName('Coca-Cola')._id,         nom: 'Coca-Cola',         quantite: 2, prixUnitaire:  3 },
        { plat: byName('Tiramisu Maison')._id,   nom: 'Tiramisu Maison',   quantite: 1, prixUnitaire:  8 },
      ],
      adresseLivraison: 'Avenue Habib Bourguiba, Tunis',
      remarque: 'Sans oignons SVP',
      sousTotal: 44, fraisLivraison: 5, total: 49,
      modePaiement: 'livraison', statut: 'livree',
    });

    // Order 2 – client2, Dar Tounsi, in preparation
    await Order.create({
      client: client2._id,
      restaurant: darTounsi._id,
      articles: [
        { plat: byName('Couscous agneau')._id,   nom: 'Couscous agneau',   quantite: 1, prixUnitaire: 22 },
        { plat: byName('Brik à l\'œuf')._id,     nom: "Brik à l'œuf",     quantite: 2, prixUnitaire:  4 },
        { plat: byName('Thé à la menthe')._id,   nom: 'Thé à la menthe',   quantite: 2, prixUnitaire:  2 },
      ],
      adresseLivraison: 'Rue de La Marsa, La Marsa, Tunis',
      remarque: '',
      sousTotal: 34, fraisLivraison: 4, total: 38,
      modePaiement: 'carte', statut: 'en_preparation',
    });

    // Order 3 – client3, Burger Corner, waiting
    await Order.create({
      client: client3._id,
      restaurant: burgerCorner._id,
      articles: [
        { plat: byName('BBQ Bacon Burger')._id,  nom: 'BBQ Bacon Burger',  quantite: 2, prixUnitaire: 13 },
        { plat: byName('Frites maison')._id,     nom: 'Frites maison',     quantite: 2, prixUnitaire:  4 },
        { plat: byName('Milkshake Oreo')._id,    nom: 'Milkshake Oreo',    quantite: 1, prixUnitaire:  8 },
      ],
      adresseLivraison: 'Les Berges du Lac 2, Tunis',
      remarque: 'Burger bien cuit',
      sousTotal: 42, fraisLivraison: 3, total: 45,
      modePaiement: 'livraison', statut: 'en_attente',
    });

    // Order 4 – client1, Sushi Zen, accepted
    await Order.create({
      client: client1._id,
      restaurant: sushiZen._id,
      articles: [
        { plat: byName('Dragon Roll')._id,       nom: 'Dragon Roll',       quantite: 1, prixUnitaire: 16 },
        { plat: byName('Ramen Miso Poulet')._id, nom: 'Ramen Miso Poulet', quantite: 1, prixUnitaire: 14 },
        { plat: byName('Edamame')._id,           nom: 'Edamame',           quantite: 2, prixUnitaire:  4 },
      ],
      adresseLivraison: 'Centre Urbain Nord, Tunis',
      remarque: 'Extra wasabi',
      sousTotal: 38, fraisLivraison: 7, total: 45,
      modePaiement: 'carte', statut: 'acceptee',
    });

    // Order 5 – client2, Pizza House, cancelled
    await Order.create({
      client: client2._id,
      restaurant: pizzaHouse._id,
      articles: [
        { plat: byName('Pizza Chorizo')._id,     nom: 'Pizza Chorizo',     quantite: 1, prixUnitaire: 17 },
        { plat: byName('Penne Arrabiata')._id,   nom: 'Penne Arrabiata',   quantite: 1, prixUnitaire: 12 },
      ],
      adresseLivraison: 'La Goulette, Tunis',
      remarque: '',
      sousTotal: 29, fraisLivraison: 5, total: 34,
      modePaiement: 'livraison', statut: 'annulee',
    });

    console.log('\n✅  Base remplie avec succès !\n');
    console.log('👤 Comptes (mot de passe : Password123)');
    console.log('   admin@foodexpress.com    → admin');
    console.log('   resto1@foodexpress.com   → restaurateur (Pizza House)');
    console.log('   resto2@foodexpress.com   → restaurateur (Dar Tounsi)');
    console.log('   resto3@foodexpress.com   → restaurateur (Burger Corner)');
    console.log('   resto4@foodexpress.com   → restaurateur (Sushi Zen)');
    console.log('   resto5@foodexpress.com   → restaurateur (Le Gourmet Français)');
    console.log('   client@foodexpress.com   → client');
    console.log('   client2@foodexpress.com  → client');
    console.log('   client3@foodexpress.com  → client\n');

  } catch (error) {
    console.error('\n❌  Échec du seed :', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();

