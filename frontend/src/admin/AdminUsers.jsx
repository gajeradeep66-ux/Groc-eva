import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { getApiUrl } from '../config/api';

const AdminUsers = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        const fetchUsers = async () => {
            try {
                const res = await fetch(getApiUrl('/api/auth/users'), {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                setUsers(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error fetching users:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [user, navigate]);

    if (!user || user.role !== 'admin') return null;

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        User <span className="text-blue-400">Directory</span>
                    </h1>
                    <p className="text-sm text-zinc-400">View registered accounts and administrative roles</p>
                </div>
                <Link to="/admin" className="text-xs font-bold text-zinc-400 hover:text-white">
                    &larr; Back to Dashboard
                </Link>
            </div>

            {/* Search Input */}
            <div className="relative max-w-md">
                <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 transition-all"
                />
            </div>

            {/* Users Table Container */}
            <div className="rounded-3xl glass-card border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                                <th className="py-4 px-6">User</th>
                                <th className="py-4 px-6">Email</th>
                                <th className="py-4 px-6">Role</th>
                                <th className="py-4 px-6 text-right">Joined Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="py-8 text-center text-blue-400 font-bold">
                                        Loading registered user accounts...
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-8 text-center text-zinc-400">
                                        No users found matching search query.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u._id} className="hover:bg-white/5 transition-colors">
                                        <td className="py-4 px-6 font-bold text-white">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-linear-to-tr from-blue-600 to-cyan-400 text-white flex items-center justify-center font-black text-xs">
                                                    {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                                                </div>
                                                <div>
                                                    <span className="block">{u.name}</span>
                                                    <span className="text-[10px] text-zinc-500 font-mono">ID: {u._id.substring(0, 8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-zinc-300">
                                            {u.email}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                                                u.role === 'admin' 
                                                    ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' 
                                                    : 'bg-blue-500/10 border border-blue-500/30 text-blue-400'
                                            }`}>
                                                {u.role || 'user'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right text-xs text-zinc-400">
                                            {new Date(u.createdAt).toLocaleDateString()}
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

export default AdminUsers;
