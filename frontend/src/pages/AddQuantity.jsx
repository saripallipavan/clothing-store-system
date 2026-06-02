import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusCircle, Info, RefreshCw, CheckCircle2, Package, Layers } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const AddQuantity = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qtyToAdd, setQtyToAdd] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Fetch all products and orders to compute total quantity vs available quantity
  const fetchData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        axios.get(`${API_URL}/products?limit=100`),
        axios.get(`${API_URL}/orders`)
      ]);
      
      if (productsRes.data.success) {
        setProducts(productsRes.data.data);
      }
      if (ordersRes.data.success) {
        setOrders(ordersRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate sold quantity for a specific product
  const getSoldQuantity = (productId) => {
    return orders
      .filter((o) => o.status !== 'Cancelled')
      .flatMap((o) => o.items)
      .filter((item) => item.product && (item.product._id === productId || item.product === productId))
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  const handleUpdateQuantitySubmit = async (e) => {
    e.preventDefault();
    setMsg('');

    if (!selectedProductId || !qtyToAdd || isNaN(qtyToAdd) || Number(qtyToAdd) <= 0) {
      alert('Please select a product and enter a valid quantity greater than 0');
      return;
    }

    setSubmitLoading(true);
    try {
      const res = await axios.put(`${API_URL}/products/${selectedProductId}/quantity`, {
        quantity: Number(qtyToAdd),
        addStock: true
      });

      if (res.data.success) {
        setMsg(`Stock updated successfully! Added ${qtyToAdd} items.`);
        setQtyToAdd('');
        setSelectedProductId('');
        await fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitLoading(false);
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
      {/* Header */}
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Quantity Management</h1>
        <p className="text-xs text-dark-400 mt-1">Increment inventory stock levels for existing garments and items</p>
      </div>

      {/* Main Restock Form Card */}
      <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel shadow-xl space-y-6">
        <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3 flex items-center space-x-2">
          <PlusCircle size={20} className="text-purple-400" />
          <span>Add Product Quantity</span>
        </h3>

        {msg && (
          <div className="flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 text-purple-200 p-3.5 rounded-xl text-xs">
            <CheckCircle2 size={16} className="text-purple-400" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleUpdateQuantitySubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Select Item */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Select Item
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                required
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white outline-none text-sm cursor-pointer"
              >
                <option value="">Choose item to restock...</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.category ? p.category.name : 'Unknown'})
                  </option>
                ))}
              </select>
            </div>

            {/* Add Quantity Input */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Add Quantity
              </label>
              <input
                type="number"
                required
                min={1}
                value={qtyToAdd}
                onChange={(e) => setQtyToAdd(e.target.value)}
                placeholder="Enter stock count to add"
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white outline-none text-sm"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitLoading || !selectedProductId || !qtyToAdd}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={16} className={submitLoading ? "animate-spin" : ""} />
              <span>{submitLoading ? 'Adding...' : 'Add Stock'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Inventory Registry Table */}
      <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel shadow-2xl space-y-4">
        <div>
          <h3 className="font-extrabold text-white text-base">Quantity Overview</h3>
          <p className="text-[11px] text-dark-400 mt-0.5">List of all items with total stock ever received vs currently available stock</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
            <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">Total Quantity</th>
                <th className="px-6 py-4">Available Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800 text-dark-200">
              {products.map((product) => {
                const sold = getSoldQuantity(product._id);
                const available = product.quantity;
                const total = available + sold;

                return (
                  <tr key={product._id} className="hover:bg-dark-850/40 transition-colors">
                    {/* Item Name */}
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-dark-950 text-dark-400 rounded-lg">
                          <Package size={16} />
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm">{product.name}</div>
                          <div className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider mt-0.5">
                            {product.category ? product.category.name : 'Unknown Category'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Total Quantity */}
                    <td className="px-6 py-4 font-semibold text-dark-300 text-sm">
                      {total}
                    </td>

                    {/* Available Quantity */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        available === 0 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                          : available < 5 
                            ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                            : 'bg-green-500/10 text-green-400 border border-green-500/20'
                      }`}>
                        {available} units
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AddQuantity;
