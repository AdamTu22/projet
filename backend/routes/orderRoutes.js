const express = require('express');
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getRestaurantOrders,
    getOrderById,
    updateOrderStatus
} = require('../controllers/orderController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Créer une commande (client connecté)
router.post('/', protect, authorizeRoles('client'), createOrder);

// Consulter les commandes du client connecté
router.get('/my-orders', protect, getMyOrders);

// Consulter les commandes des restaurants du restaurateur
router.get('/restaurant', protect, authorizeRoles('restaurateur', 'admin'), getRestaurantOrders);

// Détail d'une commande
router.get('/:id', protect, getOrderById);

// Modifier le statut d'une commande
router.put('/:id/status', protect, authorizeRoles('restaurateur', 'admin'), updateOrderStatus);

module.exports = router;
