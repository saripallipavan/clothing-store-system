const Feedback = require('../models/Feedback');

// @desc    Get all feedback submissions
// @route   GET /api/feedback
// @access  Private/Admin
exports.getFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({})
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: feedbacks });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit customer feedback
// @route   POST /api/feedback
// @access  Private/Customer
exports.submitFeedback = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Please provide a feedback message' });
    }

    const feedback = await Feedback.create({
      user: req.user.id,
      message
    });

    return res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reply to customer feedback (Admin only)
// @route   PUT /api/feedback/:id/reply
// @access  Private/Admin
exports.replyToFeedback = async (req, res) => {
  try {
    const { reply } = req.body;
    let feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback record not found' });
    }

    if (!reply) {
      return res.status(400).json({ success: false, message: 'Please provide a reply message' });
    }

    feedback.reply = reply;
    await feedback.save();

    const updatedFeedback = await Feedback.findById(feedback._id).populate('user', 'name email');

    return res.status(200).json({ success: true, data: updatedFeedback });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
