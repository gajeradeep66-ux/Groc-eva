import React, { useEffect, useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { getApiUrl } from '../config/api';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== "admin") {
            navigate('/');
            return;
        }

        const fetchStats = async () => {
            try {
                const res = await fetch(getApiUrl('/api/analytics'), {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (res.ok) {
                    setStats(data);
                } else {
                    if (res.status === 401) navigate("/login");
                }
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [user, navigate]);

    if (!user || user.role !== "admin") return null;

    const cards = [
        { 
            title: 'Total Revenue', 
            value: stats ? `$${Number(stats.totalRevenue || 0).toFixed(2)}` : '$0.00', 
            icon: '💰', 
            color: 'from-blue-500/20 to-indigo-500/10', 
            text: 'text-blue-400' 
        },
        { 
            title: 'Total Items Sold', 
            value: stats ? `${stats.totalItemsSold || 0} Units` : '0 Units', 
            icon: '🛍️', 
            color: 'from-sky-500/20 to-cyan-500/10', 
            text: 'text-sky-400' 
        },
        { 
            title: 'Total Inventory Stock', 
            value: stats?.stockMetrics ? `${stats.stockMetrics.totalStock} Units` : '0 Units', 
            icon: '📦', 
            color: 'from-amber-500/20 to-yellow-500/10', 
            text: 'text-amber-400' 
        },
        { 
            title: 'Stock Quality Index', 
            value: stats?.stockMetrics ? `${stats.stockMetrics.qualityScore}%` : '100%', 
            icon: '🛡️', 
            color: 'from-blue-600/20 to-cyan-500/10', 
            text: 'text-blue-400' 
        },
    ];

    const stockMetrics = stats?.stockMetrics || {
        totalStock: 0,
        outOfStockCount: 0,
        lowStockCount: 0,
        healthyStockCount: 0,
        qualityScore: 100
    };

    const monthlyGain = stats?.monthlyGain || [];

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-blue-600 via-blue-500 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/30 flex items-center justify-center">
                        <div className="w-full h-full bg-[#0b0f17] rounded-[14px] flex items-center justify-center">
                            <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h6v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/>
                            </svg>
                        </div>
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-white tracking-tight">
                            Admin <span className="text-blue-400">Dashboard</span>
                        </h1>
                        <p className="text-sm text-zinc-400">Monitor Sales, Stock Quality & Month-Wise Financial Gains</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-extrabold uppercase tracking-wider">
                        ⚡ Admin Analytics Active
                    </span>
                </div>
            </div>

            {/* Top Primary Metrics Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(n => (
                        <div key={n} className="h-36 rounded-2xl bg-zinc-900/60 animate-pulse border border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {cards.map((card) => (
                        <div key={card.title} className={`p-6 rounded-3xl glass-card border border-white/10 bg-linear-to-br ${card.color} flex flex-col justify-between gap-4`}>
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">{card.title}</span>
                                <span className="text-2xl">{card.icon}</span>
                            </div>
                            <div className={`text-3xl font-black ${card.text}`}>
                                {card.value}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Middle Section: Stock Health & Quality + Quick Navigation */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Stock & Quality Status Widget */}
                <div className="lg:col-span-1 p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                    <div className="flex justify-between items-center pb-3 border-b border-white/10">
                        <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                            <span>🛡️ Stock & Quality Status</span>
                        </h3>
                        <span className="text-xs font-extrabold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                            {stockMetrics.qualityScore}% Quality
                        </span>
                    </div>

                    <div className="space-y-4 text-xs">
                        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex justify-between items-center">
                            <div>
                                <span className="font-bold text-white block">Healthy Stock Items</span>
                                <span className="text-zinc-400">Stock &gt; 10 units</span>
                            </div>
                            <span className="text-base font-black text-blue-400">{stockMetrics.healthyStockCount} Products</span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex justify-between items-center">
                            <div>
                                <span className="font-bold text-amber-300 block">Low Stock Warning</span>
                                <span className="text-amber-400/80">Stock between 1 and 10</span>
                            </div>
                            <span className="text-base font-black text-amber-400">{stockMetrics.lowStockCount} Products</span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 flex justify-between items-center">
                            <div>
                                <span className="font-bold text-red-300 block">Out of Stock</span>
                                <span className="text-red-400/80">Requires immediate restock</span>
                            </div>
                            <span className="text-base font-black text-red-400">{stockMetrics.outOfStockCount} Products</span>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Link 
                            to="/admin/products"
                            className="block w-full py-3 rounded-xl bg-white/5 border border-white/10 text-center text-xs font-bold text-white hover:bg-white/10 transition-all"
                        >
                            Manage Stock Inventory &rarr;
                        </Link>
                    </div>
                </div>

                {/* Quick Navigation Panel */}
                <div className="lg:col-span-2 p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                    <h3 className="text-base font-extrabold text-white pb-3 border-b border-white/10">
                        ⚡ Quick Management Controls
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Link
                            to="/admin/add-product"
                            className="p-5 rounded-2xl blue-button text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 group text-center"
                        >
                            <span>+ Add New Product Item</span>
                        </Link>

                        <Link
                            to="/admin/products"
                            className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/40 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:bg-white/10"
                        >
                            <span>📦 Inventory & Products ({stats?.totalProducts || 0})</span>
                        </Link>

                        <Link
                            to="/admin/orders"
                            className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/40 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:bg-white/10"
                        >
                            <span>🚚 Orders Dispatch ({stats?.totalOrders || 0})</span>
                        </Link>

                        <Link
                            to="/admin/users"
                            className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/40 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:bg-white/10"
                        >
                            <span>👥 User Directory ({stats?.totalUsers || 0})</span>
                        </Link>
                    </div>
                </div>

            </div>

            {/* Bottom Section: Month-Wise Money Gain Breakdown */}
            <div className="p-8 rounded-3xl glass-card border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-white/10">
                    <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                            <span>📈 Month-Wise Financial Gain & Revenue</span>
                        </h3>
                        <p className="text-xs text-zinc-400">Monthly breakdown of revenue earnings, order volume, and items sold</p>
                    </div>
                    <span className="text-xs font-extrabold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-500/20">
                        Total Revenue: ${Number(stats?.totalRevenue || 0).toFixed(2)}
                    </span>
                </div>

                {monthlyGain.length === 0 ? (
                    <div className="p-8 text-center text-zinc-400 text-sm">
                        No orders recorded yet to calculate monthly revenue.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/10 bg-white/5 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                                    <th className="py-4 px-6">Month</th>
                                    <th className="py-4 px-6">Money Gained ($)</th>
                                    <th className="py-4 px-6">Orders Count</th>
                                    <th className="py-4 px-6">Items Sold</th>
                                    <th className="py-4 px-6 text-right">Revenue Contribution</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-sm">
                                {monthlyGain.map((m) => {
                                    const maxRevenue = Math.max(...monthlyGain.map(item => item.revenue)) || 1;
                                    const percent = Math.min(100, Math.round((m.revenue / maxRevenue) * 100));

                                    return (
                                        <tr key={m.key} className="hover:bg-white/5 transition-colors">
                                            <td className="py-4 px-6 font-bold text-white">
                                                🗓️ {m.month}
                                            </td>
                                            <td className="py-4 px-6 font-black text-blue-400 text-base">
                                                ${Number(m.revenue).toFixed(2)}
                                            </td>
                                            <td className="py-4 px-6 font-bold text-zinc-200">
                                                {m.ordersCount} Orders
                                            </td>
                                            <td className="py-4 px-6 font-bold text-sky-400">
                                                {m.itemsSold} Units
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <div className="w-32 h-2 rounded-full bg-zinc-800 overflow-hidden hidden sm:block">
                                                        <div 
                                                            className="h-full bg-linear-to-r from-blue-500 to-cyan-400 rounded-full" 
                                                            style={{ width: `${percent}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs font-extrabold text-blue-400 min-w-9">
                                                        {percent}%
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
};

export default AdminDashboard;
