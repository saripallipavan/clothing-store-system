import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Phone, Lock, Save, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';

const Account = () => {
  const { user, updateProfile, changePassword } = useContext(AuthContext);

  // Form profile states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Form password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  // Prefill details
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    if (!name || !phone) {
      setProfileMsg({ type: 'error', text: 'Please fill in all fields' });
      return;
    }

    setProfileLoading(true);
    const res = await updateProfile(name, phone);
    setProfileLoading(false);

    if (res.success) {
      setProfileMsg({ type: 'success', text: 'Profile details updated successfully' });
    } else {
      setProfileMsg({ type: 'error', text: res.message });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Please specify all password fields' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    setPasswordLoading(true);
    const res = await changePassword(currentPassword, newPassword, confirmPassword);
    setPasswordLoading(false);

    if (res.success) {
      setPasswordMsg({ type: 'success', text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPasswordMsg({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Account Profile</h1>
        <p className="text-xs text-dark-400 mt-1">Manage your contact credentials and security configurations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Information Panel */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel shadow-xl space-y-6">
          <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3 flex items-center space-x-2">
            <User size={20} className="text-purple-400" />
            <span>Profile Details</span>
          </h3>

          {profileMsg.text && (
            <div className={`flex items-center space-x-2 p-3.5 rounded-xl text-xs border ${
              profileMsg.type === 'success' 
                ? 'bg-purple-950/40 border-purple-500/30 text-purple-200' 
                : 'bg-red-950/40 border-red-500/30 text-red-200'
            }`}>
              {profileMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {/* Email (Readonly) */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-500 block mb-1">
                Account Email (Primary)
              </label>
              <input
                type="text"
                disabled
                value={user?.email || ''}
                className="bg-dark-950/40 border border-dark-850/60 rounded-xl w-full px-4 py-3 text-dark-400 cursor-not-allowed outline-none font-medium"
              />
            </div>

            {/* Name */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Account Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-10 pr-4 py-3 text-white outline-none transition-colors"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Contact Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-500">
                  <Phone size={18} />
                </span>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full pl-10 pr-4 py-3 text-white outline-none transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={profileLoading}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                <Save size={16} />
                <span>{profileLoading ? 'Saving...' : 'Update Details'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Panel */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel shadow-xl space-y-6">
          <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3 flex items-center space-x-2">
            <Lock size={20} className="text-purple-400" />
            <span>Update Password</span>
          </h3>

          {passwordMsg.text && (
            <div className={`flex items-center space-x-2 p-3.5 rounded-xl text-xs border ${
              passwordMsg.type === 'success' 
                ? 'bg-purple-950/40 border-purple-500/30 text-purple-200' 
                : 'bg-red-950/40 border-red-500/30 text-red-200'
            }`}>
              {passwordMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {/* Current Password */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            {/* New Password */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={passwordLoading}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                <KeyRound size={16} />
                <span>{passwordLoading ? 'Changing...' : 'Change Password'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Account;
