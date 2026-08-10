import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { getApiUrl, getImageUrl } from '../config/api';

const Profile = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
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

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            
            {/* Profile Overview Header Card */}
            <div className="p-8 rounded-3xl glass-card border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-2xl bg-linear-to-tr from-blue-600 via-blue-500 to-cyan-400 text-white flex items-center justify-center font-black text-2xl shadow-xl shadow-blue-500/20">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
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

                <div className="flex items-center gap-3">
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
