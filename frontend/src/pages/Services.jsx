import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Truck, RefreshCw, Layers, Shield, Key, Bell, HelpCircle } from 'lucide-react';

const Services = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role || 'Guest';

  if (user && (role === 'Admin' || role === 'SuperAdmin')) {
    return <Navigate to={role === 'Admin' ? "/admin" : "/superadmin"} replace />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-dark-800 pb-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Our Services</h1>
        <p className="text-xs text-dark-400 mt-1">Role-wise system privileges and storefront features</p>
      </div>

      {/* Services Cards Container */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 md:p-8 glass-panel shadow-md space-y-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px] font-bold px-2.5 py-1 rounded-full mb-3 uppercase tracking-wider">
            <span>{role} SERVICES</span>
          </div>
          <h2 className="text-lg font-bold text-white mb-2">
            {role === 'Customer' || role === 'Guest' ? 'Shopping & Fit Assistance Services' : 'Operations Management Services'}
          </h2>
          <p className="text-xs text-dark-400">
            {role === 'Customer' || role === 'Guest'
              ? 'We provide premium consumer services to ensure your styling matches standard trends and fits perfectly.'
              : `Here are the platform tools available for your privilege group (${role}) to manage store services.`}
          </p>
        </div>

        {/* ROLE-WISE SERVICE DISPLAY */}
        {(role === 'Guest' || role === 'Customer') && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-purple-500/10 text-purple-400 w-fit rounded-lg"><Truck size={16} /></div>
              <h3 className="text-xs font-bold text-white">Express Delivery</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Fast next-day delivery in selected regions with complete order tracking from check-out to doorstep.</p>
            </div>

            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-purple-500/10 text-purple-400 w-fit rounded-lg"><RefreshCw size={16} /></div>
              <h3 className="text-xs font-bold text-white">30-Day Returns</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Hassle-free, quick product exchanges and refunds if size adjustments or fits do not match expectations.</p>
            </div>

            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-purple-500/10 text-purple-400 w-fit rounded-lg"><Sparkles size={16} /></div>
              <h3 className="text-xs font-bold text-white">Custom Alterations</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Partnerships with local tailors for sleeve, shoulder, or hemline adjustments to achieve your custom fit.</p>
            </div>
          </div>
        )}

        {role === 'Admin' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 w-fit rounded-lg"><Layers size={16} /></div>
              <h3 className="text-xs font-bold text-white">Catalog Management</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Add categories, publish collections, edit apparel details, and maintain listing information accuracy.</p>
            </div>

            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 w-fit rounded-lg"><Bell size={16} /></div>
              <h3 className="text-xs font-bold text-white">Stock Warnings</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Recieve automatic notifications when stock sizes drop below threshold values for immediate supplier orders.</p>
            </div>

            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 w-fit rounded-lg"><Truck size={16} /></div>
              <h3 className="text-xs font-bold text-white">Dispatch Approvals</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Verify order lists, print carrier labels, and coordinate cargo dispatch handovers to logistics teams.</p>
            </div>
          </div>
        )}

        {role === 'SuperAdmin' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-pink-500/10 text-pink-400 w-fit rounded-lg"><Key size={16} /></div>
              <h3 className="text-xs font-bold text-white">Identity Governance</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Assign roles, adjust credential scopes, configure administrative panels, and secure portal portals.</p>
            </div>

            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-pink-500/10 text-pink-400 w-fit rounded-lg"><Shield size={16} /></div>
              <h3 className="text-xs font-bold text-white">Security Auditing</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Audit system access histories, backup records, and track configuration changes across data collections.</p>
            </div>

            <div className="bg-dark-950/60 border border-dark-800 p-4 rounded-xl space-y-2">
              <div className="p-2 bg-pink-500/10 text-pink-400 w-fit rounded-lg"><HelpCircle size={16} /></div>
              <h3 className="text-xs font-bold text-white">System Config</h3>
              <p className="text-[11px] text-dark-400 leading-relaxed">Maintain database connections, toggle maintenance windows, and manage system environment variables.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;
