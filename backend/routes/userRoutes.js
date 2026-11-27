const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateProfileUpdate, validatePasswordChange } = require('../middleware/validationMiddleware');

// ---------- Profil (tout utilisateur connecté) ----------
// À garder AVANT "/:id", sinon "me" est lu comme un id.
router.put('/me', protect, validateProfileUpdate, userController.updateMe);
router.put('/me/password', protect, validatePasswordChange, userController.changePassword);

// ---------- Admin uniquement ----------
router.get('/', protect, authorizeRoles('admin'), userController.getAllUsers);
router.get('/:id', protect, authorizeRoles('admin'), userController.getUserById);
router.put('/:id', protect, authorizeRoles('admin'), userController.updateUser);
router.patch('/:id/status', protect, authorizeRoles('admin'), userController.updateUserStatus);
router.patch('/:id/role', protect, authorizeRoles('admin'), userController.updateUserRole);
router.delete('/:id', protect, authorizeRoles('admin'), userController.deleteUser);

module.exports = router;
