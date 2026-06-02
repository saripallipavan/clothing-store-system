import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Home, User, ShoppingBag, CreditCard, ShoppingCart, 
  Layers, PlusCircle, BarChart2, MessageSquare, Shield, Key, Users, X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useContext(AuthContext);

  const activeStyle = "flex items-center space-x-3 px-4 py-2.5 rounded-lg text-white bg-indigo-600 border border-indigo-500 shadow-md font-semibold transition-all";
  const inactiveStyle = "flex items-center space-x-3 px-4 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 border border-transparent transition-all";

  // Sidebar Sections Config
  const customerMenu = [
    { name: 'Home Store', path: '/', icon: <Home size={18} /> },
    { name: 'My Account', path: '/customer/profile', icon: <User size={18} /> },
    { name: 'My Orders', path: '/customer/orders', icon: <ShoppingBag size={18} /> },
    { name: 'My Payments', path: '/customer/payments', icon: <CreditCard size={18} /> },
    { name: 'My Cart', path: '/cart', icon: <ShoppingCart size={18} /> }
  ];

  const adminMenu = [
    { name: 'Add Category', path: '/admin/categories', icon: <Layers size={18} /> },
    { name: 'Add Item', path: '/admin/items', icon: <PlusCircle size={18} /> },
    { name: 'Add Quantity', path: '/admin/quantity', icon: <PlusCircle size={18} /> },
    { name: 'View Orders', path: '/admin/orders', icon: <ShoppingBag size={18} /> },
    { name: 'View Payments', path: '/admin/payments', icon: <CreditCard size={18} /> },
    { name: 'Reports', path: '/admin/reports', icon: <BarChart2 size={18} /> },
    { name: 'Feedback', path: '/admin/feedbacks', icon: <MessageSquare size={18} /> }
  ];

  const superAdminMenu = [
    { name: 'User Management', path: '/superadmin/users', icon: <Users size={18} /> },
    { name: 'Role Management', path: '/superadmin/roles', icon: <Key size={18} /> },
    { name: 'User Role Assignment', path: '/superadmin/user-roles', icon: <Shield size={18} /> }
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-45 bg-black/60 lg:hidden backdrop-blur-sm"
        ></div>
      )}

      {/* Sidebar navigation */}
      <aside className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#1e293b] border-r border-slate-800 flex flex-col transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:static`}>
        {/* Logo block */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <NavLink to="/" className="text-xl font-black text-white tracking-widest bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
            CLOTHING SYS
          </NavLink>
          <button 
            onClick={onClose}
            className="lg:hidden p-1 text-slate-400 hover:text-white rounded-md"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Customer Section - Visible if Customer or Guest */}
          {(!user || user.role === 'Customer') && (
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400/80 px-4 block mb-2">Customer Menu</span>
              <ul className="space-y-1">
                {customerMenu.map((item) => (
                  <li key={item.name}>
                    <NavLink 
                      to={item.path} 
                      onClick={onClose}
                      className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Admin Section - Visible only if Admin */}
          {user?.role === 'Admin' && (
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400/80 px-4 block mb-2">Admin Menu</span>
              <ul className="space-y-1">
                {adminMenu.map((item) => (
                  <li key={item.name}>
                    <NavLink 
                      to={item.path} 
                      onClick={onClose}
                      className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Super Admin Section - Visible only if SuperAdmin */}
          {user?.role === 'SuperAdmin' && (
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400/80 px-4 block mb-2">Super Admin Menu</span>
              <ul className="space-y-1">
                {superAdminMenu.map((item) => (
                  <li key={item.name}>
                    <NavLink 
                      to={item.path} 
                      onClick={onClose}
                      className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* User Info footer */}
        {user && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/30 flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-sm uppercase">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-purple-400 font-bold truncate">{user.role}</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
