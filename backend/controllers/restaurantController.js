const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Champs qu'un restaurateur a le droit de modifier
const EDITABLE_FIELDS = [
  'nom', 'description', 'typeCuisine', 'adresse', 'image', 'horaires', 'fraisLivraison', 'isOpen'
];

const pick = (obj, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

// Construit filtre + tri + pagination à partir de la query string
const buildListQuery = (query, baseFilter = {}) => {
  const filter = { ...baseFilter };

  if (query.search) filter.nom = { $regex: escapeRegex(query.search), $options: 'i' };
  if (query.cuisine) filter.typeCuisine = { $regex: `^${escapeRegex(query.cuisine)}$`, $options: 'i' };
  if (query.open === 'true') filter.isOpen = true;

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 50);
  const sort = query.sort === 'desc' ? { nom: -1 } : { nom: 1 }; // tri alphabétique

  return { filter, page, limit, sort };
};

// withOwner : ajoute nom/prénom/email du propriétaire (liste admin uniquement)
const paginate = async (filter, { page, limit, sort }, withOwner = false) => {
  const find = Restaurant.find(filter);
  if (withOwner) find.populate('owner', 'nom prenom email');
  const [data, total] = await Promise.all([
    find
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .collation({ locale: 'fr', strength: 2 }),
    Restaurant.countDocuments(filter)
  ]);
  return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
};

// GET /api/restaurants  (public : uniquement les restaurants validés)
exports.getRestaurants = async (req, res) => {
  try {
    const q = buildListQuery(req.query, { statut: 'valide' });
    res.json(await paginate(q.filter, q));
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// GET /api/restaurants/my  (restaurateur : ses propres restaurants ; admin : tous)
exports.getMyRestaurants = async (req, res) => {
  try {
    const base = req.user.role === 'admin' ? {} : { owner: req.user.id };
    const q = buildListQuery(req.query, base);
    res.json(await paginate(q.filter, q));
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// Renvoie le compte restaurateur correspondant à l'id, sinon null
const findRestaurateur = async (id) => {
  if (!isValidId(id)) return null;
  return User.findOne({ _id: id, role: 'restaurateur' });
};

// GET /api/restaurants/admin/all  (admin : tous, filtre ?statut=en_attente)
exports.getAllRestaurantsAdmin = async (req, res) => {
  try {
    const base = {};
    if (['en_attente', 'valide', 'suspendu'].includes(req.query.statut)) base.statut = req.query.statut;
    const q = buildListQuery(req.query, base);
    res.json(await paginate(q.filter, q, true));
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// GET /api/restaurants/:id
exports.getRestaurantById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'ID invalide' });

    const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'nom prenom email');
    if (!restaurant) return res.status(404).json({ message: 'Restaurant introuvable' });

    // Un restaurant non validé n'est visible que par son propriétaire ou l'admin
    if (restaurant.statut !== 'valide') {
      const user = req.user;
      const allowed = user && (user.role === 'admin' || String(restaurant.owner._id || restaurant.owner) === String(user.id));
      if (!allowed) return res.status(404).json({ message: 'Restaurant introuvable' });
    }
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// POST /api/restaurants  (restaurateur ou admin)
exports.createRestaurant = async (req, res) => {
  try {
    const data = pick(req.body, EDITABLE_FIELDS);
    data.owner = req.user.id;

    // L'admin peut créer le restaurant pour un restaurateur (champ owner)
    if (req.user.role === 'admin' && req.body.owner) {
      const owner = await findRestaurateur(req.body.owner);
      if (!owner) return res.status(400).json({ message: 'Le propriétaire doit être un compte restaurateur' });
      data.owner = owner._id;
    }
    // Le restaurateur doit attendre la validation ; l'admin crée un restaurant déjà validé
    data.statut = req.user.role === 'admin' ? 'valide' : 'en_attente';

    const restaurant = await Restaurant.create(data);
    res.status(201).json(restaurant);
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// PUT /api/restaurants/:id  (propriétaire ou admin)
exports.updateRestaurant = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'ID invalide' });

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant introuvable' });

    if (req.user.role !== 'admin' && String(restaurant.owner) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Vous ne pouvez modifier que vos propres restaurants' });
    }

    Object.assign(restaurant, pick(req.body, EDITABLE_FIELDS)); // statut jamais modifiable ici

    // Seul l'admin peut changer le propriétaire
    if (req.user.role === 'admin' && req.body.owner && String(req.body.owner) !== String(restaurant.owner)) {
      const owner = await findRestaurateur(req.body.owner);
      if (!owner) return res.status(400).json({ message: 'Le propriétaire doit être un compte restaurateur' });
      restaurant.owner = owner._id;
    }
    await restaurant.save();
    res.json(restaurant);
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// DELETE /api/restaurants/:id  (propriétaire ou admin)
exports.deleteRestaurant = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'ID invalide' });

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant introuvable' });

    if (req.user.role !== 'admin' && String(restaurant.owner) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres restaurants' });
    }

    await restaurant.deleteOne();
    res.json({ message: 'Restaurant supprimé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// PATCH /api/restaurants/:id/status  (admin : valider / suspendre)
exports.updateRestaurantStatus = async (req, res) => {
  try {
    const { statut } = req.body;
    if (!['valide', 'suspendu'].includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide (valide ou suspendu)' });
    }
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'ID invalide' });

    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, { statut }, { new: true });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant introuvable' });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};
