import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Search, Plus, Edit2, Trash2, X, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [roleName, setRoleName] = useState('Customer');
  const [status, setStatus] = useState('Active');
  const [error, setError] = useState('');

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${API_URL}/roles`);
      if (res.data.success) {
        setRoles(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/users`, {
        params: { page, limit: 8, search }
      });
      if (res.data.success) {
        setUsers(res.data.data);
        setTotalPages(res.data.pages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setRoleName('Customer');
    setStatus('Active');
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const handleEditClick = (u) => {
    setEditingId(u.id);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone);
    setRoleName(u.role);
    setStatus(u.status);
    setPassword(''); // Leave blank for edit
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !phone || (!editingId && !password) || !roleName) {
      setError('Please fill in all fields');
      return;
    }

    try {
      let res;
      if (editingId) {
        res = await axios.put(`${API_URL}/users/${editingId}`, {
          name,
          email,
          phone,
          roleName,
          status
        });
      } else {
        res = await axios.post(`${API_URL}/users`, {
          name,
          email,
          phone,
          password,
          roleName,
          status
        });
      }

      if (res.data.success) {
        alert(editingId ? 'User updated successfully' : 'User created successfully');
        resetForm();
        fetchUsers();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Delete this user account permanently?')) {
      try {
        const res = await axios.delete(`${API_URL}/users/${id}`);
        if (res.data.success) {
          fetchUsers();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">User Management</h1>
          <p className="text-xs text-dark-400 mt-1">Configure credentials, security levels, and profile statuses</p>
        </div>

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-lg transition-all self-start sm:self-center"
          >
            <Plus size={16} />
            <span>Register User</span>
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel space-y-6">
          <div className="flex justify-between items-center border-b border-dark-800 pb-3">
            <h3 className="font-extrabold text-white text-lg">
              {editingId ? 'Edit User Credentials' : 'Register New User Profile'}
            </h3>
            <button onClick={resetForm} className="text-dark-500 hover:text-white p-1 rounded-lg">
              <X size={20} />
            </button>
          </div>

          {error && (
            <div className="flex items-center space-x-2 bg-red-950/40 border border-red-500/30 text-red-200 p-3.5 rounded-xl text-xs">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Richard Roe"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                />
              </div>

              {/* Email */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Email Address
                </label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                />
              </div>
            </div>

            <div className="space-y-4 flex flex-col justify-between">
              {/* Password */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Password {editingId && <span className="text-[9px] text-dark-500 font-semibold">(Leave blank to keep same)</span>}
                </label>
                <input
                  type="password"
                  required={!editingId}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                    System Role
                  </label>
                  <select
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm cursor-pointer"
                  >
                    {roles.map((r) => (
                      <option key={r._id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                    Account Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-all"
              >
                <span>{editingId ? 'Save Edits' : 'Register Account'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Directory Table */}
      <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-800 pb-3">
          <h3 className="font-extrabold text-white text-base">Users Registry</h3>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or email..."
              className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-9 pr-4 py-2 text-white placeholder-dark-600 outline-none text-xs"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-purple-500 mx-auto"></div>
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
              <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Database ID</th>
                  <th className="px-4 py-3">Account User</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role Status</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800 text-dark-200">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-dark-850/20 transition-colors">
                    {/* ID */}
                    <td className="px-4 py-3 font-mono text-[10px] text-dark-500">{u.id}</td>

                    {/* User profile */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-dark-450 text-[10px] mt-0.5">{u.email}</div>
                    </td>

                    {/* Phone */}
                    <td className="px-4 py-3 text-dark-300">{u.phone}</td>

                    {/* Role */}
                    <td className="px-4 py-3">
                      <span className="font-extrabold text-purple-400 bg-purple-500/10 border border-purple-500/20 text-[9px] px-2 py-0.5 rounded-full uppercase">
                        {u.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      {u.status === 'Active' ? (
                        <span className="text-green-400 font-bold bg-green-500/10 border border-green-500/20 text-[9px] px-2 py-0.5 rounded-full uppercase">
                          Active
                        </span>
                      ) : (
                        <span className="text-red-400 font-bold bg-red-500/10 border border-red-500/20 text-[9px] px-2 py-0.5 rounded-full uppercase">
                          Inactive
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleEditClick(u)}
                          className="p-1.5 bg-purple-500/10 hover:bg-purple-600 hover:text-white text-purple-300 border border-purple-500/15 rounded-lg transition-all"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-600 hover:text-white text-red-400 border border-red-500/15 rounded-lg transition-all"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-4 pt-4">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="p-2 bg-dark-950 border border-dark-800 rounded-lg text-white hover:bg-dark-800 disabled:opacity-30"
                >
                  <ArrowLeft size={14} />
                </button>
                <span className="text-xs text-dark-300">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className="p-2 bg-dark-950 border border-dark-800 rounded-lg text-white hover:bg-dark-800 disabled:opacity-30"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-dark-500 text-xs">No user matches found.</div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
