const mongoose = require('mongoose');
const Category = require('../models/Category');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Vérifie qui peut gérer une catégorie :
// - catégorie générale (sans restaurant) : admin uniquement
// - catégorie d'un restaurant : son propriétaire ou l'admin
const canManage = async (user, restaurantId) => {
  if (user.role === 'admin') return true;
  if (!restaurantId) return false;
  const restaurant = await Restaurant.findById(restaurantId).select('owner');
  return !!restaurant && String(restaurant.owner) === String(user.id);
};

// GET /api/categories (public)
//   ?restaurant=ID  -> catégories de plats de ce restaurant
//   sans paramètre  -> catégories de cuisine générales
exports.getCategories = async (req, res) => {
  try {
    const filter = { restaurant: null };
    if (req.query.restaurant) {
      if (!isValidId(req.query.restaurant)) return res.status(400).json({ message: 'ID invalide' });
      filter.restaurant = req.query.restaurant;
    }
    res.json(await Category.find(filter).sort({ nom: 1 }));
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// POST /api/categories (admin, ou restaurateur pour son restaurant)
exports.createCategory = async (req, res) => {
  try {
    const { nom, description, restaurant } = req.body;
    if (restaurant && !isValidId(restaurant)) return res.status(400).json({ message: 'ID invalide' });
    if (!(await canManage(req.user, restaurant))) {
      return res.status(403).json({ message: 'Vous ne pouvez pas gérer les catégories de ce restaurant' });
    }
    const category = await Category.create({ nom, description, restaurant: restaurant || null });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Cette catégorie existe déjà' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// PUT /api/categories/:id
exports.updateCategory = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'ID invalide' });
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
    if (!(await canManage(req.user, category.restaurant))) {
      return res.status(403).json({ message: 'Vous ne pouvez pas modifier cette catégorie' });
    }
    const { nom, description } = req.body;
    if (nom !== undefined) category.nom = nom;
    if (description !== undefined) category.description = description;
    await category.save();
    res.json(category);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Cette catégorie existe déjà' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// DELETE /api/categories/:id
exports.deleteCategory = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'ID invalide' });
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
    if (!(await canManage(req.user, category.restaurant))) {
      return res.status(403).json({ message: 'Vous ne pouvez pas supprimer cette catégorie' });
    }
    // Une catégorie encore utilisée ne peut pas être supprimée
    if (category.restaurant) {
      const nbPlats = await Dish.countDocuments({ categorie: category._id });
      if (nbPlats > 0) {
        return res.status(400).json({ message: `Impossible de supprimer : ${nbPlats} plat(s) utilisent cette catégorie` });
      }
    } else {
      const nbRestos = await Restaurant.countDocuments({ typeCuisine: category.nom });
      if (nbRestos > 0) {
        return res.status(400).json({ message: `Impossible de supprimer : ${nbRestos} restaurant(s) utilisent ce type de cuisine` });
      }
    }
    await category.deleteOne();
    res.json({ message: 'Catégorie supprimée' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};
