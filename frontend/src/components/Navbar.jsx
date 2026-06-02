import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, Bell, LogOut, Info, Briefcase, Phone, ChevronDown } from 'lucide-react';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [notificationDropdown, setNotificationDropdown] = useState(false);

  // Mock Notifications
  const notifications = [
    { id: 1, text: 'Welcome to Clothing Store Management System!', date: 'Today' },
    { id: 2, text: 'Your order #ORD-0812 has been Confirmed.', date: 'Yesterday' }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 w-full bg-dark-900/80 backdrop-blur-md border-b border-dark-800 px-6 py-4 flex items-center justify-between">
      {/* Left side navigation links */}
      <div className="flex items-center space-x-6 text-sm font-medium text-dark-300">
        {/* Toggle Button for Mobile */}
        <button 
          onClick={onToggleSidebar}
          className="lg:hidden mr-2 p-2 hover:bg-dark-800 rounded-md"
        >
          <svg className="w-6 h-6 text-dark-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <Link to="/" className="text-xl font-extrabold text-white tracking-wider flex items-center space-x-2 mr-6">
          <span className="bg-gradient-to-r from-purple-500 to-indigo-500 text-transparent bg-clip-text">CLOTHINGSTORE</span>
        </Link>

        {(!user || user.role === 'Customer') && (
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/about-us" className="hover:text-white flex items-center space-x-1.5 transition-colors">
              <Info size={16} />
              <span>About Us</span>
            </Link>
            <Link to="/services" className="hover:text-white flex items-center space-x-1.5 transition-colors">
              <Briefcase size={16} />
              <span>Services</span>
            </Link>
            <Link to="/contact-us" className="hover:text-white flex items-center space-x-1.5 transition-colors">
              <Phone size={16} />
              <span>Contact Us</span>
            </Link>
          </div>
        )}
      </div>

      {/* Right side navigation profiles/notifications */}
      <div className="flex items-center space-x-4">
        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationDropdown(!notificationDropdown);
              setProfileDropdown(false);
            }}
            className="p-2 hover:bg-dark-800 rounded-full text-dark-300 hover:text-white transition-colors relative"
          >
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-purple-500 rounded-full border border-dark-900 animate-pulse"></span>
          </button>

          {notificationDropdown && (
            <div className="absolute right-0 mt-3 w-80 bg-dark-900 border border-dark-800 rounded-xl shadow-2xl p-4 z-50 glass-panel">
              <h4 className="font-semibold text-white mb-2 text-sm border-b border-dark-800 pb-2">Notifications</h4>
              <div className="space-y-3">
                {notifications.map((item) => (
                  <div key={item.id} className="text-xs text-dark-300 hover:bg-dark-800/50 p-2 rounded-lg transition-colors">
                    <p className="font-medium text-dark-100">{item.text}</p>
                    <span className="text-dark-500 text-[10px]">{item.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Info & Dropdown */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => {
                setProfileDropdown(!profileDropdown);
                setNotificationDropdown(false);
              }}
              className="flex items-center space-x-2 text-sm text-dark-300 hover:text-white focus:outline-none bg-dark-850 p-1.5 px-3 rounded-full hover:bg-dark-800 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold uppercase">
                {user.name.charAt(0)}
              </div>
              <span className="max-w-[100px] truncate hidden sm:inline">{user.name}</span>
              <ChevronDown size={14} className="text-dark-400" />
            </button>

            {profileDropdown && (
              <div className="absolute right-0 mt-3 w-52 bg-dark-900 border border-dark-800 rounded-xl shadow-2xl overflow-hidden z-50 glass-panel">
                <div className="px-4 py-3 border-b border-dark-800 bg-dark-950/40">
                  <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                  <p className="text-xs text-purple-400 font-medium">{user.role}</p>
                </div>

                <div className="py-1">
                  {user.role === 'Customer' && (
                    <Link
                      to="/customer/profile"
                      onClick={() => setProfileDropdown(false)}
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-dark-300 hover:bg-dark-800 hover:text-white transition-colors"
                    >
                      <User size={16} />
                      <span>Account Profile</span>
                    </Link>
                  )}
                  {user.role === 'Admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileDropdown(false)}
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-dark-300 hover:bg-dark-800 hover:text-white transition-colors"
                    >
                      <User size={16} />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                  {user.role === 'SuperAdmin' && (
                    <Link
                      to="/superadmin"
                      onClick={() => setProfileDropdown(false)}
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-dark-300 hover:bg-dark-800 hover:text-white transition-colors"
                    >
                      <User size={16} />
                      <span>SuperAdmin Panel</span>
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-2 px-4 py-2 text-sm text-red-400 hover:bg-dark-800 hover:text-red-300 transition-colors border-t border-dark-800"
                  >
                    <LogOut size={16} />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center space-x-3 text-sm">
            <Link
              to="/login"
              className="text-dark-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium px-4 py-2 rounded-full transition-all duration-300 shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
