import React, { useEffect, useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { getApiUrl } from '../config/api';

const AdminOrders = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        const fetchOrders = async () => {
            try {
                const res = await fetch(getApiUrl('/api/orders'), {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                setOrders(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error fetching orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [user, navigate]);

    if (!user || user.role !== 'admin') return null;

    const updateStatus = async (id, status) => {
        try {
            const res = await fetch(getApiUrl(`/api/orders/${id}/status`), {
                method: "PUT",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setOrders(orders.map((order) => order._id === id ? { ...order, status } : order));
                showToast(`Order status updated to ${status}`, 'success');
            } else {
                showToast('Failed to update status', 'error');
            }
        } catch (err) {
            showToast('Server error updating status', 'error');
        }
    };

    const filteredOrders = orders.filter(o => statusFilter === 'All' || o.status === statusFilter);

    const statusStyle = (status) => {
        if (status === 'Delivered') return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
        if (status === 'Shipped') return 'text-sky-400 border-sky-500/30 bg-sky-500/10';
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        Manage <span className="text-blue-400">Orders</span>
                    </h1>
                    <p className="text-sm text-zinc-400">Review customer orders and update dispatch status</p>
                </div>
                <Link to="/admin" className="text-xs font-bold text-zinc-400 hover:text-white">
                    &larr; Back to Dashboard
                </Link>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {['All', 'Pending', 'Shipped', 'Delivered'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                            statusFilter === status
                                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                                : 'bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10'
                        }`}
                    >
                        {status} {status !== 'All' && `(${orders.filter(o => o.status === status).length})`}
                    </button>
                ))}
            </div>

            {/* Orders Table Container */}
            <div className="rounded-3xl glass-card border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                                <th className="py-4 px-6">Order ID</th>
                                <th className="py-4 px-6">Customer</th>
                                <th className="py-4 px-6">Total Amount</th>
                                <th className="py-4 px-6">Date</th>
                                <th className="py-4 px-6 text-right">Status Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-blue-400 font-bold">
                                        Fetching order logs...
                                    </td>
                                </tr>
                            ) : filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-zinc-400">
                                        No orders found under current filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-white/5 transition-colors">
                                        <td className="py-4 px-6 font-mono text-xs text-zinc-400">
                                            #{order._id.substring(0, 10)}...
                                        </td>
                                        <td className="py-4 px-6 font-bold text-white">
                                            {order.userId?.name || "Customer"}
                                        </td>
                                        <td className="py-4 px-6 font-extrabold text-blue-400">
                                            ${Number(order.totalAmount || 0).toFixed(2)}
                                        </td>
                                        <td className="py-4 px-6 text-xs text-zinc-400">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <select
                                                value={order.status}
                                                onChange={(e) => updateStatus(order._id, e.target.value)}
                                                className={`py-1.5 px-3 rounded-xl text-xs font-bold outline-none border transition-all ${statusStyle(order.status)}`}
                                            >
                                                <option value="Pending" className="bg-[#111827] text-amber-400">Pending</option>
                                                <option value="Shipped" className="bg-[#111827] text-sky-400">Shipped</option>
                                                <option value="Delivered" className="bg-[#111827] text-blue-400">Delivered</option>
                                            </select>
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

export default AdminOrders;
