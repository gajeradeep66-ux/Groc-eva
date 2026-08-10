import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';
import { getApiUrl } from '../config/api';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const heroImage = "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=800&q=80";
    const heroFloatingImage = "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=300&q=80";

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch(getApiUrl('/api/products'));
                const data = await res.json();
                if (Array.isArray(data)) {
                    setProducts(data.slice(0, 8));
                }
            } catch (error) {
                console.error('Error fetching home products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const features = [
        { icon: '🚀', title: 'Express Delivery', desc: 'Fresh groceries delivered to your door in 30 mins' },
        { icon: '🌱', title: '100% Vegetarian', desc: 'Directly sourced fresh fruits, veggies & pantry items' },
        { icon: '🛡️', title: 'Quality Inspection', desc: 'Multi-layer hygiene check before every dispatch' },
        { icon: '💳', title: 'Secure Online & COD', desc: 'Flexible payments via Online QR Scanner or Cash on Delivery' },
    ];

    const categoryShortcuts = [
        { 
            name: 'Fruits', 
            icon: '🍎', 
            image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=400&q=80',
            color: 'from-red-500/30 to-orange-500/20' 
        },
        { 
            name: 'Vegetables', 
            icon: '🥦', 
            image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80',
            color: 'from-emerald-500/30 to-teal-500/20' 
        },
        { 
            name: 'Dairy', 
            icon: '🥛', 
            image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=400&q=80',
            color: 'from-blue-500/30 to-indigo-500/20' 
        },
        { 
            name: 'Bakery', 
            icon: '🍞', 
            image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80',
            color: 'from-amber-500/30 to-yellow-500/20' 
        },
        { 
            name: 'Grains', 
            icon: '🌾', 
            image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
            color: 'from-yellow-600/30 to-amber-600/20' 
        },
        { 
            name: 'Snacks', 
            icon: '🍿', 
            image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=400&q=80',
            color: 'from-orange-500/30 to-amber-500/20' 
        },
    ];

    return (
        <div className="space-y-16 animate-fadeIn">
            
            {/* Hero Banner Section with Pictures */}
            <div className="relative rounded-3xl overflow-hidden glass-card border border-white/10 p-8 lg:p-14 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.25),transparent_60%),linear-gradient(135deg,#0d1424_0%,#080c14_100%)] shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-10">
                
                {/* Hero Text Content */}
                <div className="max-w-2xl space-y-6 relative z-10">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-extrabold uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
                        Fresh Harvest 2026 Collection
                    </div>
                    
                    <h1 className="text-4xl lg:text-6xl font-black text-white leading-tight tracking-tight">
                        Fresh Groceries, <br />
                        <span className="blue-gradient-text">Delivered Instant.</span>
                    </h1>
                    
                    <p className="text-zinc-300 text-lg leading-relaxed font-medium">
                        Shop high quality fruits, organic vegetables, farm-fresh dairy, and daily essentials with zero hassle. Online payment & Cash on Delivery available!
                    </p>

                    <div className="flex flex-wrap gap-4 pt-2">
                        <Link 
                            to="/shop" 
                            className="blue-button text-white font-extrabold text-base py-3.5 px-8 rounded-2xl shadow-xl flex items-center gap-2 group"
                        >
                            <span>Explore Shop</span>
                            <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                        </Link>
                        
                        <Link 
                            to="/about" 
                            className="py-3.5 px-8 rounded-2xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-all text-base"
                        >
                            Learn More
                        </Link>
                    </div>

                    {/* Trust Chips */}
                    <div className="pt-4 flex items-center gap-6 text-xs font-semibold text-zinc-400">
                        <div className="flex items-center gap-2">
                            <span className="text-blue-400">⚡</span>
                            <span>30 Min Express Delivery</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-green-400">🌿</span>
                            <span>100% Farm Fresh</span>
                        </div>
                    </div>
                </div>

                {/* Hero Showcase Image Composition */}
                <div className="relative w-full lg:w-96 h-80 lg:h-96 flex items-center justify-center">
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-blue-500/20 rounded-3xl blur-3xl animate-pulse"></div>

                    {/* Main Banner Image Card */}
                    <div className="relative w-full h-full rounded-3xl overflow-hidden border border-white/20 shadow-2xl group">
                        <img 
                            src={heroImage} 
                            alt="Fresh Organic Grocery Basket" 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-[#0b0f17] via-transparent to-transparent opacity-70"></div>
                        
                        <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-[#0b0f17]/80 backdrop-blur-md border border-white/10 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-bold text-blue-400 block">Daily Fresh Dispatch</span>
                                <span className="text-sm font-extrabold text-white">Organic Produce Box</span>
                            </div>
                            <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full">
                                In Stock
                            </span>
                        </div>
                    </div>

                    {/* Floating Secondary Image Badge */}
                    <div className="absolute -top-4 -left-4 hidden sm:flex items-center gap-3 p-3 rounded-2xl bg-[#0e1526]/90 backdrop-blur-md border border-white/15 shadow-xl animate-bounce" style={{ animationDuration: '4s' }}>
                        <img src={heroFloatingImage} alt="Fresh Strawberries" className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                            <span className="text-xs font-black text-white block">Fresh Berries</span>
                            <span className="text-[10px] text-amber-400 font-bold">★ 4.9 Super Fresh</span>
                        </div>
                    </div>

                    {/* Floating Express Badge */}
                    <div className="absolute -bottom-4 -right-4 p-3 rounded-2xl bg-linear-to-r from-blue-600 to-cyan-500 text-white shadow-xl flex items-center gap-2 border border-white/20">
                        <span className="text-xl">🛵</span>
                        <div>
                            <span className="text-xs font-black block leading-tight">Instant Express</span>
                            <span className="text-[10px] text-blue-100 font-medium">Under 30 Mins</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Quick Category Jump Chips with Visual Pictures */}
            <div className="space-y-4">
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl font-extrabold text-white tracking-tight">Browse Categories</h2>
                        <p className="text-sm text-zinc-400">Quick jump to your daily grocery needs</p>
                    </div>
                    <Link to="/shop" className="text-sm font-bold text-blue-400 hover:underline">View All &rarr;</Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                    {categoryShortcuts.map((cat) => (
                        <Link
                            key={cat.name}
                            to={`/shop?category=${cat.name}`}
                            className="relative h-36 rounded-2xl overflow-hidden glass-card glass-card-hover border border-white/10 group flex flex-col justify-end p-3.5 transition-all duration-300"
                        >
                            {/* Background Picture */}
                            <img 
                                src={cat.image} 
                                alt={cat.name} 
                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-60 group-hover:opacity-80"
                            />
                            {/* Gradient Overlay */}
                            <div className={`absolute inset-0 bg-linear-to-t ${cat.color} via-[#0b0f17]/70 to-[#0b0f17]/40`}></div>

                            {/* Content */}
                            <div className="relative z-10 flex flex-col items-start gap-1">
                                <span className="text-2xl group-hover:scale-125 transition-transform duration-300">{cat.icon}</span>
                                <span className="text-sm font-bold text-white group-hover:text-blue-400 leading-tight">{cat.name}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Features Highlight */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((feat) => (
                    <div key={feat.title} className="p-6 rounded-2xl glass-card border border-white/5 flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-blue-500/10 text-2xl border border-blue-500/20 text-blue-400">
                            {feat.icon}
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-base mb-1">{feat.title}</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">{feat.desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Featured Products Section */}
            <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-white/10 pb-4">
                    <div>
                        <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                            Featured <span className="text-blue-400">Items</span>
                        </h2>
                        <p className="text-sm text-zinc-400">Hand-picked top quality items for your pantry</p>
                    </div>
                    <Link 
                        to="/shop" 
                        className="py-2 px-4 rounded-xl bg-white/5 border border-white/10 text-blue-400 text-sm font-bold hover:bg-blue-500/10 transition-all"
                    >
                        See Full Catalog &rarr;
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((n) => (
                            <div key={n} className="h-80 rounded-2xl bg-zinc-900/60 animate-pulse border border-white/5" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default Home;
