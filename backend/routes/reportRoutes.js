const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/dashboard', protect, authorize('Admin', 'SuperAdmin'), getDashboardStats);

module.exports = router;
