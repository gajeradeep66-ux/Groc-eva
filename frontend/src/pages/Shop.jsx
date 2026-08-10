import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { useSearchParams } from 'react-router-dom';
import { getApiUrl } from '../config/api';

const Shop = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialCategory = searchParams.get('category') || 'All';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(initialCategory);
    const [sortBy, setSortBy] = useState('default');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch(getApiUrl('/api/products'));
                const data = await res.json();
                if (Array.isArray(data)) {
                    setProducts(data);
                }
            } catch (error) {
                console.error('Error loading shop products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    useEffect(() => {
        const cat = searchParams.get('category');
        if (cat) setSelectedCategory(cat);
    }, [searchParams]);

    const categories = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Grains', 'Snacks', 'Cooking Essentials', 'Beverages'];

    const handleCategoryClick = (cat) => {
        setSelectedCategory(cat);
        if (cat === 'All') {
            setSearchParams({});
        } else {
            setSearchParams({ category: cat });
        }
    };

    // Filter Logic
    let filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                            (p.category && p.category.toLowerCase().includes(search.toLowerCase()));
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    // Sort Logic
    if (sortBy === 'lowToHigh') {
        filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'highToLow') {
        filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
        filteredProducts = [...filteredProducts].sort((a, b) => a.name.localeCompare(b.name));
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            
            {/* Header Title */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        Explore <span className="text-blue-400">Grocery Store</span>
                    </h1>
                    <p className="text-sm text-zinc-400">Browse fresh ingredients and home essentials</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-xl text-blue-400 text-xs font-bold">
                    Showing {filteredProducts.length} Items
                </div>
            </div>

            {/* Filters Bar & Controls */}
            <div className="space-y-5">
                
                {/* Search & Sort Controls */}
                <div className="flex flex-col sm:flex-row gap-4">
                    
                    {/* Search Input */}
                    <div className="relative flex-1">
                        <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search products by name or category..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-10 py-3.5 bg-[#111827] border border-white/10 rounded-2xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                        />
                        {search && (
                            <button 
                                onClick={() => setSearch('')}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-white"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Sort Selector */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="py-3.5 px-4 bg-[#111827] border border-white/10 rounded-2xl text-white text-sm outline-none focus:border-blue-400 transition-all font-semibold"
                    >
                        <option value="default">Sort by: Featured</option>
                        <option value="lowToHigh">Price: Low to High</option>
                        <option value="highToLow">Price: High to Low</option>
                        <option value="name">Alphabetical: A-Z</option>
                    </select>
                </div>

                {/* Category Chips Scrollable */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => handleCategoryClick(cat)}
                            className={`py-2 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                                selectedCategory === cat
                                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                                    : 'bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Products Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <div key={n} className="h-80 rounded-2xl bg-zinc-900/60 animate-pulse border border-white/5" />
                    ))}
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="p-12 rounded-3xl glass-card text-center border border-white/5 space-y-4 max-w-md mx-auto my-12">
                    <div className="text-4xl">🔍</div>
                    <h3 className="text-xl font-bold text-white">No Products Found</h3>
                    <p className="text-sm text-zinc-400">Try adjusting your search criteria or selecting a different category filter.</p>
                    <button
                        onClick={() => { setSearch(''); setSelectedCategory('All'); setSearchParams({}); }}
                        className="blue-button text-white font-extrabold text-xs py-2.5 px-6 rounded-xl"
                    >
                        Reset All Filters
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Shop;
