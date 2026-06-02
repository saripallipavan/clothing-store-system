const express = require('express');
const router = express.Router();
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Public lookup
router.get('/', getCategories);

// Admin-only management
router.post('/', protect, authorize('Admin', 'SuperAdmin'), createCategory);
router.put('/:id', protect, authorize('Admin', 'SuperAdmin'), updateCategory);
router.delete('/:id', protect, authorize('Admin', 'SuperAdmin'), deleteCategory);

module.exports = router;
