import React, { useState, useContext, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Lock, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';

const ResetPassword = () => {
  const { resetPassword } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !otp || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (otp !== '123456') {
      setError('Invalid OTP code. Please verify the code.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const res = await resetPassword(email, password, confirmPassword);
    setLoading(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-8 bg-dark-900 border border-dark-800 rounded-3xl glass-panel shadow-2xl relative overflow-hidden">
        {/* Gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Reset Password
          </h2>
          <p className="mt-2 text-sm text-dark-400">
            Set your new credentials using the OTP received.
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-950/40 border border-red-500/30 text-red-200 p-3.5 rounded-xl text-sm">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center space-x-2 bg-purple-950/40 border border-purple-500/30 text-purple-200 p-4 rounded-xl text-sm">
              <CheckCircle2 size={18} className="text-purple-400" />
              <span>Password reset successful! Redirecting to login page...</span>
            </div>
          </div>
        ) : (
          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Email (readonly or editable depending on param) */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none focus:border-purple-500"
                  placeholder="name@example.com"
                />
              </div>

              {/* OTP Input */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">
                  6-Digit OTP Code
                </label>
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none focus:border-purple-500 tracking-widest text-center font-bold text-lg"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>

              {/* New Password */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
                    <Lock size={18} />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-10 pr-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-xs font-semibold text-dark-300 block mb-1.5 uppercase">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
                    <Lock size={18} />
                  </span>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-10 pr-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center space-x-1.5 py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 focus:outline-none transition-all shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 disabled:opacity-50"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <span className="flex items-center space-x-1.5">
                    <KeyRound size={18} />
                    <span>Reset Password</span>
                  </span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
