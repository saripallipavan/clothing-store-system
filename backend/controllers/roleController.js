const Role = require('../models/Role');
const UserRole = require('../models/UserRole');
const User = require('../models/User');

// @desc    Get all roles
// @route   GET /api/roles
// @access  Private/SuperAdmin
exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.find({});
    return res.status(200).json({ success: true, data: roles });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a role
// @route   POST /api/roles
// @access  Private/SuperAdmin
exports.createRole = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Please add a role name' });
    }

    const roleExists = await Role.findOne({ name });
    if (roleExists) {
      return res.status(400).json({ success: false, message: 'Role already exists' });
    }

    const role = await Role.create({ name });
    return res.status(201).json({ success: true, data: role });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a role
// @route   DELETE /api/roles/:id
// @access  Private/SuperAdmin
exports.deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    // Check if the role is a default system role
    if (['SuperAdmin', 'Admin', 'Customer'].includes(role.name)) {
      return res.status(400).json({ success: false, message: 'Cannot delete default system roles' });
    }

    await Role.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Role deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a role
// @route   PUT /api/roles/:id
// @access  Private/SuperAdmin
exports.updateRole = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Please add a role name' });
    }

    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    // Check if the role is a default system role
    if (['SuperAdmin', 'Admin', 'Customer'].includes(role.name)) {
      return res.status(400).json({ success: false, message: 'Cannot modify default system roles' });
    }

    if (role.name !== name) {
      const roleExists = await Role.findOne({ name });
      if (roleExists) {
        return res.status(400).json({ success: false, message: 'Role name already exists' });
      }
    }

    role.name = name;
    await role.save();

    return res.status(200).json({ success: true, data: role });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all user role assignments
// @route   GET /api/roles/assignments
// @access  Private/SuperAdmin
exports.getUserRoleAssignments = async (req, res) => {
  try {
    const assignments = await UserRole.find({})
      .populate('user', 'name email status')
      .populate('role', 'name');

    // Filter assignments that might have orphaned references
    const validAssignments = assignments.filter(item => item.user !== null && item.role !== null);

    return res.status(200).json({ success: true, data: validAssignments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign role to user
// @route   POST /api/roles/assignments
// @access  Private/SuperAdmin
exports.assignRole = async (req, res) => {
  try {
    const { userId, roleId } = req.body;

    if (!userId || !roleId) {
      return res.status(400).json({ success: false, message: 'Please specify userId and roleId' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    // Upsert assignment
    const assignment = await UserRole.findOneAndUpdate(
      { user: userId },
      { role: roleId },
      { upsert: true, new: true }
    ).populate('user', 'name email').populate('role', 'name');

    return res.status(200).json({ success: true, data: assignment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user role assignment
// @route   DELETE /api/roles/assignments/:id
// @access  Private/SuperAdmin
exports.deleteUserRoleAssignment = async (req, res) => {
  try {
    const assignment = await UserRole.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    await UserRole.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'User role assignment deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
