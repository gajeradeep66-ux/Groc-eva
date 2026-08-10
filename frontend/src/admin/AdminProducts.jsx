import React, { useEffect, useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { getApiUrl, getImageUrl } from '../config/api';

const AdminProducts = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { showToast } = useToast();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
    const [stockFilter, setStockFilter] = useState('All');

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        const fetchProducts = async () => {
            try {
                const res = await fetch(getApiUrl('/api/products'));
                const data = await res.json();
                setProducts(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error fetching admin products:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [user, navigate]);

    // Keep URL search params in sync with category selection
    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
        if (category === 'All') {
            searchParams.delete('category');
        } else {
            searchParams.set('category', category);
        }
        setSearchParams(searchParams);
    };

    if (!user || user.role !== 'admin') return null;

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete product "${name}"?`)) {
            try {
                const res = await fetch(getApiUrl(`/api/products/${id}`), {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (res.ok) {
                    setProducts(products.filter((p) => p._id !== id));
                    showToast(`Product "${name}" deleted.`, 'info');
                } else {
                    showToast('Failed to delete product', 'error');
                }
            } catch (err) {
                showToast('Server error deleting product', 'error');
            }
        }
    };

    // Calculate categories dynamically
    const defaultCategories = ['Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Grains', 'Snacks', 'Cooking Essentials', 'Beverages'];
    const existingCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
    const allCategories = ['All', ...Array.from(new Set([...defaultCategories, ...existingCategories]))];

    // Filter products based on search, category, and stock status
    const filteredProducts = products.filter(p => {
        const matchesSearch = 
            p.name.toLowerCase().includes(search.toLowerCase()) || 
            (p.category && p.category.toLowerCase().includes(search.toLowerCase())) ||
            (p._id && p._id.toLowerCase().includes(search.toLowerCase()));

        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

        let matchesStock = true;
        if (stockFilter === 'In Stock') matchesStock = p.stock > 10;
        else if (stockFilter === 'Low Stock') matchesStock = p.stock > 0 && p.stock <= 10;
        else if (stockFilter === 'Out of Stock') matchesStock = p.stock === 0;

        return matchesSearch && matchesCategory && matchesStock;
    });

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        Manage <span className="text-blue-400">Products & Inventory</span>
                    </h1>
                    <p className="text-sm text-zinc-400">Create, edit, filter, and monitor store stock catalogue</p>
                </div>
                <Link 
                    to="/admin/add-product" 
                    className="blue-button text-white font-extrabold text-xs py-3 px-6 rounded-xl shadow-lg"
                >
                    + Add New Product
                </Link>
            </div>

            {/* Filter & Search Bar Controls */}
            <div className="space-y-4">
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                    {/* Text Search Input */}
                    <div className="relative flex-1">
                        <input
                            type="text"
                            placeholder="Search by product title or category..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 transition-all"
                        />
                        {search && (
                            <button 
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-xs bg-white/10 px-2 py-0.5 rounded-md"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Category Filter Dropdown */}
                    <div className="w-full md:w-56">
                        <select
                            value={selectedCategory}
                            onChange={(e) => handleCategoryChange(e.target.value)}
                            className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white text-sm outline-none focus:border-blue-400 transition-all cursor-pointer font-medium"
                        >
                            <option value="All">All Categories ({products.length})</option>
                            {allCategories.filter(c => c !== 'All').map((cat) => {
                                const count = products.filter(p => p.category === cat).length;
                                return (
                                    <option key={cat} value={cat}>
                                        {cat} ({count})
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    {/* Stock Status Filter Dropdown */}
                    <div className="w-full md:w-48">
                        <select
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value)}
                            className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white text-sm outline-none focus:border-blue-400 transition-all cursor-pointer font-medium"
                        >
                            <option value="All">All Stock Levels</option>
                            <option value="In Stock">Healthy Stock (&gt;10)</option>
                            <option value="Low Stock">Low Stock (1-10)</option>
                            <option value="Out of Stock">Out of Stock (0)</option>
                        </select>
                    </div>

                    {/* Reset Filters Button */}
                    {(selectedCategory !== 'All' || stockFilter !== 'All' || search !== '') && (
                        <button
                            onClick={() => {
                                handleCategoryChange('All');
                                setStockFilter('All');
                                setSearch('');
                            }}
                            className="px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>

                {/* Category Chips Bar */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                    <span className="font-bold text-zinc-400 pr-1 shrink-0 flex items-center gap-1">
                        🏷️ Filter:
                    </span>
                    {allCategories.map((cat) => {
                        const count = cat === 'All' 
                            ? products.length 
                            : products.filter(p => p.category === cat).length;

                        return (
                            <button
                                key={cat}
                                onClick={() => handleCategoryChange(cat)}
                                className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                                    selectedCategory === cat
                                        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 border border-blue-400'
                                        : 'bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <span>{cat}</span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                    selectedCategory === cat ? 'bg-white/20 text-white' : 'bg-white/10 text-zinc-400'
                                }`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Table Container */}
            <div className="rounded-3xl glass-card border border-white/10 overflow-hidden">
                {/* Result Counter & Active Filter Banner */}
                <div className="px-6 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between text-xs text-zinc-400">
                    <div>
                        Showing <span className="font-bold text-white">{filteredProducts.length}</span> of <span className="font-bold text-white">{products.length}</span> products
                        {selectedCategory !== 'All' && (
                            <span className="ml-2 px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-md font-bold">
                                Category: {selectedCategory}
                            </span>
                        )}
                        {stockFilter !== 'All' && (
                            <span className="ml-2 px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded-md font-bold">
                                Stock: {stockFilter}
                            </span>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                                <th className="py-4 px-6">Product</th>
                                <th className="py-4 px-6">Category</th>
                                <th className="py-4 px-6">Price</th>
                                <th className="py-4 px-6">Stock Status</th>
                                <th className="py-4 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-blue-400 font-bold">
                                        Loading inventory catalog...
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-zinc-400">
                                        No products matched your search or category filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((p) => (
                                    <tr key={p._id} className="hover:bg-white/5 transition-colors">
                                        <td className="py-4 px-6 font-semibold text-white">
                                            <div className="flex items-center gap-3">
                                                <img 
                                                    src={getImageUrl(p.imageUrl) || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"} 
                                                    alt={p.name} 
                                                    className="w-10 h-10 rounded-lg object-cover bg-zinc-800 border border-white/5" 
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";
                                                    }}
                                                />
                                                <div>
                                                    <span className="block font-bold text-white line-clamp-1">{p.name}</span>
                                                    <span className="text-[10px] text-zinc-500 font-mono">ID: {p._id.substring(0, 8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <button
                                                onClick={() => handleCategoryChange(p.category || 'Grocery')}
                                                title={`Filter by ${p.category}`}
                                                className="px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500 hover:text-white transition-all"
                                            >
                                                {p.category || 'Grocery'}
                                            </button>
                                        </td>
                                        <td className="py-4 px-6 font-extrabold text-blue-400">
                                            ${Number(p.price).toFixed(2)}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                p.stock === 0 
                                                    ? 'bg-red-500/10 border border-red-500/30 text-red-400' 
                                                    : p.stock <= 10 
                                                        ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' 
                                                        : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                                            }`}>
                                                {p.stock} units {p.stock === 0 ? '(Out of Stock)' : p.stock <= 10 ? '(Low Stock)' : ''}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link 
                                                    to={`/admin/edit-product/${p._id}`} 
                                                    className="px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-bold hover:bg-sky-500 hover:text-white transition-all"
                                                >
                                                    Edit
                                                </Link>
                                                <button 
                                                    onClick={() => handleDelete(p._id, p.name)} 
                                                    className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500 hover:text-white transition-all"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminProducts;
