const express = require('express');
const router = express.Router();
const { getRoles, createRole, deleteRole, updateRole, getUserRoleAssignments, assignRole, deleteUserRoleAssignment } = require('../controllers/roleController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);
router.use(authorize('SuperAdmin'));

router.route('/')
  .get(getRoles)
  .post(createRole);

router.route('/:id')
  .put(updateRole)
  .delete(deleteRole);

router.route('/assignments')
  .get(getUserRoleAssignments)
  .post(assignRole);

router.route('/assignments/:id')
  .delete(deleteUserRoleAssignment);

module.exports = router;
