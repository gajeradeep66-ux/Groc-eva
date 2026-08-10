import React from "react";
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../redux/cartSlice';
import { useToast } from '../context/ToastContext';
import { getImageUrl } from '../config/api';

const ProductCard = ({ product }) => {
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const cartItems = useSelector((state) => state.cart.cartItems);

    const placeholder = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

    const cartItem = cartItems.find((x) => x.productId === product._id);
    const currentQty = cartItem ? (Number(cartItem.qty) || 0) : 0;

    const handleIncrement = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (product.stock <= 0) {
            showToast(`${product.name} is currently out of stock.`, 'error');
            return;
        }
        dispatch(addToCart({
            productId: product._id,
            name: product.name,
            price: product.price,
            imageUrl: getImageUrl(product.imageUrl) || placeholder,
            qty: 1
        }));
        showToast(`Added 1x ${product.name} to cart (${currentQty + 1} in cart)`, 'success');
    };

    const handleDecrement = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (currentQty <= 1) {
            dispatch(removeFromCart(product._id));
            showToast(`Removed ${product.name} from cart`, 'info');
        } else {
            dispatch(addToCart({
                productId: product._id,
                name: product.name,
                price: product.price,
                imageUrl: getImageUrl(product.imageUrl) || placeholder,
                qty: currentQty - 1,
                isDirectQty: true
            }));
            showToast(`Updated ${product.name} qty to ${currentQty - 1}`, 'info');
        }
    };

    const isLowStock = product.stock > 0 && product.stock <= 10;
    const isOutOfStock = product.stock <= 0;

    return (
        <div className="group glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col relative border border-white/10 hover:border-blue-500/40">
            
            {/* Top Badges */}
            <div className="absolute top-3 left-3 right-3 z-10 flex justify-between items-center pointer-events-none">
                <span className="bg-[#0b0f17]/80 backdrop-blur-md border border-white/10 text-blue-400 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
                    {product.category || 'Grocery'}
                </span>
                
                {currentQty > 0 ? (
                    <span className="bg-blue-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-lg border border-blue-400/30 animate-fadeIn">
                        {currentQty} in Cart
                    </span>
                ) : isOutOfStock ? (
                    <span className="bg-red-500/90 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-lg">
                        Out of Stock
                    </span>
                ) : isLowStock ? (
                    <span className="bg-amber-500/90 text-black text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-lg">
                        Only {product.stock} Left
                    </span>
                ) : null}
            </div>

            {/* Product Image Link */}
            <Link to={`/product/${product._id}`} className="block relative overflow-hidden bg-[#1f2937]/50 aspect-4/3">
                <img
                    src={getImageUrl(product.imageUrl) || placeholder}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                    loading="lazy"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = placeholder;
                    }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#0b0f17] via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />
            </Link>

            {/* Product Info */}
            <div className="p-5 flex-1 flex flex-col justify-between bg-[#111827]/90">
                <div>
                    <Link to={`/product/${product._id}`}>
                        <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1 mb-1">
                            {product.name}
                        </h3>
                    </Link>
                    <p className="text-xs text-zinc-400 line-clamp-2 mb-3 leading-relaxed">
                        {product.detail || product.description || 'Fresh quality grocery item deliverable to your doorstep.'}
                    </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                    <div>
                        <span className="text-xs text-zinc-400 font-medium block">Price</span>
                        <span className="text-xl font-extrabold text-blue-400">
                            ${Number(product.price).toFixed(2)}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Eye icon detail link */}
                        <Link
                            to={`/product/${product._id}`}
                            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-all duration-200"
                            title="View Details"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </Link>

                        {currentQty > 0 ? (
                            /* Dynamic Quantity Control Pill [- QTY +] on Home/Shop Product Cards */
                            <div className="flex items-center bg-blue-950/80 border border-blue-500/50 rounded-xl p-1 gap-1.5 shadow-lg animate-fadeIn">
                                <button
                                    onClick={handleDecrement}
                                    className="w-7 h-7 rounded-lg bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 hover:text-white flex items-center justify-center font-black text-sm transition-all"
                                    title="Decrease Quantity"
                                >
                                    -
                                </button>
                                <span className="text-white font-black text-xs px-1 min-w-[18px] text-center">
                                    {currentQty}
                                </span>
                                <button
                                    onClick={handleIncrement}
                                    className="w-7 h-7 rounded-lg bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center font-black text-sm transition-all shadow-md active:scale-95"
                                    title="Increase Quantity"
                                >
                                    +
                                </button>
                            </div>
                        ) : (
                            /* Quick Add Button */
                            <button
                                onClick={handleIncrement}
                                disabled={isOutOfStock}
                                className={`p-2.5 rounded-xl font-bold transition-all duration-200 shadow-md ${
                                    isOutOfStock
                                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
                                        : 'blue-button text-white hover:shadow-blue-500/25 active:scale-95'
                                }`}
                                title={isOutOfStock ? "Out of Stock" : "Quick Add to Cart"}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
