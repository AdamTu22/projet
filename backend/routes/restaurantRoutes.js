const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/restaurantController');

const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Publiques
router.get('/', ctrl.getRestaurants);

// Restaurateur / admin (les routes fixes AVANT '/:id')
router.get('/my', protect, authorizeRoles('restaurateur', 'admin'), ctrl.getMyRestaurants);
router.get('/admin/all', protect, authorizeRoles('admin'), ctrl.getAllRestaurantsAdmin);

// Détail : auth optionnelle (pour que le propriétaire voie son restaurant non validé)
router.get('/:id', optionalAuth, ctrl.getRestaurantById);

router.post('/', protect, authorizeRoles('restaurateur', 'admin'), ctrl.createRestaurant);
router.put('/:id', protect, authorizeRoles('restaurateur', 'admin'), ctrl.updateRestaurant);
router.delete('/:id', protect, authorizeRoles('restaurateur', 'admin'), ctrl.deleteRestaurant);

// Admin : validation / suspension
router.patch('/:id/status', protect, authorizeRoles('admin'), ctrl.updateRestaurantStatus);

module.exports = router;
