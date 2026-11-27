// Étudiant 5 : statistiques des tableaux de bord (agrégations MongoDB sur la collection orders).
// Intégration : adapté aux champs du cahier des charges (articles, quantite, prixUnitaire, statut)
// et le restaurant n'est plus lu dans la query : on prend les restaurants du restaurateur connecté.
const Order = require('../models/Order');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

// Le chiffre d'affaires exclut les commandes annulées
const revenueExpr = { $cond: [{ $eq: ['$statut', 'annulee'] }, 0, '$total'] };

// GET /api/dashboard/restaurant  (restaurateur : ses restaurants ; admin : tous)
exports.getRestaurantStats = async (req, res) => {
  try {
    const match = {};
    if (req.user.role !== 'admin') {
      const mesRestaurants = await Restaurant.find({ owner: req.user.id }).select('_id');
      match.restaurant = { $in: mesRestaurants.map((r) => r._id) };
    }

    const [summary] = await Order.aggregate([
      { $match: match },
      { $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        pendingOrders: { $sum: { $cond: [{ $eq: ['$statut', 'en_attente'] }, 1, 0] } },
        acceptedOrders: { $sum: { $cond: [{ $eq: ['$statut', 'acceptee'] }, 1, 0] } },
        revenue: { $sum: revenueExpr }
      } }
    ]);

    // Plats les plus commandés (commandes annulées exclues)
    const popularDishes = await Order.aggregate([
      { $match: { ...match, statut: { $ne: 'annulee' } } },
      { $unwind: '$articles' },
      { $group: {
        _id: '$articles.nom',
        quantity: { $sum: '$articles.quantite' },
        revenue: { $sum: { $multiply: ['$articles.prixUnitaire', '$articles.quantite'] } }
      } },
      { $sort: { quantity: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, name: '$_id', quantity: 1, revenue: 1 } }
    ]);

    res.json({
      totalOrders: summary?.totalOrders || 0,
      pendingOrders: summary?.pendingOrders || 0,
      acceptedOrders: summary?.acceptedOrders || 0,
      revenue: summary?.revenue || 0,
      popularDishes
    });
  } catch (error) {
    console.error('getRestaurantStats:', error);
    res.status(500).json({ message: 'Erreur lors du calcul des statistiques du restaurant.' });
  }
};

// GET /api/dashboard/admin  (admin)
exports.getAdminStats = async (req, res) => {
  try {
    const [clients, restaurants, orderSummary] = await Promise.all([
      User.countDocuments({ role: 'client' }),
      Restaurant.countDocuments(),
      Order.aggregate([{ $group: { _id: null, totalOrders: { $sum: 1 }, revenue: { $sum: revenueExpr } } }])
    ]);
    res.json({
      clients,
      restaurants,
      totalOrders: orderSummary[0]?.totalOrders || 0,
      globalRevenue: orderSummary[0]?.revenue || 0
    });
  } catch (error) {
    console.error('getAdminStats:', error);
    res.status(500).json({ message: 'Erreur lors du calcul des statistiques générales.' });
  }
};
