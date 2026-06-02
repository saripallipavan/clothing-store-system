import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Layers, Plus, Edit2, Trash2, Save, X, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const AddCategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState('');
  const [error, setError] = useState('');
  
  // Edit mode states
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`);
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');

    if (!categoryName) return;

    try {
      const res = await axios.post(`${API_URL}/categories`, { name: categoryName });
      if (res.data.success) {
        setCategoryName('');
        fetchCategories();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleSaveEdit = async (id) => {
    if (!editName) return;
    try {
      const res = await axios.put(`${API_URL}/categories/${id}`, { name: editName });
      if (res.data.success) {
        setEditingId(null);
        setEditName('');
        fetchCategories();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Edit failed');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        const res = await axios.delete(`${API_URL}/categories/${id}`);
        if (res.data.success) {
          fetchCategories();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed. Ensure no products use this category.');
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Category Administration</h1>
        <p className="text-xs text-dark-400 mt-1">Configure Gents and Ladies clothing divisions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Create Form */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-4">
          <h3 className="font-extrabold text-white text-base flex items-center space-x-2 pb-2 border-b border-dark-800">
            <Layers size={18} className="text-purple-400" />
            <span>Create Category</span>
          </h3>

          {error && (
            <div className="flex items-center space-x-2 bg-red-950/40 border border-red-500/30 text-red-200 p-3 rounded-xl text-xs">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAddCategory} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Category Name
              </label>
              <input
                type="text"
                required
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Summer Outfits"
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md transition-all"
            >
              <Plus size={16} />
              <span>Add Category</span>
            </button>
          </form>
        </div>

        {/* Categories Table List */}
        <div className="md:col-span-2 bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-4">
          <h3 className="font-extrabold text-white text-base pb-2 border-b border-dark-800">
            Category Definitions
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
              <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Category Reference ID</th>
                  <th className="px-4 py-3">Category Name</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800 text-dark-200">
                {categories.map((c) => (
                  <tr key={c._id} className="hover:bg-dark-850/20 transition-colors">
                    {/* ID */}
                    <td className="px-4 py-3 font-mono text-[10px] text-dark-500">{c._id}</td>

                    {/* Category Name */}
                    <td className="px-4 py-3 font-semibold text-sm">
                      {editingId === c._id ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="bg-dark-950 border border-dark-800 focus:border-purple-500 rounded-lg px-2.5 py-1 text-white text-xs outline-none"
                        />
                      ) : (
                        <span className="text-white">{c.name}</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      {editingId === c._id ? (
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleSaveEdit(c._id)}
                            className="p-1.5 bg-green-500/10 hover:bg-green-600 hover:text-white border border-green-500/20 text-green-400 rounded-lg"
                          >
                            <Save size={14} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(null);
                              setEditName('');
                            }}
                            className="p-1.5 bg-dark-850 hover:bg-dark-800 text-dark-400 rounded-lg"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditingId(c._id);
                              setEditName(c.name);
                            }}
                            className="p-1.5 bg-purple-500/10 hover:bg-purple-600 hover:text-white border border-purple-500/20 text-purple-300 rounded-lg"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(c._id)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-600 hover:text-white border border-red-500/20 text-red-400 rounded-lg"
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

export default AddCategory;
