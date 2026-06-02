import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Shield, User } from 'lucide-react';

const AboutUs = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role || 'Guest';

  if (user && (role === 'Admin' || role === 'SuperAdmin')) {
    return <Navigate to={role === 'Admin' ? "/admin" : "/superadmin"} replace />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-dark-800 pb-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">About Us</h1>
        <p className="text-xs text-dark-400 mt-1">Discover our clothing store and team values</p>
      </div>

      {/* Main Content Card */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 md:p-8 glass-panel shadow-md space-y-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px] font-bold px-2.5 py-1 rounded-full mb-3 uppercase tracking-wider">
            <Sparkles size={12} />
            <span>CLOTHINGSTORE</span>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Redefining Personal Style</h2>
          <p className="text-xs text-dark-400 leading-relaxed">
            Welcome to Clothing Store, your number one source for gents and ladies wear. We are dedicated to giving you the very best of fashion, with a focus on premium quality, customer satisfaction, and modern styles. Founded in 2020, our store has come a long way from its beginnings to provide a seamless wardrobe upgrading experience.
          </p>
        </div>

        {/* Role-Specific Info Block (Clean & Minimal) */}
        {user && (
          <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl flex items-start space-x-3">
            <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg">
              {role === 'Customer' ? <User size={16} /> : <Shield size={16} />}
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-white">Your Role Profile: {role}</p>
              {role === 'Customer' && (
                <p className="text-dark-400">Thank you for being a valued customer. You have access to our catalog, shopping cart, checkout system, and purchase history.</p>
              )}
              {role === 'Admin' && (
                <p className="text-dark-400">You are logged in as an Administrator. You have permissions to add categories, items, manage quantities, and view customer orders, payments, and feedback.</p>
              )}
              {role === 'SuperAdmin' && (
                <p className="text-dark-400">You are logged in as a Super Admin. You hold complete administrative control, including user accounts, role definitions, and system-wide configurations.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AboutUs;
