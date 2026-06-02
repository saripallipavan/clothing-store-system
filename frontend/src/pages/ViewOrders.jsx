import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, ShoppingBag, Eye, RefreshCw, ChevronDown } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const ViewOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`);
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await axios.put(`${API_URL}/orders/${orderId}/status`, {
        status: newStatus
      });
      if (res.data.success) {
        alert('Order status updated successfully');
        fetchOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const base = "inline-flex items-center text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ";
    switch (status) {
      case 'Pending':
        return <span className={`${base} text-yellow-400 bg-yellow-500/10 border-yellow-500/20`}>Pending</span>;
      case 'Confirmed':
        return <span className={`${base} text-purple-400 bg-purple-500/10 border-purple-500/20`}>Confirmed</span>;
      case 'Delivered':
        return <span className={`${base} text-green-400 bg-green-500/10 border-green-500/20`}>Delivered</span>;
      case 'Cancelled':
        return <span className={`${base} text-red-400 bg-red-500/10 border-red-500/20`}>Cancelled</span>;
      default:
        return <span className={`${base} text-dark-400 bg-dark-500/10 border-dark-500/20`}>{status}</span>;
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Order Deliveries</h1>
        <p className="text-xs text-dark-400 mt-1">Review customer sales, shipping destinations, and update logistics statuses</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-xl">
          <ShoppingBag size={48} className="mx-auto text-dark-600 mb-4" />
          <h2 className="text-xl font-bold text-white">No Orders Placed</h2>
          <p className="text-sm text-dark-400 mt-2">There are no client purchase logs present in the database.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-dark-900 border border-dark-800 rounded-3xl glass-panel shadow-2xl">
          <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
            <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Order Ref ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Items / Details</th>
                <th className="px-6 py-4">Payable Amount</th>
                <th className="px-6 py-4">Order Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800 text-dark-200">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-dark-850/40 transition-colors">
                  {/* Order ID */}
                  <td className="px-6 py-4 font-mono font-bold select-all text-white">
                    {order._id}
                  </td>

                  {/* Customer Info */}
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{order.user ? order.user.name : 'Unknown User'}</div>
                    <div className="text-dark-400 text-[10px] mt-0.5">{order.user ? order.user.email : 'N/A'}</div>
                  </td>

                  {/* Products */}
                  <td className="px-6 py-4 max-w-[200px]">
                    <div className="space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="truncate">
                          <span className="font-bold text-white">{item.product ? item.product.name : 'Deleted Item'}</span>{' '}
                          <span className="text-dark-400">
                            (Size: {item.size} x{item.quantity})
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-6 py-4 font-extrabold text-white text-sm">
                    ₹{order.amount.toLocaleString()}
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">
                    <span className="flex items-center space-x-1 text-dark-300">
                      <Calendar size={12} className="text-purple-400" />
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span className="flex items-center space-x-2">
                      {updatingId === order._id ? (
                        <RefreshCw size={12} className="animate-spin text-purple-400" />
                      ) : (
                        getStatusBadge(order.status)
                      )}
                    </span>
                  </td>

                  {/* Change Status Dropdown */}
                  <td className="px-6 py-4 text-right">
                    <div className="relative inline-block text-left">
                      <select
                        disabled={updatingId === order._id}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="bg-dark-950 border border-dark-800 text-white text-[10px] font-bold uppercase rounded-lg px-2.5 py-1.5 focus:border-purple-500 outline-none cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewOrders;
