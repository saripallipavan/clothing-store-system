const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateUser, deleteUser, updateProfile, changePassword } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Self profile actions
router.put('/profile', protect, updateProfile);
router.put('/profile/password', protect, changePassword);

// SuperAdmin operations
router.route('/')
  .get(protect, authorize('SuperAdmin'), getUsers)
  .post(protect, authorize('SuperAdmin'), createUser);

router.route('/:id')
  .put(protect, authorize('SuperAdmin'), updateUser)
  .delete(protect, authorize('SuperAdmin'), deleteUser);

module.exports = router;
