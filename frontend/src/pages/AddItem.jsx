import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Search, ArrowLeft, ArrowRight, Upload, X, Check } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const AddItem = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSizes, setSelectedSizes] = useState(['M']);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const sizesOptions = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`);
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/products`, {
        params: { page, limit: 5, search }
      });
      if (res.data.success) {
        setProducts(res.data.data);
        setTotalPages(res.data.pages);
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

  useEffect(() => {
    fetchProducts();
  }, [page, search]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const toggleSize = (size) => {
    if (selectedSizes.includes(size)) {
      setSelectedSizes(selectedSizes.filter((s) => s !== size));
    } else {
      setSelectedSizes([...selectedSizes, size]);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setQuantity('');
    setSelectedCategory('');
    setSelectedSizes(['M']);
    setImageFile(null);
    setImagePreview(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEditClick = (p) => {
    setEditingId(p._id);
    setName(p.name);
    setDescription(p.description);
    setPrice(p.price);
    setQuantity(p.quantity);
    setSelectedCategory(p.category?._id || '');
    setSelectedSizes(p.sizes || []);
    setImagePreview(p.image.startsWith('http') ? p.image : `http://localhost:5000${p.image}`);
    setImageFile(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !description || !price || !quantity || !selectedCategory) {
      alert('Please fill in all required product fields');
      return;
    }

    if (selectedSizes.length === 0) {
      alert('Please select at least one size');
      return;
    }

    if (!editingId && !imageFile) {
      alert('Please upload a product image file');
      return;
    }

    setSubmitLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('quantity', quantity);
    formData.append('category', selectedCategory);
    formData.append('sizes', JSON.stringify(selectedSizes));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      let res;
      if (editingId) {
        res = await axios.put(`${API_URL}/products/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await axios.post(`${API_URL}/products`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        alert(editingId ? 'Product updated successfully' : 'Product created successfully');
        resetForm();
        fetchProducts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Product save failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Delete this product permanently?')) {
      try {
        const res = await axios.delete(`${API_URL}/products/${id}`);
        if (res.data.success) {
          fetchProducts();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Deletion failed');
      }
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Product Inventory</h1>
          <p className="text-xs text-dark-400 mt-1">Manage catalog listings, sizes, categories, and image upload configurations</p>
        </div>

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-lg transition-all self-start sm:self-center"
          >
            <Plus size={16} />
            <span>Add New Item</span>
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel space-y-6">
          <div className="flex justify-between items-center border-b border-dark-800 pb-3">
            <h3 className="font-extrabold text-white text-lg">
              {editingId ? 'Edit Product Item' : 'Register New Apparel Item'}
            </h3>
            <button onClick={resetForm} className="text-dark-500 hover:text-white p-1 rounded-lg">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Slim Denim Shirt"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Category Division
                </label>
                <select
                  required
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm cursor-pointer"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price & Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="2499"
                    className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                    Quantity Stock
                  </label>
                  <input
                    type="number"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="25"
                    className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm"
                  />
                </div>
              </div>

              {/* Sizes Selection */}
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1.5">
                  Available Sizes
                </span>
                <div className="flex flex-wrap gap-2">
                  {sizesOptions.map((s) => {
                    const active = selectedSizes.includes(s);
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => toggleSize(s)}
                        className={`h-9 w-11 rounded-lg text-xs font-bold border transition-all flex items-center justify-center space-x-1 ${
                          active
                            ? 'bg-purple-600 border-purple-500 text-white'
                            : 'bg-dark-950/60 border-dark-800 text-dark-400 hover:text-white'
                        }`}
                      >
                        {active && <Check size={10} />}
                        <span>{s}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right side: Description and File image preview */}
            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Product Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide product detail, fabric, care instructions..."
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-2.5 text-white outline-none text-sm resize-none"
                />
              </div>

              {/* File upload */}
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1.5">
                  Image Attachment
                </span>
                <div className="flex items-center space-x-4">
                  {imagePreview && (
                    <div className="w-16 h-16 rounded-xl border border-dark-800 overflow-hidden bg-dark-950 shrink-0">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <label className="flex-1 flex flex-col items-center justify-center border border-dashed border-dark-800 rounded-xl p-4 cursor-pointer hover:bg-dark-850/20 transition-colors">
                    <Upload size={18} className="text-purple-400 mb-1" />
                    <span className="text-[10px] text-dark-400 font-semibold">Click to select image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                <span>{submitLoading ? 'Saving...' : editingId ? 'Update Product' : 'Register Product'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product List Workspace */}
      <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-800 pb-3">
          <h3 className="font-extrabold text-white text-base">Current Product Directory</h3>

          {/* Search bar */}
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
              placeholder="Filter products..."
              className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-9 pr-4 py-2 text-white placeholder-dark-600 outline-none text-xs"
            />
          </div>
        </div>

        {/* Product inventory list */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-purple-500 mx-auto"></div>
          </div>
        ) : products.length > 0 ? (
          <div className="space-y-3">
            {products.map((p) => {
              const imageSrc = p.image.startsWith('http') ? p.image : `http://localhost:5000${p.image}`;
              return (
                <div
                  key={p._id}
                  className="flex items-center justify-between border border-dark-800/80 bg-dark-950/20 p-3 rounded-2xl gap-4 hover:bg-dark-850/10 transition-colors"
                >
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="w-10 h-10 rounded-lg bg-dark-950 overflow-hidden shrink-0 border border-dark-800">
                      <img src={imageSrc} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white leading-snug">{p.name}</h4>
                      <p className="text-dark-400 mt-0.5">
                        ₹{p.price} | Stock: <span className="font-bold text-white">{p.quantity}</span> | Sizes: {p.sizes.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleEditClick(p)}
                      className="p-1.5 bg-purple-500/10 hover:bg-purple-600 hover:text-white text-purple-300 border border-purple-500/15 rounded-lg transition-all"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p._id)}
                      className="p-1.5 bg-red-500/10 hover:bg-red-600 hover:text-white text-red-400 border border-red-500/15 rounded-lg transition-all"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}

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
          <div className="text-center py-8 text-dark-500 text-xs">No products in this query search.</div>
        )}
      </div>
    </div>
  );
};

export default AddItem;
