const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserRole = require('../models/UserRole');
const Role = require('../models/Role');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    // Verify token using JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_clothing_store_12345!@#$%');

    // Get user and ensure they exist
    const user = await User.findById(decoded.id).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'No user found with this id' });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({ success: false, message: 'User account is inactive. Please contact support' });
    }

    // Get user's role
    const userRole = await UserRole.findOne({ user: user._id }).populate('role');
    const roleName = userRole && userRole.role ? userRole.role.name : 'Customer';

    req.user = user;
    req.role = roleName;

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }
};

module.exports = { protect };
