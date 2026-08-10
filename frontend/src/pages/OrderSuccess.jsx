import React, { useEffect, useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getApiUrl, getImageUrl } from '../config/api';

const OrderSuccess = () => {
    const location = useLocation();
    const { user } = useContext(AuthContext);
    const recentOrder = location.state?.order;

    const [pastOrders, setPastOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPastOrders = async () => {
            if (!user?.token) {
                setLoading(false);
                return;
            }
            try {
                const res = await fetch(getApiUrl('/api/orders/myorders'), {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (res.ok && Array.isArray(data)) {
                    setPastOrders(data);
                }
            } catch (err) {
                console.error("Error fetching past shopping data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPastOrders();
    }, [user]);

    const statusBadge = (status) => {
        if (status === 'Delivered') return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
        if (status === 'Shipped') return 'bg-sky-500/10 border-sky-500/30 text-sky-400';
        return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-fadeIn">
            
            {/* Order Confirmation Card */}
            <div className="p-8 sm:p-12 rounded-3xl glass-card border border-white/10 text-center space-y-6 shadow-2xl relative overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.15),transparent_70%)]">
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/40 flex items-center justify-center text-4xl mx-auto shadow-lg shadow-emerald-500/20 animate-bounce">
                    ✓
                </div>

                <div className="space-y-2">
                    <span className="text-xs font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                        Order Confirmed
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                        Thank You For Your Order!
                    </h1>
                    <p className="text-zinc-300 text-sm max-w-md mx-auto leading-relaxed">
                        We have received your grocery order and are preparing it for express delivery to your doorstep.
                    </p>
                </div>

                {/* Newly Placed Order Highlights (If available) */}
                {recentOrder && (
                    <div className="p-6 rounded-2xl bg-[#090f1d] border border-blue-500/30 max-w-xl mx-auto text-left space-y-4 shadow-xl">
                        <div className="flex justify-between items-center pb-3 border-b border-white/10">
                            <div>
                                <span className="text-[10px] text-zinc-400 font-mono block">ORDER REF ID</span>
                                <span className="text-xs font-bold text-white font-mono">{recentOrder._id}</span>
                            </div>
                            <span className="text-xs font-black text-blue-400 bg-blue-500/10 border border-blue-500/30 px-3 py-1 rounded-full">
                                {recentOrder.paymentMethod || 'Online'} Payment ({recentOrder.paymentStatus || 'Paid'})
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                                <span className="text-zinc-400 block font-semibold">Total Amount Paid</span>
                                <span className="text-lg font-black text-white">${Number(recentOrder.totalAmount || 0).toFixed(2)}</span>
                            </div>
                            <div>
                                <span className="text-zinc-400 block font-semibold">Estimated Delivery</span>
                                <span className="text-sm font-bold text-emerald-400">Within 30 Mins 🛵</span>
                            </div>
                        </div>

                        {recentOrder.items && (
                            <div className="pt-3 border-t border-white/5 space-y-2">
                                <span className="text-xs font-bold text-zinc-400 block">Ordered Items ({recentOrder.items.length})</span>
                                <div className="flex flex-wrap gap-2">
                                    {recentOrder.items.map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-1.5 bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg text-xs">
                                            <span className="text-zinc-200 font-semibold">{item.name}</span>
                                            <span className="text-blue-400 font-bold">x{item.qty}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                    <Link to="/shop" className="blue-button text-white font-extrabold text-sm py-3.5 px-8 rounded-2xl shadow-xl">
                        Continue Shopping &rarr;
                    </Link>
                    <Link to="/profile" className="py-3.5 px-8 rounded-2xl bg-white/5 border border-white/10 text-zinc-200 hover:text-white font-bold hover:bg-white/10 text-sm transition-all">
                        View Profile & Account
                    </Link>
                </div>
            </div>

            {/* Past Shopping Data / Order History Section */}
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-white/10 gap-2">
                    <div>
                        <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                            <span>🛒 Past Shopping Data & Order History</span>
                        </h2>
                        <p className="text-sm text-zinc-400">Review all your previous grocery purchases and item details</p>
                    </div>
                    <span className="text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                        {pastOrders.length} Order{pastOrders.length === 1 ? '' : 's'} Logged
                    </span>
                </div>

                {loading ? (
                    <div className="text-center py-12 text-blue-400 font-bold animate-pulse">
                        Loading your past shopping data...
                    </div>
                ) : pastOrders.length === 0 ? (
                    <div className="p-8 rounded-2xl glass-card text-center border border-white/10 text-zinc-400 text-sm">
                        No previous shopping history recorded yet.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {pastOrders.map((order) => (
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
                                                {order.paymentMethod || 'Online Payment'}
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
                                        <span className="text-lg font-black text-white">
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
                                                <span className="text-zinc-200 font-medium">{item.name}</span>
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

export default OrderSuccess;
