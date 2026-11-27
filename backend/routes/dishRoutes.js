// Étudiant 3 (menus et plats). Monté par server.js sur /api/dishes.
const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadDishImage } = require('../middleware/upload');
const ctrl = require('../controllers/dishController');

const router = express.Router();
const canManage = [protect, authorizeRoles('restaurateur', 'admin')];

// Public: browse menus
router.get('/', ctrl.getDishes);
router.get('/:id', ctrl.getDishById);

// Restaurateur (own restaurants only) or admin
router.post('/', ...canManage, uploadDishImage, ctrl.createDish);
router.put('/:id', ...canManage, uploadDishImage, ctrl.updateDish);
router.patch('/:id/disponibilite', ...canManage, ctrl.updateAvailability);
router.delete('/:id', ...canManage, ctrl.deleteDish);

router.use(ctrl.dishErrorHandler);

module.exports = router;
