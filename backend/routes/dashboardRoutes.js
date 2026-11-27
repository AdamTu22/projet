// Étudiant 5 : routes de statistiques
const router = require('express').Router();
const { getRestaurantStats, getAdminStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/restaurant', protect, authorizeRoles('restaurateur', 'admin'), getRestaurantStats);
router.get('/admin', protect, authorizeRoles('admin'), getAdminStats);

module.exports = router;
