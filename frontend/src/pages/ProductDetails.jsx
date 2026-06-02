import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ShoppingCart, ArrowLeft, ShieldCheck, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_URL}/products/${id}`);
        if (res.data.success) {
          setProduct(res.data.data);
          // Auto select first size
          if (res.data.data.sizes && res.data.data.sizes.length > 0) {
            setSelectedSize(res.data.data.sizes[0]);
          }
        }
      } catch (err) {
        console.error('Error loading product details:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!selectedSize) {
      alert('Please select a size first');
      return;
    }

    setAdding(true);
    const res = await addToCart(product._id, selectedSize, qty);
    setAdding(false);

    if (res.success) {
      alert(`${qty} x ${product.name} (Size: ${selectedSize}) added to cart!`);
    } else {
      alert(res.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-16 bg-dark-900 border border-dark-800 rounded-2xl">
        <p className="text-dark-400">Product details could not be found.</p>
        <Link to="/" className="mt-4 inline-block bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2 rounded-xl">
          Back to Store
        </Link>
      </div>
    );
  }

  const imageSrc = product.image.startsWith('http') 
    ? product.image 
    : `http://localhost:5000${product.image}`;

  return (
    <div className="space-y-6 pb-12">
      <Link to="/" className="inline-flex items-center space-x-2 text-sm text-dark-400 hover:text-white transition-colors">
        <ArrowLeft size={16} />
        <span>Back to Store</span>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 bg-dark-900 border border-dark-800/80 rounded-3xl p-6 md:p-8 glass-panel shadow-2xl">
        {/* Left column: image panel */}
        <div className="relative overflow-hidden rounded-2xl bg-dark-950 border border-dark-800/60 aspect-square">
          <img
            src={imageSrc}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right column: details panel */}
        <div className="flex flex-col justify-between space-y-6">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-purple-400">
              {product.category ? product.category.name : 'Catalog'}
            </span>

            <h1 className="text-3xl font-black text-white mt-1 tracking-tight leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center space-x-2">
              <span className="text-2xl font-black text-white">₹{product.price.toLocaleString()}</span>
              {product.quantity > 0 ? (
                <span className="inline-flex items-center space-x-1 text-[10px] text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full font-bold uppercase">
                  <CheckCircle size={10} />
                  <span>In Stock ({product.quantity})</span>
                </span>
              ) : (
                <span className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full font-bold uppercase">
                  Out of Stock
                </span>
              )}
            </div>

            <p className="text-sm text-dark-300 mt-6 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="space-y-5 pt-6 border-t border-dark-800/60">
            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-dark-300 uppercase tracking-wider block">
                  Select Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`h-10 w-12 rounded-xl text-sm font-extrabold border transition-all ${
                        selectedSize === s
                          ? 'bg-white text-dark-950 border-white shadow-lg'
                          : 'bg-dark-950/60 border-dark-800 text-dark-300 hover:text-white hover:border-dark-700'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            {product.quantity > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-dark-300 uppercase tracking-wider block">
                  Select Quantity
                </span>
                <div className="flex items-center space-x-3 bg-dark-950/60 border border-dark-800 rounded-xl w-32 p-1">
                  <button
                    disabled={qty <= 1}
                    onClick={() => setQty(qty - 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-dark-300 hover:text-white hover:bg-dark-800 disabled:opacity-30 transition-colors"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-bold text-white text-sm">{qty}</span>
                  <button
                    disabled={qty >= product.quantity}
                    onClick={() => setQty(qty + 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-dark-300 hover:text-white hover:bg-dark-800 disabled:opacity-30 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Add to Cart Action */}
            <div className="pt-4">
              {product.quantity > 0 ? (
                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className="w-full md:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3.5 px-8 rounded-xl transition-all shadow-lg shadow-purple-500/15"
                >
                  <ShoppingCart size={18} />
                  <span>{adding ? 'Adding to Cart...' : 'Add To Cart'}</span>
                </button>
              ) : (
                <button
                  disabled
                  className="w-full md:w-auto bg-dark-800 text-dark-500 font-extrabold text-sm py-3.5 px-8 rounded-xl cursor-not-allowed border border-dark-750"
                >
                  Sold Out
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-dark-950/40 p-3.5 rounded-xl border border-dark-800/80 text-[11px] text-dark-400">
            <ShieldCheck size={16} className="text-purple-400 shrink-0" />
            <span>Secure payment checkout & authentic inventory guaranteed. Free delivery on items over ₹999.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
