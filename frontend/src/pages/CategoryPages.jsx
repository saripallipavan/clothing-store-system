import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const API_URL = 'http://localhost:5000/api';

const CategoryProductsPage = ({ categoryTitle, categoryQuery }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/products`, {
          params: { category: categoryQuery, limit: 12 }
        });
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error(`Failed to load ${categoryTitle}:`, err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryProducts();
  }, [categoryQuery]);

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">{categoryTitle}</h1>
        <p className="text-xs text-dark-400 mt-1">Explore our exclusive items for {categoryTitle.toLowerCase()}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-dark-900 border border-dark-800 rounded-2xl p-5 space-y-4 animate-pulse h-80">
              <div className="bg-dark-950 w-full aspect-square rounded-xl"></div>
              <div className="h-4 bg-dark-800 rounded w-2/3"></div>
              <div className="h-3 bg-dark-800 rounded w-full"></div>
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
          <p className="text-dark-400 text-sm">No products found in this category.</p>
        </div>
      )}
    </div>
  );
};

// Export Gents Wear page wrapper
export const GentsWear = () => {
  return <CategoryProductsPage categoryTitle="Gents Wear" categoryQuery="Gents Wear" />;
};

// Export Ladies Wear page wrapper
export const LadiesWear = () => {
  return <CategoryProductsPage categoryTitle="Ladies Wear" categoryQuery="Ladies Wear" />;
};
