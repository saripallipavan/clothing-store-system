import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Key, Plus, Edit2, Trash2, Save, X, ShieldAlert, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleName, setRoleName] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${API_URL}/roles`);
      if (res.data.success) {
        setRoles(res.data.data);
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

  const handleAddRole = async (e) => {
    e.preventDefault();
    setError('');

    if (!roleName) return;

    try {
      const res = await axios.post(`${API_URL}/roles`, { name: roleName });
      if (res.data.success) {
        setRoleName('');
        fetchRoles();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add role');
    }
  };

  const handleSaveEdit = async (id) => {
    if (!editName) return;
    const role = roles.find(r => r._id === id);
    if (role && ['SuperAdmin', 'Admin', 'Customer'].includes(role.name)) {
      alert('System locked! Default roles cannot be modified.');
      return;
    }
    try {
      const res = await axios.put(`${API_URL}/roles/${id}`, { name: editName });
      if (res.data.success) {
        setEditingId(null);
        setEditName('');
        fetchRoles();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Edit failed');
    }
  };

  const handleDeleteRole = async (id, name) => {
    if (['SuperAdmin', 'Admin', 'Customer'].includes(name)) {
      alert('System locked! Default roles cannot be deleted.');
      return;
    }
    if (window.confirm(`Delete the role '${name}' permanently?`)) {
      try {
        const res = await axios.delete(`${API_URL}/roles/${id}`);
        if (res.data.success) {
          fetchRoles();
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Role Management</h1>
        <p className="text-xs text-dark-400 mt-1">Configure user access categories and set security level hierarchies</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Add Role Form */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-4">
          <h3 className="font-extrabold text-white text-base flex items-center space-x-2 pb-2 border-b border-dark-800">
            <Key size={18} className="text-purple-400" />
            <span>Create Role</span>
          </h3>

          {error && (
            <div className="flex items-center space-x-2 bg-red-950/40 border border-red-500/30 text-red-200 p-3 rounded-xl text-xs">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAddRole} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Role Name
              </label>
              <input
                type="text"
                required
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="e.g., Staff"
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md transition-all"
            >
              <Plus size={16} />
              <span>Create Role</span>
            </button>
          </form>
        </div>

        {/* Roles Table */}
        <div className="md:col-span-2 bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-4">
          <h3 className="font-extrabold text-white text-base pb-2 border-b border-dark-800">
            Role Definitions
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
              <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Role ID</th>
                  <th className="px-4 py-3">Role Name</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800 text-dark-200">
                {roles.map((r) => {
                  return (
                    <tr key={r._id} className="hover:bg-dark-850/20 transition-colors">
                      {/* ID */}
                      <td className="px-4 py-3 font-mono text-[10px] text-dark-500">{r._id}</td>

                      {/* Name */}
                      <td className="px-4 py-3 font-semibold text-sm">
                        {editingId === r._id ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="bg-dark-950 border border-dark-800 focus:border-purple-500 rounded-lg px-2.5 py-1 text-white text-xs outline-none"
                          />
                        ) : (
                          <span className="text-white">{r.name}</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        {editingId === r._id ? (
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => handleSaveEdit(r._id)}
                              className="p-1.5 bg-green-500/10 hover:bg-green-600 hover:text-white border border-green-500/20 text-green-400 rounded-lg transition-all"
                            >
                              <Save size={14} />
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditName('');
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
                                setEditingId(r._id);
                                setEditName(r.name);
                              }}
                              className="p-1.5 bg-purple-500/10 hover:bg-purple-600 hover:text-white border border-purple-500/20 text-purple-300 rounded-lg transition-all"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteRole(r._id, r.name)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-600 hover:text-white border border-red-500/20 text-red-400 rounded-lg transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center space-x-2 bg-dark-950/40 p-3 rounded-2xl border border-dark-850/60 text-[10px] text-dark-400 mt-2">
            <ShieldAlert size={14} className="text-purple-400 shrink-0" />
            <span>Be careful when modifying or deleting system roles, as this could impact authorization permissions.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleManagement;
