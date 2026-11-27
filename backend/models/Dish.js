// OWNER: Student 3 (menus & dishes)
// Collection "dishes". Field names follow the cahier des charges (section 5, Collection 4).
// Student 4 (orders) reads: nom, prix, disponible, restaurant. Do not rename them.
const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du plat est obligatoire'],
      trim: true,
      maxlength: [100, 'Le nom ne doit pas dépasser 100 caractères'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'La description ne doit pas dépasser 1000 caractères'],
    },
    prix: {
      type: Number,
      required: [true, 'Le prix est obligatoire'],
      min: [0, 'Le prix doit être positif'],
    },
    // Relative URL served by Express, e.g. "/uploads/dishes/1700000000-pizza.jpg",
    // or an absolute http(s) URL. Empty string = no image (front shows a placeholder).
    image: { type: String, default: '' },
    disponible: { type: Boolean, default: true },
    categorie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'La catégorie est obligatoire'],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Le restaurant est obligatoire'],
      index: true,
    },
  },
  { timestamps: true }
);

dishSchema.index({ restaurant: 1, categorie: 1 });
dishSchema.index({ nom: 'text', description: 'text' });

module.exports = mongoose.models.Dish || mongoose.model('Dish', dishSchema);
