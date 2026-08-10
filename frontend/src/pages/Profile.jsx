import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { getApiUrl, getImageUrl } from '../config/api';

const Profile = () => {
    const { user, updateUser, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Profile Editing States
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [avatar, setAvatar] = useState(user?.avatar || '');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        setName(user.name || '');
        setEmail(user.email || '');
        setAvatar(user.avatar || '');

        const fetchMyOrders = async () => {
            try {
                const res = await fetch(getApiUrl('/api/orders/myorders'), {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (res.ok) {
                    setOrders(Array.isArray(data) ? data : []);
                } else {
                    if (res.status === 401) {
                        logout();
                        navigate('/login');
                    }
                }
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMyOrders();
    }, [user, navigate]);

    const handleAvatarFile = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                showToast("Image file size should be less than 2MB", "error");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result);
                showToast("Avatar image loaded!", "info");
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const bodyPayload = {
                name,
                email,
                avatar
            };

            if (password && password.trim() !== '') {
                bodyPayload.password = password.trim();
            }

            const res = await fetch(getApiUrl('/api/auth/profile'), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify(bodyPayload)
            });

            const data = await res.json();

            if (res.ok) {
                updateUser({
                    ...user,
                    name: data.name,
                    email: data.email,
                    avatar: data.avatar,
                    token: data.token || user.token
                });
                setPassword('');
                setIsEditing(false);
                showToast("Profile details updated successfully! ✨", "success");
            } else {
                showToast(data.message || "Failed to update profile", "error");
            }
        } catch (error) {
            console.error("Update profile error:", error);
            showToast("Network error updating profile", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        logout();
        showToast("Logged out successfully", "info");
        navigate('/login');
    };

    if (!user) return null;

    const statusBadge = (status) => {
        if (status === 'Delivered') return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
        if (status === 'Shipped') return 'bg-sky-500/10 border-sky-500/30 text-sky-400';
        return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
    };

    const inputClass = "w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-2xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all";

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            
            {/* Profile Overview Header Card */}
            <div className="p-8 rounded-3xl glass-card border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                    
                    {/* User Avatar / Initials */}
                    <div className="relative group">
                        {user.avatar ? (
                            <img 
                                src={getImageUrl(user.avatar)} 
                                alt={user.name} 
                                className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-400/50 shadow-xl shadow-blue-500/20" 
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-2xl bg-linear-to-tr from-blue-600 via-blue-500 to-cyan-400 text-white flex items-center justify-center font-black text-3xl shadow-xl shadow-blue-500/20">
                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                        )}
                        <button 
                            onClick={() => setIsEditing(!isEditing)}
                            className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-blue-500 text-white shadow-lg hover:scale-110 transition-transform"
                            title="Edit Avatar"
                        >
                            ✏️
                        </button>
                    </div>

                    <div>
                        <h1 className="text-2xl font-extrabold text-white tracking-tight">{user.name}</h1>
                        <p className="text-sm text-zinc-400">{user.email}</p>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                {user.role || 'User'} Account
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs transition-all flex items-center gap-2 ${
                            isEditing 
                                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' 
                                : 'bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25'
                        }`}
                    >
                        <span>{isEditing ? '✖ Cancel Edit' : '✏️ Edit Profile'}</span>
                    </button>

                    {user.role === 'admin' && (
                        <Link 
                            to="/admin" 
                            className="py-2.5 px-5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold text-xs tracking-wider uppercase hover:bg-amber-500/25 transition-all"
                        >
                            ⚡ Admin Panel
                        </Link>
                    )}
                    <button
                        onClick={handleLogout}
                        className="py-2.5 px-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 font-extrabold text-xs hover:bg-red-500 hover:text-white transition-all"
                    >
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Edit Profile Independent Form Box */}
            {isEditing && (
                <div className="p-8 rounded-3xl glass-card border border-blue-500/30 space-y-6 animate-fadeIn shadow-2xl bg-[#0b101b]">
                    <div className="pb-4 border-b border-white/10 flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                                <span className="text-blue-400">✏️ Edit Profile Information</span>
                            </h2>
                            <p className="text-xs text-zinc-400">Independently update your Name, Email, Password, or Profile Picture</p>
                        </div>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        
                        {/* Profile Picture / Avatar Section */}
                        <div className="p-5 rounded-2xl bg-[#111827] border border-white/10 space-y-4">
                            <label className="block text-xs font-bold text-zinc-300">Profile Picture / Avatar</label>
                            
                            <div className="flex flex-col sm:flex-row items-center gap-5">
                                {/* Preview */}
                                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-blue-400/40 shrink-0 flex items-center justify-center">
                                    {avatar ? (
                                        <img src={getImageUrl(avatar)} alt="Avatar Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-2xl font-black text-blue-400">{name ? name.charAt(0).toUpperCase() : 'U'}</span>
                                    )}
                                </div>

                                <div className="space-y-3 flex-1 w-full">
                                    {/* Upload File Input */}
                                    <div>
                                        <span className="text-[11px] text-zinc-400 block mb-1">Option A: Upload photo from device</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarFile}
                                            className="block w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30 cursor-pointer"
                                        />
                                    </div>

                                    {/* Image URL Input */}
                                    <div>
                                        <span className="text-[11px] text-zinc-400 block mb-1">Option B: Or paste image URL</span>
                                        <input
                                            type="url"
                                            placeholder="https://example.com/avatar.jpg"
                                            value={avatar}
                                            onChange={(e) => setAvatar(e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Name & Email Fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1.5">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Your Name"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1.5">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="user@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Password Field with Eye Toggle */}
                        <div>
                            <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                                Change Password <span className="text-zinc-500 font-normal">(Leave blank to keep existing password)</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="•••••••• (New Password)"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={`${inputClass} pr-12`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors focus:outline-none p-1"
                                    title={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a8.97 8.97 0 013.682-.863c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="py-3 px-6 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-300 font-extrabold text-xs transition-all"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="py-3 px-8 rounded-2xl blue-button text-white font-extrabold text-xs shadow-xl disabled:opacity-60 cursor-pointer"
                            >
                                {submitting ? 'Saving Profile...' : 'Save Profile Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Saved Delivery Addresses Section */}
            <div className="p-8 rounded-3xl glass-card border border-white/10 space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-white/10 flex-wrap gap-2">
                    <div>
                        <h2 className="text-2xl font-extrabold text-white tracking-tight">
                            Saved <span className="text-blue-400">Delivery Addresses</span>
                        </h2>
                        <p className="text-sm text-zinc-400">Manage your saved addresses for 1-click checkout</p>
                    </div>
                </div>

                {user.addresses && user.addresses.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {user.addresses.map((addr) => (
                            <div key={addr._id} className="p-5 rounded-2xl bg-[#111827] border border-white/10 space-y-2 relative group hover:border-blue-400/40 transition-all">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-blue-400 uppercase tracking-wider bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                                        🏷️ {addr.label || 'Home'}
                                    </span>
                                    {addr.isDefault && (
                                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                                            Default
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <span className="text-sm font-extrabold text-white block">{addr.fullName || user.name}</span>
                                    <span className="text-xs text-zinc-300 block">{addr.street}</span>
                                    <span className="text-[11px] text-zinc-400 block">{addr.city}, {addr.postalCode} • {addr.country || 'India'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-2">
                        <span className="text-xs text-zinc-400 block">No saved addresses yet. Addresses used during checkout will automatically save here.</span>
                    </div>
                )}
            </div>

            {/* Order History Section */}
            <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <div>
                        <h2 className="text-2xl font-extrabold text-white tracking-tight">
                            Order <span className="text-blue-400">History</span>
                        </h2>
                        <p className="text-sm text-zinc-400">View and track all your past grocery purchases</p>
                    </div>
                    <span className="text-xs font-bold text-zinc-400">
                        {orders.length} Order{orders.length === 1 ? '' : 's'} Total
                    </span>
                </div>

                {loading ? (
                    <div className="text-center py-12 text-blue-400 font-bold animate-pulse">
                        Fetching your past orders...
                    </div>
                ) : orders.length === 0 ? (
                    <div className="p-12 rounded-3xl glass-card text-center border border-white/10 space-y-4 max-w-md mx-auto">
                        <div className="text-5xl">📦</div>
                        <h3 className="text-xl font-bold text-white">No Orders Placed Yet</h3>
                        <p className="text-sm text-zinc-400">You haven't made any grocery orders so far. Start exploring our catalogue!</p>
                        <Link
                            to="/shop"
                            className="inline-block blue-button text-white font-extrabold text-xs py-3 px-6 rounded-xl shadow-lg"
                        >
                            Start Shopping Now
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div
                                key={order._id}
                                className="p-6 rounded-2xl glass-card border border-white/10 space-y-4 hover:border-white/20 transition-all shadow-lg"
                            >
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-white/5">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-zinc-400 font-mono">ID: {order._id}</span>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${
                                                order.paymentMethod === 'Cash on Delivery'
                                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                                    : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                            }`}>
                                                {order.paymentMethod || 'Online Payment'} ({order.paymentStatus || (order.isPaid ? 'Paid' : 'Pending')})
                                            </span>
                                        </div>
                                        <span className="text-xs text-zinc-400 font-semibold block mt-1">
                                            Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadge(order.status)}`}>
                                            {order.status}
                                        </span>
                                        <span className="text-base font-extrabold text-blue-400">
                                            ${Number(order.totalAmount || 0).toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                {/* Items Breakdown */}
                                {order.items && order.items.length > 0 && (
                                    <div className="flex flex-wrap gap-3">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-2 bg-[#111827] px-3 py-2 rounded-xl border border-white/5 text-xs">
                                                {item.imageUrl && (
                                                    <img src={getImageUrl(item.imageUrl)} alt={item.name} className="w-6 h-6 rounded object-cover" />
                                                )}
                                                <span className="text-zinc-200 font-semibold">{item.name}</span>
                                                <span className="text-blue-400 font-bold">x{item.qty}</span>
                                                <span className="text-zinc-500 font-semibold">(${(item.price * item.qty).toFixed(2)})</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default Profile;
