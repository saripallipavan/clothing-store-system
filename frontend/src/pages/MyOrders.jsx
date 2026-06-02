import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, CreditCard, ShoppingBag, Eye, XOctagon } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`);
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order? This will restock the inventory items.')) {
      try {
        const res = await axios.put(`${API_URL}/orders/${orderId}/cancel`);
        if (res.data.success) {
          alert('Order cancelled successfully!');
          fetchOrders();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Cancellation failed');
      }
    }
  };

  const getStatusBadge = (status) => {
    const base = "inline-flex items-center space-x-1 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ";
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">My Orders</h1>
        <p className="text-xs text-dark-400 mt-1">Track shipping updates, review details, or request cancellations</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-xl">
          <ShoppingBag size={48} className="mx-auto text-dark-600 mb-4" />
          <h2 className="text-xl font-bold text-white">No Orders Found</h2>
          <p className="text-sm text-dark-400 mt-2">You haven't placed any clothing store orders yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel shadow-xl space-y-4"
            >
              {/* Header meta */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dark-800/60 pb-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                  <div>
                    <span className="text-dark-500 font-semibold block uppercase">Order Reference</span>
                    <span className="text-white font-mono font-bold">{order._id}</span>
                  </div>
                  <div>
                    <span className="text-dark-500 font-semibold block uppercase">Placed On</span>
                    <span className="text-white font-medium flex items-center space-x-1 mt-0.5">
                      <Calendar size={12} className="text-purple-400" />
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-500 font-semibold block uppercase">Total Amount</span>
                    <span className="text-white font-bold">₹{order.amount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {getStatusBadge(order.status)}

                  {/* Cancel Button */}
                  {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                    <button
                      onClick={() => handleCancelOrder(order._id)}
                      className="inline-flex items-center space-x-1 bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-500/20 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full transition-colors"
                    >
                      <XOctagon size={12} />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Items listing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  {order.items.map((item, idx) => {
                    const product = item.product;
                    return (
                      <div key={idx} className="flex items-center space-x-3 text-xs">
                        <div className="w-12 h-12 rounded-lg bg-dark-950 overflow-hidden shrink-0 border border-dark-850">
                          {product?.image && (
                            <img
                              src={`http://localhost:5000${product.image}`}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-bold block truncate">
                            {product ? product.name : 'Deleted Product'}
                          </span>
                          <span className="text-dark-400">
                            Size: {item.size} | Qty: {item.quantity} x ₹{item.price}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Shipping address details */}
                <div className="bg-dark-950/40 p-4 border border-dark-850/60 rounded-2xl text-xs space-y-1.5">
                  <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest block mb-1">
                    Shipment Address
                  </span>
                  <p className="text-white font-semibold">{order.shippingAddress.name}</p>
                  <p className="text-dark-300">{order.shippingAddress.address}</p>
                  <p className="text-dark-300">
                    {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                  </p>
                  <p className="text-dark-400 font-medium">Contact: {order.shippingAddress.phone}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
