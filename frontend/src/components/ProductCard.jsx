import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ShoppingCart, Eye } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    // Default to the first available size
    const selectedSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';
    const res = await addToCart(product._id, selectedSize, 1);
    
    if (res.success) {
      alert(`${product.name} (Size: ${selectedSize}) added to cart!`);
    } else {
      alert(res.message);
    }
  };

  const imageSrc = product.image.startsWith('http') 
    ? product.image 
    : `http://localhost:5000${product.image}`;

  return (
    <div className="group hover-scale relative flex flex-col bg-dark-900 border border-dark-800/80 rounded-2xl overflow-hidden glass-panel">
      {/* Product Image Section */}
      <Link to={`/products/${product._id}`} className="relative block overflow-hidden aspect-square bg-dark-950">
        <img
          src={imageSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="bg-white/10 backdrop-blur-md text-white p-3 rounded-full border border-white/20 shadow-xl">
            <Eye size={20} />
          </span>
        </div>
      </Link>

      {/* Details Box */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category Tag */}
          <span className="text-[10px] uppercase font-bold tracking-wider text-purple-400">
            {product.category ? product.category.name : 'Clothing'}
          </span>
          {/* Title */}
          <Link to={`/products/${product._id}`} className="block mt-1">
            <h3 className="font-bold text-white text-base hover:text-purple-400 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          {/* Description */}
          <p className="text-xs text-dark-400 mt-2 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Available Sizes List */}
          <div className="mt-4 flex items-center space-x-1.5">
            <span className="text-[10px] text-dark-500 uppercase font-semibold">Sizes:</span>
            <div className="flex flex-wrap gap-1">
              {product.sizes.map((s) => (
                <span key={s} className="text-[10px] bg-dark-800 text-dark-300 px-2 py-0.5 rounded border border-dark-700 font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing & Add to Cart Action */}
        <div className="mt-5 pt-3 border-t border-dark-800/60 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-dark-500 block uppercase font-medium">Price</span>
            <span className="text-lg font-bold text-white tracking-tight">₹{product.price.toLocaleString()}</span>
          </div>

          <button
            onClick={handleAddToCart}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold p-2.5 px-4 rounded-xl transition-all duration-300 shadow-md shadow-purple-500/10 hover:shadow-purple-500/20"
          >
            <ShoppingCart size={14} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
