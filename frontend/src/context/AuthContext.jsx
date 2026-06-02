import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configure Axios Defaults
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }

    // Intercept 401 Unauthorized responses (e.g. when database is reset) to clear local storage
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          delete axios.defaults.headers.common['Authorization'];
          setUser(null);
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    setLoading(false);

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      if (res.data.success) {
        const { token, user: userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(userData);
        return { success: true, role: userData.role };
      }
      return { success: false, message: 'Invalid server response' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check your credentials.'
      };
    }
  };

  // Register handler
  const register = async (name, email, phone, password, confirmPassword) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, {
        name,
        email,
        phone,
        password,
        confirmPassword
      });
      if (res.data.success) {
        const { token, user: userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(userData);
        return { success: true, role: userData.role };
      }
      return { success: false, message: 'Registration failed' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const res = await axios.post(`${API_URL}/auth/forgot-password`, { email });
      if (res.data.success) {
        return { success: true, message: res.data.message, otp: res.data.otp };
      }
      return { success: false, message: 'Request failed' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Could not verify email'
      };
    }
  };

  // Reset password
  const resetPassword = async (email, password, confirmPassword) => {
    try {
      const res = await axios.post(`${API_URL}/auth/reset-password`, {
        email,
        password,
        confirmPassword
      });
      if (res.data.success) {
        return { success: true, message: res.data.message };
      }
      return { success: false, message: 'Reset failed' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Reset failed'
      };
    }
  };

  // Update Profile
  const updateProfile = async (name, phone) => {
    try {
      const res = await axios.put(`${API_URL}/users/profile`, { name, phone });
      if (res.data.success) {
        const updatedUser = res.data.user;
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true };
      }
      return { success: false, message: 'Update failed' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed'
      };
    }
  };

  // Change Password
  const changePassword = async (currentPassword, newPassword, confirmPassword) => {
    try {
      const res = await axios.put(`${API_URL}/users/profile/password`, {
        currentPassword,
        newPassword,
        confirmPassword
      });
      if (res.data.success) {
        return { success: true, message: res.data.message };
      }
      return { success: false, message: 'Password change failed' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Password change failed'
      };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
