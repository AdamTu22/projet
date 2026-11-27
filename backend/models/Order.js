const mongoose = require('mongoose');

// Statuts du cycle de vie d'une commande (cahier des charges, module 5)
const STATUTS = ['en_attente', 'acceptee', 'en_preparation', 'en_livraison', 'livree', 'annulee'];

// Collection "orders" (cahier des charges, section 5, collection 5)
const orderSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },

    // Le nom et le prix sont copiés au moment de l'achat
    articles: [
      {
        plat: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish', required: true },
        nom: { type: String, required: true },
        quantite: { type: Number, required: true, min: 1 },
        prixUnitaire: { type: Number, required: true, min: 0 }
      }
    ],

    adresseLivraison: { type: String, required: true, trim: true },
    remarque: { type: String, default: '' },

    sousTotal: { type: Number, required: true, min: 0 },
    fraisLivraison: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },

    modePaiement: { type: String, enum: ['livraison', 'en_ligne'], default: 'livraison' },
    statut: { type: String, enum: STATUTS, default: 'en_attente' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.STATUTS = STATUTS;
