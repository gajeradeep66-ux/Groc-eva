import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { getApiUrl } from '../config/api';

const EditProduct = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Fruits',
        stock: '',
        imageUrl: ''
    });
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        const fetchProduct = async () => {
            try {
                const res = await fetch(getApiUrl(`/api/products/${id}`));
                const data = await res.json();
                if (res.ok) {
                    setFormData({
                        name: data.name || '',
                        description: data.description || data.detail || '',
                        price: data.price || 0,
                        category: data.category || 'Fruits',
                        stock: data.stock || 0,
                        imageUrl: data.imageUrl || ''
                    });
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchProduct();
    }, [id, user, navigate]);

    if (!user || user.role !== 'admin') return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const data = new FormData();
        data.append("name", formData.name);
        data.append("description", formData.description);
        data.append("price", formData.price);
        data.append("category", formData.category);
        data.append("stock", formData.stock);
        if (formData.imageUrl) data.append("imageUrl", formData.imageUrl);
        if (image) data.append('image', image);

        try {
            const res = await fetch(getApiUrl(`/api/products/${id}`), {
                method: "PUT",
                headers: { Authorization: `Bearer ${user.token}` },
                body: data
            });
            if (res.ok) {
                showToast(`Updated product "${formData.name}" successfully!`, 'success');
                navigate('/admin/products');
            } else {
                const errData = await res.json();
                showToast(errData.message || "Failed to update product", 'error');
            }
        } catch (error) {
            console.error(error);
            showToast("Error updating product", 'error');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-3.5 bg-[#111827] border border-white/10 rounded-2xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all";

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
            
            {/* Header */}
            <div className="flex justify-between items-center pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        Edit <span className="text-blue-400">Product</span>
                    </h1>
                    <p className="text-sm text-zinc-400">Modify product parameters and inventory stock</p>
                </div>
                <Link to="/admin/products" className="text-xs font-bold text-zinc-400 hover:text-white">
                    &larr; Cancel & Return
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="p-8 rounded-3xl glass-card border border-white/10 space-y-5">
                
                <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">Product Title</label>
                    <input 
                        type="text" 
                        required 
                        value={formData.name} 
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                        className={inputClass} 
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">Description / Details</label>
                    <textarea 
                        required 
                        rows="3" 
                        value={formData.description} 
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                        className={inputClass} 
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">Price ($)</label>
                        <input 
                            type="number" 
                            step="0.01" 
                            required 
                            value={formData.price} 
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })} 
                            className={inputClass} 
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">Category</label>
                        <select 
                            value={formData.category} 
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })} 
                            className={inputClass}
                        >
                            <option value="Fruits">Fruits</option>
                            <option value="Vegetables">Vegetables</option>
                            <option value="Dairy">Dairy</option>
                            <option value="Bakery">Bakery</option>
                            <option value="Grains">Grains</option>
                            <option value="Snacks">Snacks</option>
                            <option value="Cooking Essentials">Cooking Essentials</option>
                            <option value="Beverages">Beverages</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">Stock Quantity</label>
                        <input 
                            type="number" 
                            required 
                            value={formData.stock} 
                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })} 
                            className={inputClass} 
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">Image URL or Local Upload Path</label>
                    <input 
                        type="text" 
                        placeholder="/uploads/my-product.png or paste image URL" 
                        value={formData.imageUrl} 
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} 
                        className={inputClass} 
                    />
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-dashed border-blue-500/40 text-center space-y-2">
                    <label className="block text-xs font-bold text-zinc-300">Replace Uploaded Image File</label>
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => setImage(e.target.files[0])} 
                        className="text-xs text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30 cursor-pointer" 
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-full py-4 rounded-2xl blue-button text-white font-extrabold text-base shadow-xl disabled:opacity-60"
                >
                    {loading ? 'Updating Product...' : 'Save Product Changes'}
                </button>
            </form>
        </div>
    );
};

export default EditProduct;
