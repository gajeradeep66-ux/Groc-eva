import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import { useToast } from '../context/ToastContext';
import { getApiUrl, getImageUrl } from '../config/api';

const ProductDetail = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    
    const dispatch = useDispatch();
    const { showToast } = useToast();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(getApiUrl(`/api/products/${id}`));
                const data = await res.json();
                setProduct(data);
            } catch (error) {
                console.error('Error fetching product details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = () => {
        if (product) {
            if (product.stock <= 0) {
                showToast(`${product.name} is currently out of stock.`, 'error');
                return;
            }
            dispatch(addToCart({
                productId: product._id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                qty
            }));
            showToast(`Added ${qty}x ${product.name} to cart!`, 'success');
        }
    };

    if (loading) return <div className="text-center my-24 text-blue-400 font-bold animate-pulse">Loading Fresh Item Details...</div>;
    if (!product) return <div className="text-center my-24 text-red-400 font-bold">Product Not Found</div>;

    const placeholder = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
            
            {/* Breadcrumb Navigation */}
            <nav className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                <Link to="/" className="hover:text-blue-400">Home</Link>
                <span>/</span>
                <Link to="/shop" className="hover:text-blue-400">Shop</Link>
                <span>/</span>
                <span className="text-blue-400">{product.category}</span>
                <span>/</span>
                <span className="text-white line-clamp-1">{product.name}</span>
            </nav>

            {/* Main Product Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 p-8 rounded-3xl glass-card border border-white/10">
                
                {/* Product Image Display */}
                <div className="rounded-2xl overflow-hidden bg-[#1f2937]/50 border border-white/5 relative aspect-square flex items-center justify-center">
                    <img
                        src={getImageUrl(product.imageUrl) || placeholder}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = placeholder;
                        }}
                    />
                    <div className="absolute top-4 left-4 bg-[#0b0f17]/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-blue-400 text-xs font-bold uppercase tracking-wider">
                        {product.category}
                    </div>
                </div>

                {/* Product Information & Actions */}
                <div className="flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                        <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                            {product.name}
                        </h1>

                        <div className="flex items-baseline gap-4">
                            <span className="text-3xl font-black text-blue-400">
                                ${Number(product.price).toFixed(2)}
                            </span>
                            <span className="text-xs text-zinc-400 font-semibold">Taxes included</span>
                        </div>

                        {/* Stock status badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-bold">
                            <span className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-blue-400' : 'bg-red-500'}`} />
                            <span className={product.stock > 0 ? 'text-blue-400' : 'text-red-400'}>
                                {product.stock > 0 ? `In Stock (${product.stock} units left)` : 'Currently Out of Stock'}
                            </span>
                        </div>

                        <p className="text-sm text-zinc-300 leading-relaxed pt-2">
                            {product.detail || product.description || 'Fresh quality produce sourced carefully for optimal flavor and nutritional value.'}
                        </p>
                    </div>

                    {/* Quantity & Add to Cart Controls */}
                    <div className="space-y-4 pt-4 border-t border-white/10">
                        <div className="flex items-center gap-4">
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Quantity:</span>
                            <div className="flex items-center bg-[#111827] border border-white/10 rounded-xl p-1">
                                <button
                                    onClick={() => setQty(Math.max(1, qty - 1))}
                                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold flex items-center justify-center transition-all"
                                >
                                    -
                                </button>
                                <span className="w-10 text-center font-bold text-white text-sm">{qty}</span>
                                <button
                                    onClick={() => setQty(Math.min(product.stock || 99, qty + 1))}
                                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold flex items-center justify-center transition-all"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock <= 0}
                            className={`w-full py-4 rounded-2xl font-extrabold text-base transition-all flex items-center justify-center gap-2 shadow-xl ${
                                product.stock <= 0
                                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5'
                                    : 'blue-button text-white hover:shadow-blue-500/30'
                            }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 11h14l1 12H4L5 11z" />
                            </svg>
                            <span>Add {qty} Item{qty > 1 ? 's' : ''} to Cart • ${(product.price * qty).toFixed(2)}</span>
                        </button>
                    </div>

                    {/* Guarantees */}
                    <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/5 text-center text-[11px] text-zinc-400">
                        <div className="p-2 rounded-xl bg-white/5">🌱 100% Vegetarian</div>
                        <div className="p-2 rounded-xl bg-white/5">🚀 Fast Delivery</div>
                        <div className="p-2 rounded-xl bg-white/5">🔒 Safe Payment</div>
                    </div>
                </div>

            </div>

            {/* Additional Tabs Section */}
            <div className="p-8 rounded-3xl glass-card border border-white/10 space-y-4">
                <div className="flex border-b border-white/10 gap-6">
                    <button
                        onClick={() => setActiveTab('description')}
                        className={`pb-3 text-sm font-bold border-b-2 transition-all ${
                            activeTab === 'description' ? 'border-blue-400 text-blue-400' : 'border-transparent text-zinc-400 hover:text-white'
                        }`}
                    >
                        Product Description
                    </button>
                    <button
                        onClick={() => setActiveTab('shipping')}
                        className={`pb-3 text-sm font-bold border-b-2 transition-all ${
                            activeTab === 'shipping' ? 'border-blue-400 text-blue-400' : 'border-transparent text-zinc-400 hover:text-white'
                        }`}
                    >
                        Shipping & Returns
                    </button>
                </div>

                <div className="text-sm text-zinc-300 leading-relaxed pt-2">
                    {activeTab === 'description' ? (
                        <p>{product.description || product.detail || 'High grade grocery product carefully selected for Groc-eva customer standards.'}</p>
                    ) : (
                        <p>All grocery orders are packaged in insulated thermal boxes to preserve peak freshness. Enjoy express delivery in 30-45 minutes. Hassle-free 24-hour return policy if quality is not up to standard.</p>
                    )}
                </div>
            </div>

        </div>
    );
};

export default ProductDetail;
