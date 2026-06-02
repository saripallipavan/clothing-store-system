const express = require('express');
const router = express.Router();
const { getPayments, createRazorpayOrder, verifyPayment, downloadInvoice } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);

router.get('/', getPayments);
router.post('/razorpay-order', authorize('Customer'), createRazorpayOrder);
router.post('/verify', authorize('Customer'), verifyPayment);
router.get('/:id/invoice', downloadInvoice);

module.exports = router;
