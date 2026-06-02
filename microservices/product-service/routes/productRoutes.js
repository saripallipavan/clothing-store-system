const express = require('express');
const router = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, updateQuantity, deleteProduct } = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

// Public lookup
router.get('/', getProducts);
router.get('/:id', getProduct);

// Admin-only management
router.post('/', protect, authorize('Admin', 'SuperAdmin'), upload.single('image'), createProduct);
router.put('/:id', protect, authorize('Admin', 'SuperAdmin'), upload.single('image'), updateProduct);
router.put('/:id/quantity', protect, authorize('Admin', 'SuperAdmin'), updateQuantity);
router.delete('/:id', protect, authorize('Admin', 'SuperAdmin'), deleteProduct);

module.exports = router;
