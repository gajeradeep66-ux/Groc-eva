import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const Footer = () => {
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const { showToast } = useToast();

    const handleNewsletter = (e) => {
        e.preventDefault();
        if (newsletterEmail) {
            showToast('Thank you for subscribing to Groc-eva deals!', 'success');
            setNewsletterEmail('');
        }
    };

    return (
        <footer className="bg-[#080c14] border-t border-white/10 text-zinc-400 mt-auto relative overflow-hidden">
            {/* Top Subtle Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-linear-to-r from-transparent via-blue-500/50 to-transparent" />

            <div className="max-w-350 mx-auto px-6 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                    
                    {/* Brand Overview */}
                    <div className="md:col-span-1">
                        <Link to="/" className="flex items-center gap-3 mb-4 group">
                            <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-blue-600 via-blue-500 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/30 flex items-center justify-center">
                                <div className="w-full h-full bg-[#0b0f17] rounded-[10px] flex items-center justify-center">
                                    <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h6v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/>
                                    </svg>
                                </div>
                            </div>
                            <span className="text-2xl font-extrabold text-white tracking-tight">
                                Groc<span className="text-blue-400">-eva</span>
                            </span>
                        </Link>
                        <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                            Your trusted digital grocery partner delivering 100% vegetarian produce, fresh dairy, snacks, and pantry essentials at unbeatable speed.
                        </p>
                        <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold">
                                <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
                                Live Store Open 24/7
                            </span>
                        </div>
                    </div>

                    {/* Quick Shop Links */}
                    <div>
                        <h4 className="text-white font-bold text-base mb-4 tracking-wide uppercase">Categories</h4>
                        <ul className="space-y-2.5 text-sm">
                            <li><Link to="/shop" className="hover:text-blue-400 transition-colors">Fresh Fruits & Vegetables</Link></li>
                            <li><Link to="/shop" className="hover:text-blue-400 transition-colors">Dairy & Plant Protein</Link></li>
                            <li><Link to="/shop" className="hover:text-blue-400 transition-colors">Bakery & Fresh Grains</Link></li>
                            <li><Link to="/shop" className="hover:text-blue-400 transition-colors">Beverages & Juices</Link></li>
                        </ul>
                    </div>

                    {/* Customer Support & Policies */}
                    <div>
                        <h4 className="text-white font-bold text-base mb-4 tracking-wide uppercase">Customer Care</h4>
                        <ul className="space-y-2.5 text-sm">
                            <li><Link to="/about" className="hover:text-blue-400 transition-colors">About Groc-eva</Link></li>
                            <li><Link to="/return" className="hover:text-blue-400 transition-colors">Return & Refund Policy</Link></li>
                            <li><Link to="/disclaimer" className="hover:text-blue-400 transition-colors">Legal Disclaimer</Link></li>
                            <li><Link to="/cart" className="hover:text-blue-400 transition-colors">Track Order & Cart</Link></li>
                        </ul>
                    </div>

                    {/* Newsletter Subscription */}
                    <div>
                        <h4 className="text-white font-bold text-base mb-4 tracking-wide uppercase">Weekly Deals</h4>
                        <p className="text-xs text-zinc-400 mb-3">Subscribe to get instant discount alerts & free delivery coupons.</p>
                        <form onSubmit={handleNewsletter} className="flex flex-col gap-2">
                            <input 
                                type="email" 
                                placeholder="Enter your email" 
                                required 
                                value={newsletterEmail} 
                                onChange={(e) => setNewsletterEmail(e.target.value)} 
                                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-blue-400 transition-all"
                            />
                            <button type="submit" className="blue-button text-white font-extrabold text-sm py-2.5 px-4 rounded-xl shadow-lg">
                                Subscribe
                            </button>
                        </form>
                    </div>

                </div>

                <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
                    <p>&copy; {new Date().getFullYear()} Groc-eva Inc. All rights reserved.</p>
                    <div className="flex gap-6 text-zinc-400">
                        <Link to="/about" className="hover:text-white transition-colors">Terms of Service</Link>
                        <Link to="/return" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link to="/disclaimer" className="hover:text-white transition-colors">Security</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;