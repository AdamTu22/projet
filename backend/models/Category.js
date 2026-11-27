const mongoose = require('mongoose');

// Collection "categories" (cahier des charges, section 5, collection 3)
// - restaurant renseigné : catégorie de plats d'un restaurant (Entrées, Pizzas...), gérée par le restaurateur
// - restaurant vide      : catégorie de cuisine générale (Pizza, Tunisien...), gérée par l'admin
const categorySchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom de la catégorie est obligatoire'],
      trim: true,
      maxlength: 50
    },
    description: { type: String, trim: true, maxlength: 300 },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      default: null
    }
  },
  { timestamps: true }
);

// Un même nom ne peut pas exister deux fois pour le même restaurant
categorySchema.index({ nom: 1, restaurant: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);
