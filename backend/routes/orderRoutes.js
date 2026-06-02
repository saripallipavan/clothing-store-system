const express = require('express');
const router = express.Router();
const { getOrders, getOrderById, createOrder, updateOrderStatus, cancelOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);

router.route('/')
  .get(getOrders)
  .post(authorize('Customer'), createOrder);

router.route('/:id')
  .get(getOrderById);

router.put('/:id/status', authorize('Admin', 'SuperAdmin'), updateOrderStatus);
router.put('/:id/cancel', authorize('Customer'), cancelOrder);

module.exports = router;
