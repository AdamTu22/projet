// OWNER: Student 3 (menus & dishes)
// Business rules covered: 3 (availability flag), 7 & 12 for dishes (ownership checked server-side).
// Depends on (see INTERFACES.md):
//   - req.user = { id, role }            set by Student 1's `protect` middleware
//   - Restaurant model with `owner`      Student 2
//   - Category model with `restaurant`   Student 2
const mongoose = require('mongoose');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const { publicPath, removeImage } = require('../middleware/upload');

const EDITABLE_FIELDS = ['nom', 'description', 'prix', 'disponible', 'categorie', 'image'];

// ---------- helpers ----------

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isId = (v) => mongoose.Types.ObjectId.isValid(v) && String(new mongoose.Types.ObjectId(v)) === String(v);

function toBool(v) {
  if (v === true || v === 'true' || v === '1' || v === 1) return true;
  if (v === false || v === 'false' || v === '0' || v === 0) return false;
  return undefined;
}

// Throws 404/403 unless the current user may manage dishes of `restaurantId`.
async function assertCanManageRestaurant(user, restaurantId) {
  if (!isId(restaurantId)) throw new HttpError(400, 'Identifiant de restaurant invalide');
  const restaurant = await Restaurant.findById(restaurantId).select('owner');
  if (!restaurant) throw new HttpError(404, 'Restaurant introuvable');
  if (user.role === 'admin') return restaurant;
  if (user.role === 'restaurateur' && String(restaurant.owner) === String(user.id)) return restaurant;
  throw new HttpError(403, 'Vous ne pouvez gérer que les plats de vos propres restaurants');
}

// The category must exist and belong to the same restaurant as the dish.
async function assertCategoryOfRestaurant(categoryId, restaurantId) {
  if (!isId(categoryId)) throw new HttpError(400, 'Identifiant de catégorie invalide');
  const category = await Category.findById(categoryId).select('restaurant');
  if (!category) throw new HttpError(404, 'Catégorie introuvable');
  if (category.restaurant && String(category.restaurant) !== String(restaurantId)) {
    throw new HttpError(400, 'Cette catégorie n\'appartient pas à ce restaurant');
  }
}

// Picks only editable fields from the request body (multipart sends strings).
function pickDishFields(body) {
  const data = {};
  for (const key of EDITABLE_FIELDS) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  if (data.disponible !== undefined) {
    const b = toBool(data.disponible);
    if (b === undefined) throw new HttpError(400, 'Le champ disponible doit être true ou false');
    data.disponible = b;
  }
  if (data.prix !== undefined) {
    const n = Number(data.prix);
    if (data.prix === '' || Number.isNaN(n)) throw new HttpError(400, 'Le prix doit être un nombre');
    data.prix = n;
  }
  return data;
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- handlers ----------

/**
 * GET /api/dishes  (public)
 * Query: restaurant, categorie, disponible=true|false, q (search by name), page (1), limit (50, max 100)
 * Response: { data: Dish[], page, limit, total, pages }
 */
exports.getDishes = asyncHandler(async (req, res) => {
  const { restaurant, categorie, disponible, q } = req.query;
  const filter = {};

  if (restaurant !== undefined) {
    if (!isId(restaurant)) throw new HttpError(400, 'Identifiant de restaurant invalide');
    filter.restaurant = restaurant;
  }
  if (categorie !== undefined) {
    if (!isId(categorie)) throw new HttpError(400, 'Identifiant de catégorie invalide');
    filter.categorie = categorie;
  }
  if (disponible !== undefined) {
    const b = toBool(disponible);
    if (b === undefined) throw new HttpError(400, 'disponible doit être true ou false');
    filter.disponible = b;
  }
  if (q && String(q).trim()) {
    const escaped = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.nom = { $regex: escaped, $options: 'i' };
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);

  const [data, total] = await Promise.all([
    Dish.find(filter)
      .populate('categorie', 'nom')
      .sort({ categorie: 1, nom: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Dish.countDocuments(filter),
  ]);

  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) || 1 });
});

