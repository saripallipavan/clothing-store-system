import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, RotateCcw, ArrowRight } from 'lucide-react';

const PaymentFailure = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-2xl text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 text-red-400">
          <AlertCircle size={40} className="animate-pulse" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Payment Failed!</h1>
          <p className="text-xs text-dark-400">We could not process your transaction. No funds were debited.</p>
        </div>

        <div className="bg-dark-950 p-4 rounded-2xl border border-dark-850/60 text-xs text-left leading-relaxed text-dark-400">
          Please verify your connection and credit card details, or ensure that the Razorpay SDK parameters have been configured correctly. If you were testing in simulated sandbox mode, please try clicking the "Simulate Success" option.
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Link
            to="/cart"
            className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-lg transition-all"
          >
            <RotateCcw size={16} />
            <span>Return to Cart</span>
          </Link>
          <Link
            to="/"
            className="flex-1 flex items-center justify-center space-x-2 bg-dark-850 hover:bg-dark-800 text-white font-semibold text-sm py-3 px-4 rounded-xl border border-dark-800 transition-colors"
          >
            <span>Browse Catalog</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;
