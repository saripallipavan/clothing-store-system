import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, RefreshCw, AlertCircle, CheckCircle2, Edit2, Trash2, Save, X } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const UserRoleAssignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editRoleId, setEditRoleId] = useState('');

  // Assignment form states
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchAssignments = async () => {
    try {
      const res = await axios.get(`${API_URL}/roles/assignments`);
      if (res.data.success) {
        setAssignments(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsersAndRoles = async () => {
    try {
      const usersRes = await axios.get(`${API_URL}/users?limit=100`);
      const rolesRes = await axios.get(`${API_URL}/roles`);
      
      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }
      if (rolesRes.data.success) {
        setRoles(rolesRes.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchAssignments(), fetchUsersAndRoles()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    setMsg('');

    if (!selectedUserId || !selectedRoleId) {
      alert('Please select both a user and a role');
      return;
    }

    setSubmitLoading(true);
    try {
      const res = await axios.post(`${API_URL}/roles/assignments`, {
        userId: selectedUserId,
        roleId: selectedRoleId
      });

      if (res.data.success) {
        setMsg('User role assigned successfully!');
        setSelectedUserId('');
        setSelectedRoleId('');
        await fetchAssignments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleSaveEditAssignment = async (userId, roleId) => {
    try {
      const res = await axios.post(`${API_URL}/roles/assignments`, {
        userId,
        roleId
      });
      if (res.data.success) {
        setEditingId(null);
        setEditRoleId('');
        await fetchAssignments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Edit failed');
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm('Are you sure you want to remove this user role assignment?')) {
      try {
        const res = await axios.delete(`${API_URL}/roles/assignments/${id}`);
        if (res.data.success) {
          await fetchAssignments();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Role Assignment</h1>
        <p className="text-xs text-dark-400 mt-1">Associate registered customer and management profiles with access permissions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Assignment form */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-4">
          <h3 className="font-extrabold text-white text-base flex items-center space-x-2 pb-2 border-b border-dark-800">
            <Shield size={18} className="text-purple-400" />
            <span>Assign Role Mapping</span>
          </h3>

          {msg && (
            <div className="flex items-center space-x-2 bg-purple-950/40 border border-purple-500/30 text-purple-200 p-3 rounded-xl text-xs">
              <CheckCircle2 size={14} className="text-purple-400 shrink-0" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleAssignmentSubmit} className="space-y-4">
            {/* User Dropdown */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Select User
              </label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-xs cursor-pointer"
              >
                <option value="">Choose user...</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Role Dropdown */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Select Role
              </label>
              <select
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                required
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-xs cursor-pointer"
              >
                <option value="">Choose role...</option>
                {roles.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitLoading}
              className="w-full flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md transition-all"
            >
              <RefreshCw size={14} className={submitLoading ? 'animate-spin' : ''} />
              <span>{submitLoading ? 'Mapping...' : 'Assign Role'}</span>
            </button>
          </form>
        </div>

        {/* Assignment listing table */}
        <div className="md:col-span-2 bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-4 shadow-xl">
          <h3 className="font-extrabold text-white text-base pb-2 border-b border-dark-800">
            User Roles Association Directory
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
              <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Account User</th>
                  <th className="px-4 py-3">Assigned Role</th>
                  <th className="px-4 py-3">Assigned Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800 text-dark-200">
                {assignments.map((item) => (
                  <tr key={item._id} className="hover:bg-dark-850/20 transition-colors">
                    {/* User */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{item.user ? item.user.name : 'Unknown User'}</div>
                      <div className="text-dark-400 text-[10px] mt-0.5">{item.user ? item.user.email : 'N/A'}</div>
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3">
                      {editingId === item._id ? (
                        <select
                          value={editRoleId}
                          onChange={(e) => setEditRoleId(e.target.value)}
                          className="bg-dark-950 border border-dark-800 focus:border-purple-500 rounded-lg px-2 py-1 text-white text-xs outline-none cursor-pointer"
                        >
                          {roles.map((r) => (
                            <option key={r._id} value={r._id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-extrabold text-purple-400 bg-purple-500/10 border border-purple-500/20 text-[9px] px-2 py-0.5 rounded-full uppercase">
                          {item.role ? item.role.name : 'None'}
                        </span>
                      )}
                    </td>

                    {/* Assigned Date */}
                    <td className="px-4 py-3 text-dark-350">
                      {new Date(item.assignedAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      {editingId === item._id ? (
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleSaveEditAssignment(item.user ? (item.user._id || item.user.id) : null, editRoleId)}
                            className="p-1.5 bg-green-500/10 hover:bg-green-600 hover:text-white border border-green-500/20 text-green-400 rounded-lg transition-all"
                          >
                            <Save size={14} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(null);
                              setEditRoleId('');
                            }}
                            className="p-1.5 bg-dark-850 hover:bg-dark-800 text-dark-400 rounded-lg transition-all"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditingId(item._id);
                              setEditRoleId(item.role ? item.role._id : '');
                            }}
                            className="p-1.5 bg-purple-500/10 hover:bg-purple-600 hover:text-white border border-purple-500/20 text-purple-300 rounded-lg transition-all"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteAssignment(item._id)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-600 hover:text-white border border-red-500/20 text-red-400 rounded-lg transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserRoleAssignment;
