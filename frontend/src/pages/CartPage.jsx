import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';

const CartPage = () => {
  const { cart, loading, updateQuantity, removeFromCart, totalAmount, itemCount } = useContext(CartContext);

  const handleQtyChange = async (itemId, currentQty, amount, stockLimit) => {
    const newQty = currentQty + amount;
    if (newQty < 1) return;
    if (newQty > stockLimit) {
      alert(`Only ${stockLimit} items available in inventory stock`);
      return;
    }
    await updateQuantity(itemId, newQty);
  };

  const handleRemove = async (itemId) => {
    if (window.confirm('Remove item from cart?')) {
      await removeFromCart(itemId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="text-center py-16 bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-xl">
        <ShoppingCart size={48} className="mx-auto text-dark-600 mb-4 animate-bounce" />
        <h2 className="text-xl font-bold text-white">Your Cart is Empty</h2>
        <p className="text-sm text-dark-400 mt-2">Browse our catalog to select styles and wardrobe upgrades.</p>
        <Link to="/" className="mt-6 inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3 px-6 rounded-xl shadow-lg transition-all">
          <ArrowLeft size={16} />
          <span>Start Shopping</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Shopping Cart</h1>
        <p className="text-xs text-dark-400 mt-1">Review your selections ({itemCount} items) before checking out</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items list */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const product = item.product;
            if (!product) return null;
            const imageSrc = product.image.startsWith('http') 
              ? product.image 
              : `http://localhost:5000${product.image}`;

            return (
              <div 
                key={item._id} 
                className="flex items-center bg-dark-900 border border-dark-800/80 rounded-2xl p-4 gap-4 glass-panel relative"
              >
                {/* Product Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-dark-950 shrink-0 border border-dark-850">
                  <img src={imageSrc} alt={product.name} className="w-full h-full object-cover" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${product._id}`} className="font-bold text-white hover:text-purple-400 transition-colors truncate block">
                    {product.name}
                  </Link>
                  <p className="text-[10px] text-purple-400 font-semibold uppercase mt-0.5">
                    Size: <span className="text-white bg-dark-800 px-1.5 py-0.5 rounded border border-dark-700 ml-1">{item.size}</span>
                  </p>
                  
                  {/* Quantity adjustment */}
                  <div className="flex items-center space-x-2 mt-3">
                    <button
                      onClick={() => handleQtyChange(item._id, item.quantity, -1, product.quantity)}
                      className="w-7 h-7 bg-dark-950 border border-dark-800 text-dark-300 hover:text-white rounded-lg flex items-center justify-center font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-white px-2">{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item._id, item.quantity, 1, product.quantity)}
                      className="w-7 h-7 bg-dark-950 border border-dark-800 text-dark-300 hover:text-white rounded-lg flex items-center justify-center font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Pricing / Delete */}
                <div className="text-right flex flex-col justify-between items-end h-full min-h-[80px]">
                  <button
                    onClick={() => handleRemove(item._id)}
                    className="p-1 text-dark-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="mt-2">
                    <span className="text-xs text-dark-500 block uppercase font-medium">Subtotal</span>
                    <span className="text-sm font-extrabold text-white">₹{(product.price * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cart summary box */}
        <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 glass-panel shadow-xl h-fit space-y-6">
          <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3">Order Summary</h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-dark-400">
              <span>Items Total ({itemCount})</span>
              <span className="text-white font-medium">₹{totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-dark-400">
              <span>Estimated Shipping</span>
              <span className="text-green-400 font-bold uppercase text-xs">Free</span>
            </div>
            <div className="border-t border-dark-800 pt-3 flex justify-between font-bold text-base text-white">
              <span>Total Price</span>
              <span>₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              to="/checkout"
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
