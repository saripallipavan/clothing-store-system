const User = require('../models/User');
const UserRole = require('../models/UserRole');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');

// @desc    Get all users (SuperAdmin only, with pagination, search, role populate)
// @route   GET /api/users
// @access  Private/SuperAdmin
exports.getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    // Search query
    const searchQuery = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      : {};

    const total = await User.countDocuments(searchQuery);
    const users = await User.find(searchQuery)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Populate roles for each user
    const usersWithRoles = await Promise.all(
      users.map(async (user) => {
        const userRole = await UserRole.findOne({ user: user._id }).populate('role');
        return {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          status: user.status,
          role: userRole && userRole.role ? userRole.role.name : 'None',
          createdAt: user.createdAt
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: usersWithRoles.length,
      page,
      pages: Math.ceil(total / limit),
      total,
      data: usersWithRoles
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create user and assign role (SuperAdmin only)
// @route   POST /api/users
// @access  Private/SuperAdmin
exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, password, roleName, status } = req.body;

    if (!name || !email || !phone || !password || !roleName) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Check if role exists
    const role = await Role.findOne({ name: roleName });
    if (!role) {
      return res.status(404).json({ success: false, message: 'Specified role not found' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password,
      status: status || 'Active'
    });

    // Assign Role
    await UserRole.create({
      user: user._id,
      role: role._id
    });

    return res.status(201).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        role: role.name
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user details & role (SuperAdmin only)
// @route   PUT /api/users/:id
// @access  Private/SuperAdmin
exports.updateUser = async (req, res) => {
  try {
    const { name, email, phone, roleName, status } = req.body;
    let user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Update basic details
    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    user.status = status || user.status;
    await user.save();

    // Update role if provided
    if (roleName) {
      const role = await Role.findOne({ name: roleName });
      if (!role) {
        return res.status(404).json({ success: false, message: 'Role not found' });
      }

      // Update or create UserRole
      await UserRole.findOneAndUpdate(
        { user: user._id },
        { role: role._id },
        { upsert: true, new: true }
      );
    }

    const updatedUserRole = await UserRole.findOne({ user: user._id }).populate('role');
    const assignedRole = updatedUserRole && updatedUserRole.role ? updatedUserRole.role.name : 'None';

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        role: assignedRole
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user (SuperAdmin only)
// @route   DELETE /api/users/:id
// @access  Private/SuperAdmin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Remove user roles
    await UserRole.deleteMany({ user: user._id });

    // Remove user
    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile (Self/Customer/Admin)
// @route   PUT /api/users/profile
// @access  Private (Self)
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.name = name || user.name;
    user.phone = phone || user.phone;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        role: req.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Change password (Self/Customer/Admin)
// @route   PUT /api/users/profile/password
// @access  Private (Self)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'Please specify all password fields' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'New passwords do not match' });
    }

    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid current password' });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
