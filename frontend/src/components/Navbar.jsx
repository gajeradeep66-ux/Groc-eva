import React, { useContext, useState } from 'react'
import { AuthContext } from "../context/AuthContext";
import { useSelector } from 'react-redux'
import { useNavigate, Link, useLocation } from 'react-router-dom'

import { getImageUrl } from '../config/api';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const cartItems = useSelector((state) => state.cart.cartItems);
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const totalCartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    const isActive = (path) => location.pathname === path;

    const navLinkStyle = (path) => `relative text-sm font-semibold transition-all duration-300 py-1.5 px-3.5 rounded-xl ${
        isActive(path)
            ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
            : 'text-zinc-300 hover:text-white hover:bg-white/5'
    }`;

    return (
        <nav className="sticky top-0 z-50 bg-[#0b0f17]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl transition-all duration-300">
            <div className="max-w-350 mx-auto px-6 py-3.5 flex items-center justify-between">
                
                {/* Brand Logo */}
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="relative flex items-center justify-center">
                        <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-blue-600 via-blue-500 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300">
                            <div className="w-full h-full bg-[#0b0f17] rounded-[14px] flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-400 group-hover:text-cyan-300 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h6v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/>
                                </svg>
                            </div>
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-blue-400 rounded-full animate-ping opacity-75"></span>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-blue-500 rounded-full border border-[#0b0f17]"></span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-1">
                            Groc<span className="text-blue-400">-eva</span>
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400/80 -mt-1">Fresh Grocery</span>
                    </div>
                </Link>

                {/* Desktop Navigation Links */}
                <div className="hidden md:flex items-center gap-2">
                    <Link to="/" className={navLinkStyle('/')}>Home</Link>
                    <Link to="/shop" className={navLinkStyle('/shop')}>Shop Products</Link>
                    <Link to="/about" className={navLinkStyle('/about')}>About Us</Link>
                </div>

                {/* Right Actions / User Menu */}
                <div className="hidden md:flex items-center gap-4">
                    {/* Cart Button */}
                    <Link 
                        to="/cart" 
                        className="relative flex items-center gap-2 py-2 px-4 rounded-xl bg-linear-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 text-blue-300 font-semibold text-sm hover:border-blue-400 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 11h14l1 12H4L5 11z" />
                        </svg>
                        <span>Cart</span>
                        {totalCartCount > 0 && (
                            <span className="ml-1 bg-blue-500 text-white text-xs font-black px-2 py-0.5 rounded-full shadow-lg animate-bounce">
                                {totalCartCount}
                            </span>
                        )}
                    </Link>

                    {user ? (
                        <div className="flex items-center gap-3">
                            <Link 
                                to="/profile" 
                                className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-blue-500/10 border border-blue-500/20 hover:border-blue-500/40 text-blue-300 font-semibold text-xs transition-all"
                            >
                                <span>📦 My Orders</span>
                            </Link>

                            <Link 
                                to="/profile" 
                                className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
                            >
                                {user.avatar ? (
                                    <img 
                                        src={getImageUrl(user.avatar)} 
                                        alt={user.name} 
                                        className="w-7 h-7 rounded-full object-cover border border-blue-400/50"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="w-7 h-7 rounded-full bg-linear-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-xs">
                                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                )}
                                <span className="text-sm font-semibold text-zinc-200">{user.name}</span>
                            </Link>

                            {user.role === 'admin' && (
                                <Link 
                                    to="/admin" 
                                    className="py-2 px-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider hover:bg-amber-500/25 transition-all"
                                >
                                    ⚡ Admin
                                </Link>
                            )}

                            <button 
                                onClick={handleLogout}
                                className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
                                title="Logout"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link 
                                to="/login" 
                                className="text-sm font-semibold text-zinc-300 hover:text-white px-3 py-2"
                            >
                                Sign In
                            </Link>
                            <Link 
                                to="/register" 
                                className="blue-button text-white font-extrabold text-sm py-2 px-5 rounded-xl shadow-lg"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle Button */}
                <button 
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-zinc-300 hover:text-white"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {mobileMenuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {/* Mobile Drawer Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-[#0e1420] border-b border-white/10 px-6 py-5 flex flex-col gap-4 animate-fadeIn">
                    <Link to="/" onClick={() => setMobileMenuOpen(false)} className={navLinkStyle('/')}>Home</Link>
                    <Link to="/shop" onClick={() => setMobileMenuOpen(false)} className={navLinkStyle('/shop')}>Shop Products</Link>
                    <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className={navLinkStyle('/cart')}>
                        Shopping Cart ({totalCartCount})
                    </Link>
                    <Link to="/about" onClick={() => setMobileMenuOpen(false)} className={navLinkStyle('/about')}>About Us</Link>
                    
                    <div className="pt-3 border-t border-white/10 flex flex-col gap-3">
                        {user ? (
                            <>
                                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="text-sm font-semibold text-zinc-200">
                                    Profile ({user.name})
                                </Link>
                                {user.role === 'admin' && (
                                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-blue-400">
                                        ⚡ Admin Dashboard
                                    </Link>
                                )}
                                <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="text-left text-sm font-semibold text-red-400">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <div className="flex gap-3">
                                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 bg-white/5 rounded-xl text-sm font-semibold text-white">
                                    Login
                                </Link>
                                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 blue-button text-white font-extrabold rounded-xl text-sm">
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    )
}

export default Navbar