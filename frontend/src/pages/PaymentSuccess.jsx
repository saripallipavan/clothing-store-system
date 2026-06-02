import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowRight, ShoppingBag } from 'lucide-react';

const PaymentSuccess = () => {
  const location = useLocation();
  const paymentId = location.state?.paymentId || `pay_mock_${Date.now()}`;
  const amount = location.state?.amount || 0;

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-2xl text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 text-green-400">
          <CheckCircle2 size={40} className="animate-bounce" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Payment Successful!</h1>
          <p className="text-xs text-dark-400">Thank you for your purchase. Your order has been confirmed.</p>
        </div>

        <div className="bg-dark-950 p-4 rounded-2xl border border-dark-850/60 text-xs space-y-2 text-left">
          <div className="flex justify-between">
            <span className="text-dark-500 font-medium">Payment ID:</span>
            <span className="text-white font-bold select-all">{paymentId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dark-500 font-medium">Paid Amount:</span>
            <span className="text-white font-bold">₹{amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dark-500 font-medium">Delivery Status:</span>
            <span className="text-purple-400 font-extrabold uppercase">Confirmed</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Link
            to="/customer/orders"
            className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-lg transition-all"
          >
            <ShoppingBag size={16} />
            <span>Track Orders</span>
          </Link>
          <Link
            to="/"
            className="flex-1 flex items-center justify-center space-x-2 bg-dark-850 hover:bg-dark-800 text-white font-semibold text-sm py-3 px-4 rounded-xl border border-dark-800 transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
