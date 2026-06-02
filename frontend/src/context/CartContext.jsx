import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const { user } = useContext(AuthContext);

  // Load cart on login or app reload
  const fetchCart = async () => {
    if (!user || user.role !== 'Customer') {
      setCart({ items: [] });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/cart`);
      if (res.data.success) {
        setCart(res.data.data || { items: [] });
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  // Add to cart
  const addToCart = async (productId, size, quantity) => {
    if (!user) {
      return { success: false, message: 'Please login to add items to cart' };
    }
    try {
      const res = await axios.post(`${API_URL}/cart`, { productId, size, quantity });
      if (res.data.success) {
        setCart(res.data.data);
        return { success: true };
      }
      return { success: false, message: 'Failed to add item to cart' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add item'
      };
    }
  };

  // Update item quantity
  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await axios.put(`${API_URL}/cart/${itemId}`, { quantity });
      if (res.data.success) {
        setCart(res.data.data);
        return { success: true };
      }
      return { success: false, message: 'Failed to update quantity' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update quantity'
      };
    }
  };

  // Remove from cart
  const removeFromCart = async (itemId) => {
    try {
      const res = await axios.delete(`${API_URL}/cart/${itemId}`);
      if (res.data.success) {
        setCart(res.data.data);
        return { success: true };
      }
      return { success: false, message: 'Failed to remove item' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to remove item'
      };
    }
  };

  // Clear cart
  const clearCart = async () => {
    try {
      const res = await axios.delete(`${API_URL}/cart`);
      if (res.data.success) {
        setCart({ items: [] });
        return { success: true };
      }
      return { success: false, message: 'Failed to clear cart' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to clear cart'
      };
    }
  };

  // Calculate totals
  const totalAmount = cart.items.reduce((sum, item) => {
    const price = item.product ? item.product.price : 0;
    return sum + price * item.quantity;
  }, 0);

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalAmount,
        itemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
