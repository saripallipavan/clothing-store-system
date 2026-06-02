import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, ArrowLeft, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';

const ForgotPassword = () => {
  const { forgotPassword } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [revealedOTP, setRevealedOTP] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setRevealedOTP('');

    if (!email) {
      setError('Please provide your email address');
      return;
    }

    setLoading(true);
    const res = await forgotPassword(email);
    setLoading(false);

    if (res.success) {
      setSuccessMsg(res.message);
      setRevealedOTP(res.otp); // Capture OTP from server for development ease
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-8 bg-dark-900 border border-dark-800 rounded-3xl glass-panel shadow-2xl relative overflow-hidden">
        {/* Gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Forgot Password
          </h2>
          <p className="mt-2 text-sm text-dark-400">
            Enter your email to receive recovery instructions.
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-950/40 border border-red-500/30 text-red-200 p-3.5 rounded-xl text-sm">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 bg-purple-950/40 border border-purple-500/30 text-purple-200 p-3.5 rounded-xl text-sm">
              <CheckCircle2 size={18} className="shrink-0 text-purple-400" />
              <span>{successMsg}</span>
            </div>

            {revealedOTP && (
              <div className="bg-dark-950 border border-dark-800 rounded-2xl p-4 text-center">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest block mb-1">
                  Simulated OTP Token
                </span>
                <span className="text-2xl font-black text-white tracking-widest">{revealedOTP}</span>
                <p className="text-xs text-dark-400 mt-2">
                  Use this OTP code to reset your account credentials on the next screen.
                </p>
              </div>
            )}

            <button
              onClick={() => navigate(`/reset-password?email=${encodeURIComponent(email)}`)}
              className="w-full flex justify-center items-center space-x-1.5 py-3 px-4 rounded-xl text-white bg-gradient-to-r from-purple-600 to-indigo-600 font-bold text-sm shadow-md"
            >
              <KeyRound size={18} />
              <span>Proceed to Reset Password</span>
            </button>
          </div>
        )}

        {!successMsg && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
                  <Mail size={18} />
                </span>
                <input
                  id="email"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-10 pr-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 focus:outline-none transition-all shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 disabled:opacity-50"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <span>Send Reset Request</span>
                )}
              </button>
            </div>
          </form>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="inline-flex items-center space-x-2 text-sm text-dark-400 hover:text-white transition-colors">
            <ArrowLeft size={16} />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