/** GET /api/dishes/:id  (public) */
exports.getDishById = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(400, 'Identifiant de plat invalide');
  const dish = await Dish.findById(req.params.id).populate('categorie', 'nom');
  if (!dish) throw new HttpError(404, 'Plat introuvable');
  res.json(dish);
});

/**
 * POST /api/dishes  (restaurateur owner | admin)
 * JSON or multipart/form-data (file field "image").
 * Body: nom, description?, prix, disponible?, categorie, restaurant, image? (URL, if no file)
 */
exports.createDish = asyncHandler(async (req, res) => {
  try {
    const data = pickDishFields(req.body);
    const restaurantId = req.body.restaurant;
    if (!restaurantId) throw new HttpError(400, 'Le restaurant est obligatoire');
    await assertCanManageRestaurant(req.user, restaurantId);
    if (!data.categorie) throw new HttpError(400, 'La catégorie est obligatoire');
    await assertCategoryOfRestaurant(data.categorie, restaurantId);

    if (req.file) data.image = publicPath(req.file);
    const dish = await Dish.create({ ...data, restaurant: restaurantId });
    await dish.populate('categorie', 'nom');
    res.status(201).json(dish);
  } catch (err) {
    if (req.file) removeImage(publicPath(req.file)); // don't leave orphan files
    throw err;
  }
});

/**
 * PUT /api/dishes/:id  (restaurateur owner | admin)
 * Partial update of nom, description, prix, disponible, categorie, image. `restaurant` cannot change.
 */
exports.updateDish = asyncHandler(async (req, res) => {
  try {
    if (!isId(req.params.id)) throw new HttpError(400, 'Identifiant de plat invalide');
    const dish = await Dish.findById(req.params.id);
    if (!dish) throw new HttpError(404, 'Plat introuvable');
    await assertCanManageRestaurant(req.user, dish.restaurant);

    if (req.body.restaurant && String(req.body.restaurant) !== String(dish.restaurant)) {
      throw new HttpError(400, 'Un plat ne peut pas changer de restaurant');
    }
    const data = pickDishFields(req.body);
    if (data.categorie && String(data.categorie) !== String(dish.categorie)) {
      await assertCategoryOfRestaurant(data.categorie, dish.restaurant);
    }

    const oldImage = dish.image;
    if (req.file) data.image = publicPath(req.file);
    dish.set(data);
    await dish.save();
    if (data.image !== undefined && data.image !== oldImage) removeImage(oldImage);

    await dish.populate('categorie', 'nom');
    res.json(dish);
  } catch (err) {
    if (req.file) removeImage(publicPath(req.file));
    throw err;
  }
});

/** PATCH /api/dishes/:id/disponibilite  body: { disponible: boolean }  (restaurateur owner | admin) */
exports.updateAvailability = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(400, 'Identifiant de plat invalide');
  const disponible = toBool(req.body.disponible);
  if (disponible === undefined) throw new HttpError(400, 'Le champ disponible doit être true ou false');

  const dish = await Dish.findById(req.params.id);
  if (!dish) throw new HttpError(404, 'Plat introuvable');
  await assertCanManageRestaurant(req.user, dish.restaurant);

  dish.disponible = disponible;
  await dish.save();
  await dish.populate('categorie', 'nom');
  res.json(dish);
});

/** DELETE /api/dishes/:id  (restaurateur owner | admin) */
exports.deleteDish = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(400, 'Identifiant de plat invalide');
  const dish = await Dish.findById(req.params.id);
  if (!dish) throw new HttpError(404, 'Plat introuvable');
  await assertCanManageRestaurant(req.user, dish.restaurant);

  await dish.deleteOne();
  removeImage(dish.image);
  res.json({ message: 'Plat supprimé', id: dish._id });
});

// Error handler for this router: turns HttpError / Mongoose errors into { message }.
// eslint-disable-next-line no-unused-vars
exports.dishErrorHandler = (err, req, res, next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ message: first ? first.message : 'Données invalides' });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: `Valeur invalide pour ${err.path}` });
  return next(err);
};
