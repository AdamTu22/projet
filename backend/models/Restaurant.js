const mongoose = require('mongoose');

// Collection "restaurants" (cahier des charges, section 5, collection 2)
const restaurantSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du restaurant est obligatoire'],
      trim: true,
      maxlength: 100
    },
    description: { type: String, trim: true, maxlength: 1000 },
    adresse: { type: String, required: [true, "L'adresse est obligatoire"], trim: true },
    typeCuisine: {
      type: String,
      required: [true, 'Le type de cuisine est obligatoire'],
      trim: true // ex: Italienne, Tunisienne, Fast-food
    },
    image: { type: String, trim: true },
    fraisLivraison: { type: Number, default: 0, min: 0 },
    horaires: { type: String, default: '10:00 - 23:00' },
    // "ouvert" : modifiable par le restaurateur (filtre « ouverts »)
    isOpen: { type: Boolean, default: true },
    // Validation par l'admin : en_attente -> valide ; ou suspendu
    statut: {
      type: String,
      enum: ['en_attente', 'valide', 'suspendu'],
      default: 'en_attente'
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

restaurantSchema.index({ nom: 1 });
restaurantSchema.index({ typeCuisine: 1, statut: 1 });

module.exports = mongoose.model('Restaurant', restaurantSchema);
