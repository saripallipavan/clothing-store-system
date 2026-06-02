import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Fetch Categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await axios.get(`${API_URL}/categories`);
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err.message);
      }
    };
    fetchCats();
  }, []);

  // Fetch Products with filters
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 8,
        search,
        category: selectedCategory,
        size: selectedSize,
        sort
      };
      const res = await axios.get(`${API_URL}/products`, { params });
      if (res.data.success) {
        setProducts(res.data.data);
        setTotalPages(res.data.pages);
      }
    } catch (err) {
      console.error('Error fetching products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, selectedCategory, selectedSize, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedSize('');
    setSort('');
    setPage(1);
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Premium Dark Theme Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 rounded-3xl p-8 md:p-12 glass-panel shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-2xl relative">
          <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold px-3 py-1.5 rounded-full mb-6 uppercase tracking-wider">
            <Sparkles size={14} className="animate-pulse" />
            <span>Summer Collection 2026</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-none">
            REDEFINE YOUR <br />
            <span className="bg-gradient-to-r from-purple-400 via-indigo-400 to-pink-400 text-transparent bg-clip-text">
              PERSONAL STYLE
            </span>
          </h1>

          <p className="mt-4 text-dark-400 text-sm md:text-base leading-relaxed">
            Discover a curated collection of gents and ladies apparel crafted for modern trends. Explore premium fabrics, elegant designs, and seamless wardrobe upgrades.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#store-products"
              className="bg-white text-dark-950 font-extrabold text-sm px-6 py-3.5 rounded-xl hover:bg-dark-100 transition-colors shadow-lg"
            >
              Browse Inventory
            </a>
            <button
              onClick={() => setSelectedCategory('Gents Wear')}
              className="bg-dark-850 hover:bg-dark-800 text-white font-bold text-sm px-6 py-3.5 rounded-xl border border-dark-800 transition-colors"
            >
              Shop Gents Wear
            </button>
          </div>
        </div>
      </div>

      {/* Main Catalog Workspace */}
      <div id="store-products" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dark-800 pb-5">
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Our Catalog</h2>
            <p className="text-xs text-dark-400 mt-1">Explore all premium items and filter by category or sizing</p>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2 w-full md:max-w-md">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
                <Search size={18} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="bg-dark-900 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-10 pr-4 py-2.5 text-white placeholder-dark-600 outline-none transition-colors text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-dark-900 border border-dark-800 text-white font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-dark-800 hover:border-dark-700 transition-colors"
            >
              Find
            </button>
          </form>
        </div>

        {/* Filters and Sorting bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-dark-900/40 p-4 border border-dark-800/80 rounded-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-dark-500 text-xs flex items-center space-x-1 font-semibold uppercase">
              <SlidersHorizontal size={14} />
              <span>Filters:</span>
            </span>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="bg-dark-900 border border-dark-800 text-white text-xs rounded-xl px-3.5 py-2 outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Size Filter */}
            <select
              value={selectedSize}
              onChange={(e) => {
                setSelectedSize(e.target.value);
                setPage(1);
              }}
              className="bg-dark-900 border border-dark-800 text-white text-xs rounded-xl px-3.5 py-2 outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="">All Sizes</option>
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                <option key={s} value={s}>
                  Size {s}
                </option>
              ))}
            </select>

            {/* Sort Selector */}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="bg-dark-900 border border-dark-800 text-white text-xs rounded-xl px-3.5 py-2 outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="">Sort By</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="nameAsc">Alphabetical (A-Z)</option>
            </select>
          </div>

          {(selectedCategory || selectedSize || sort || search) && (
            <button
              onClick={clearFilters}
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-dark-900 border border-dark-800 rounded-2xl p-5 space-y-4 animate-pulse h-80">
                <div className="bg-dark-950 w-full aspect-square rounded-xl"></div>
                <div className="h-4 bg-dark-800 rounded w-2/3"></div>
                <div className="h-3 bg-dark-800 rounded w-full"></div>
                <div className="h-8 bg-dark-800 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-dark-900/30 border border-dark-800 rounded-2xl">
            <p className="text-dark-400 text-sm">No items found matching your catalog options.</p>
            <button
              onClick={clearFilters}
              className="mt-4 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
            >
              Reset Search & Filters
            </button>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-4 pt-8">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="p-2.5 bg-dark-900 border border-dark-800 rounded-xl text-white hover:bg-dark-800 disabled:opacity-30 transition-colors"
            >
              <ArrowLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-dark-300">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2.5 bg-dark-900 border border-dark-800 rounded-xl text-white hover:bg-dark-800 disabled:opacity-30 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
