import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, ArrowLeft, CreditCard } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Checkout = () => {
  const { cart, totalAmount, clearCart, fetchCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Shipping Form States
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);

  // Simulated Modal State (Bypasses Razorpay sandbox if using dummy keys)
  const [showSimulatedModal, setShowSimulatedModal] = useState(false);
  const [pendingOrderDetails, setPendingOrderDetails] = useState(null);
  const [pendingRzpOrder, setPendingRzpOrder] = useState(null);

  // Pre-fill Name & Phone from user profile
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  // Load Razorpay SDK
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();

    if (!name || !phone || !address || !city || !state || !pincode) {
      alert('Please fill in all shipping details');
      return;
    }

    if (cart.items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setLoading(true);

    try {
      // Step 1: Create Order in local database
      const orderRes = await axios.post(`${API_URL}/orders`, {
        shippingAddress: { name, phone, address, city, state, pincode }
      });

      if (!orderRes.data.success) {
        alert(orderRes.data.message || 'Order creation failed');
        setLoading(false);
        return;
      }

      const localOrder = orderRes.data.data;

      // Step 2: Create Razorpay Order on server
      const paymentRes = await axios.post(`${API_URL}/payments/razorpay-order`, {
        orderId: localOrder._id
      });

      if (!paymentRes.data.success) {
        alert('Failed to generate payment request. Please retry.');
        setLoading(false);
        return;
      }

      const { isMock, order: rzpOrder } = paymentRes.data;

      // Step 3: Payment invocation
      if (isMock) {
        // If server indicates mock mode (using placeholder keys), show custom sandbox completion popup
        setPendingOrderDetails(localOrder);
        setPendingRzpOrder(rzpOrder);
        setShowSimulatedModal(true);
        setLoading(false);
      } else {
        // Real or Test Razorpay Checkout invocation
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          alert('Razorpay SDK failed to load. Are you connected to the internet?');
          setLoading(false);
          return;
        }

        const options = {
          key: paymentRes.data.keyId || 'rzp_test_dummykeyid1234',
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: 'Clothing Store Management System',
          description: 'Payment for your clothing orders',
          order_id: rzpOrder.id,
          handler: async function (response) {
            try {
              const verifyRes = await axios.post(`${API_URL}/payments/verify`, {
                orderId: localOrder._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              });

              if (verifyRes.data.success) {
                await clearCart();
                await fetchCart();
                navigate('/customer/payment-success', {
                  state: {
                    paymentId: response.razorpay_payment_id,
                    amount: totalAmount
                  }
                });
              } else {
                navigate('/customer/payment-failure');
              }
            } catch (err) {
              console.error(err);
              navigate('/customer/payment-failure');
            }
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: phone
          },
          theme: {
            color: '#7c3aed'
          }
        };

        const paymentWindow = new window.Razorpay(options);
        paymentWindow.open();
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Checkout failed. Please inspect console.');
      setLoading(false);
    }
  };

  // Simulated Payment Success Handler
  const handleSimulatedPaymentSuccess = async () => {
    setShowSimulatedModal(false);
    setLoading(true);
    try {
      const verifyRes = await axios.post(`${API_URL}/payments/verify`, {
        orderId: pendingOrderDetails._id,
        razorpayOrderId: pendingRzpOrder.id,
        status: 'Success' // Signals to bypass validation check
      });

      if (verifyRes.data.success) {
        await clearCart();
        await fetchCart();
        navigate('/customer/payment-success', {
          state: {
            paymentId: verifyRes.data.payment.razorpayPaymentId,
            amount: totalAmount
          }
        });
      } else {
        navigate('/customer/payment-failure');
      }
    } catch (err) {
      console.error(err);
      navigate('/customer/payment-failure');
    } finally {
      setLoading(false);
    }
  };

  // Simulated Payment Failure Handler
  const handleSimulatedPaymentFailure = () => {
    setShowSimulatedModal(false);
    navigate('/customer/payment-failure');
  };

  return (
    <div className="space-y-6 pb-12">
      <button
        onClick={() => navigate('/cart')}
        className="inline-flex items-center space-x-2 text-sm text-dark-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Return to Cart</span>
      </button>

      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Checkout</h1>
        <p className="text-xs text-dark-400 mt-1">Specify billing delivery addresses & process online payments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping Form Panel */}
        <div className="lg:col-span-2">
          <form 
            onSubmit={handleCheckoutSubmit}
            className="bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel space-y-6"
          >
            <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3">
              Shipping & Billing Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="Receiver's name"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">Contact Number</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="10-digit number"
                />
              </div>

              {/* Address */}
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">Street Address</label>
                <textarea
                  required
                  value={address}
                  rows={2}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="Apartment, building, and street name"
                />
              </div>

              {/* City */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="City name"
                />
              </div>

              {/* State */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">State</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="State name"
                />
              </div>

              {/* Pincode */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">Postal Pincode</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="6-digit postal code"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-dark-800/60 flex items-center justify-between">
              <span className="text-xs text-dark-400 flex items-center space-x-1.5">
                <ShieldCheck size={18} className="text-purple-400" />
                <span>SSL Encrypted Checkout</span>
              </span>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3.5 px-8 rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                <CreditCard size={18} />
                <span>{loading ? 'Processing Order...' : 'Pay Online with Razorpay'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Order review side card */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel h-fit space-y-6">
          <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3">Items Review</h3>

          <div className="max-h-60 overflow-y-auto space-y-3 pr-2">
            {cart.items.map((item) => {
              const product = item.product;
              if (!product) return null;
              return (
                <div key={item._id} className="flex justify-between items-center text-xs">
                  <div className="min-w-0">
                    <span className="text-white font-bold block truncate">{product.name}</span>
                    <span className="text-dark-500">
                      Qty: {item.quantity} | Size: {item.size}
                    </span>
                  </div>
                  <span className="text-white font-semibold shrink-0">
                    ₹{(product.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-dark-800 pt-4 flex justify-between items-center font-bold text-base text-white">
            <span>Total Payable</span>
            <span className="text-lg font-black text-purple-400">₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Simulated Payment Gateway Drawer/Modal */}
      {showSimulatedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="max-w-md w-full bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel space-y-6 text-center shadow-2xl relative">
            <span className="mx-auto w-12 h-12 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center font-black">
              ₹
            </span>

            <div>
              <h3 className="text-xl font-extrabold text-white">Simulated Razorpay Sandbox</h3>
              <p className="text-xs text-dark-400 mt-2 leading-relaxed">
                We detected that the backend is configured using Razorpay test credentials. Select an action below to complete verification.
              </p>
            </div>

            <div className="bg-dark-950 p-4 rounded-2xl border border-dark-850/60 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-dark-500 font-medium">Order Reference:</span>
                <span className="text-white font-bold">{pendingOrderDetails?._id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-500 font-medium">Payable Amount:</span>
                <span className="text-white font-bold">₹{pendingOrderDetails?.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-500 font-medium">Recipient Customer:</span>
                <span className="text-white font-bold">{name}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleSimulatedPaymentSuccess}
                className="bg-green-600 hover:bg-green-500 text-white font-bold text-sm py-3 rounded-xl transition-colors shadow-lg shadow-green-600/10"
              >
                Simulate Success
              </button>
              <button
                onClick={handleSimulatedPaymentFailure}
                className="bg-red-600 hover:bg-red-500 text-white font-bold text-sm py-3 rounded-xl transition-colors shadow-lg shadow-red-600/10"
              >
                Simulate Failure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
