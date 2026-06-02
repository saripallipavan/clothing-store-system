const mongoose = require('mongoose');

const UserRoleSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide a user']
  },
  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    required: [true, 'Please provide a role']
  },
  assignedAt: {
    type: Date,
    default: Date.now
  }
});

// Avoid duplicate assignments
UserRoleSchema.index({ user: 1, role: 1 }, { unique: true });

module.exports = mongoose.model('UserRole', UserRoleSchema);
