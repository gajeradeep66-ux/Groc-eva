import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, addToCart, clearCart } from '../redux/cartSlice';
import { useToast } from '../context/ToastContext';
import { getImageUrl } from '../config/api';

const Cart = () => {
    const cartItems = useSelector((state) => state.cart.cartItems);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const handleRemove = (id, name) => {
        dispatch(removeFromCart(id));
        showToast(`Removed ${name} from cart`, 'info');
    };

    const handleUpdateQty = (item, qty) => {
        if (qty > 0) {
            dispatch(addToCart({ ...item, qty, isDirectQty: true }));
        } else {
            handleRemove(item.productId, item.name);
        }
    };

    const handleClearCart = () => {
        dispatch(clearCart());
        showToast('Cart cleared', 'info');
    };

    const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const freeShippingThreshold = 50.0;
    const progressToFreeShipping = Math.min(100, (totalPrice / freeShippingThreshold) * 100);

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
            
            {/* Title Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        Shopping <span className="text-blue-400">Cart</span>
                    </h1>
                    <p className="text-sm text-zinc-400">Review your fresh items before checkout</p>
                </div>
                {cartItems.length > 0 && (
                    <button
                        onClick={handleClearCart}
                        className="text-xs font-bold text-red-400 hover:text-red-300 py-1.5 px-3 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all"
                    >
                        Clear Cart
                    </button>
                )}
            </div>

            {cartItems.length === 0 ? (
                <div className="p-16 rounded-3xl glass-card text-center border border-white/10 space-y-5 max-w-md mx-auto my-12">
                    <div className="text-6xl">🛒</div>
                    <h3 className="text-2xl font-bold text-white">Your Cart is Empty</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                        Looks like you haven't added any fresh groceries yet. Explore our store for great deals!
                    </p>
                    <Link
                        to="/shop"
                        className="inline-block blue-button text-white font-extrabold text-sm py-3.5 px-8 rounded-2xl shadow-lg"
                    >
                        Browse Products Now &rarr;
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Cart Items List */}
                    <div className="lg:col-span-2 space-y-4">
                        
                        {/* Free Shipping Progress Bar */}
                        <div className="p-4 rounded-2xl glass-card border border-white/5 space-y-2">
                            <div className="flex justify-between text-xs font-bold">
                                <span className="text-zinc-300">
                                    {totalPrice >= freeShippingThreshold
                                        ? '🎉 Congratulations! You unlocked FREE Express Shipping!'
                                        : `Add $${(freeShippingThreshold - totalPrice).toFixed(2)} more for FREE Express Shipping`}
                                </span>
                                <span className="text-blue-400">{Math.round(progressToFreeShipping)}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                    className="h-full bg-linear-to-r from-blue-500 to-cyan-400 transition-all duration-500 rounded-full"
                                    style={{ width: `${progressToFreeShipping}%` }}
                                />
                            </div>
                        </div>

                        {cartItems.map((item) => (
                            <div
                                key={item.productId}
                                className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-2xl glass-card border border-white/10 hover:border-blue-500/30 transition-all gap-5"
                            >
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <img
                                        src={getImageUrl(item.imageUrl)}
                                        alt={item.name}
                                        className="w-20 h-20 object-cover rounded-xl bg-zinc-800 border border-white/5"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";
                                        }}
                                    />
                                    <div>
                                        <h4 className="font-bold text-white text-base line-clamp-1">{item.name}</h4>
                                        <span className="text-xs text-zinc-400 font-semibold">${Number(item.price).toFixed(2)} / unit</span>
                                        <div className="text-blue-400 font-extrabold text-sm sm:hidden mt-1">
                                            Subtotal: ${(item.price * item.qty).toFixed(2)}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                                    {/* Quantity Buttons */}
                                    <div className="flex items-center bg-[#111827] border border-white/10 rounded-xl p-1">
                                        <button
                                            onClick={() => handleUpdateQty(item, item.qty - 1)}
                                            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold flex items-center justify-center transition-all"
                                        >
                                            -
                                        </button>
                                        <span className="w-8 text-center font-bold text-white text-xs">{item.qty}</span>
                                        <button
                                            onClick={() => handleUpdateQty(item, item.qty + 1)}
                                            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold flex items-center justify-center transition-all"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Subtotal */}
                                    <div className="hidden sm:block text-right min-w-20">
                                        <span className="text-xs text-zinc-400 block font-semibold">Total</span>
                                        <span className="text-blue-400 font-extrabold text-base">
                                            ${(item.price * item.qty).toFixed(2)}
                                        </span>
                                    </div>

                                    {/* Remove Button */}
                                    <button
                                        onClick={() => handleRemove(item.productId, item.name)}
                                        className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                        title="Remove item"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary Sticky Sidebar */}
                    <div className="space-y-4">
                        <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-6 sticky top-24">
                            <h3 className="text-xl font-extrabold text-white pb-4 border-b border-white/10">
                                Order Summary
                            </h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between text-zinc-400">
                                    <span>Subtotal ({cartItems.length} item types)</span>
                                    <span className="text-white font-bold">${totalPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-zinc-400">
                                    <span>Estimated Delivery</span>
                                    <span className="text-blue-400 font-bold">
                                        {totalPrice >= freeShippingThreshold ? 'FREE' : '$4.99'}
                                    </span>
                                </div>
                                <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                                    <span className="text-base font-extrabold text-white">Grand Total</span>
                                    <span className="text-2xl font-black text-blue-400">
                                        ${(totalPrice + (totalPrice >= freeShippingThreshold ? 0 : 4.99)).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full py-4 rounded-2xl blue-button text-white font-extrabold text-base tracking-wide shadow-xl flex items-center justify-center gap-2"
                            >
                                <span>Proceed to Checkout</span>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </button>

                            <div className="text-center">
                                <Link to="/shop" className="text-xs text-zinc-400 hover:text-blue-400 font-bold">
                                    &larr; Continue Shopping
                                </Link>
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Cart;
