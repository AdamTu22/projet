const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoryController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/', ctrl.getCategories);
router.post('/', protect, authorizeRoles('restaurateur', 'admin'), ctrl.createCategory);
router.put('/:id', protect, authorizeRoles('restaurateur', 'admin'), ctrl.updateCategory);
router.delete('/:id', protect, authorizeRoles('restaurateur', 'admin'), ctrl.deleteCategory);

module.exports = router;
