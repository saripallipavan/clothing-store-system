const express = require('express');
const router = express.Router();
const { getFeedbacks, submitFeedback, replyToFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);

router.route('/')
  .get(authorize('Admin', 'SuperAdmin'), getFeedbacks)
  .post(authorize('Customer'), submitFeedback);

router.put('/:id/reply', authorize('Admin', 'SuperAdmin'), replyToFeedback);

module.exports = router;
