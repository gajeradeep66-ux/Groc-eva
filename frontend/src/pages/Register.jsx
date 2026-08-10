import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiUrl } from '../config/api';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(getApiUrl('/api/auth/register'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();
            if (res.ok) {
                showToast('Registration successful! Welcome email sent.', 'success');
                login(data);
                navigate('/');
            } else {
                showToast(data.message || 'Registration failed.', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showToast('Network error during registration.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-3.5 bg-[#111827] border border-white/10 rounded-2xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all";

    return (
        <div className="flex justify-center items-center min-h-[70vh] py-10 animate-fadeIn">
            <form 
                onSubmit={handleSubmit} 
                className="w-full max-w-md p-8 sm:p-10 rounded-3xl glass-card border border-white/10 space-y-6 relative overflow-hidden shadow-2xl"
            >
                {/* Top Glowing Shimmer Line */}
                <div className="absolute top-0 left-[-50%] w-[200%] h-1 bg-linear-to-r from-transparent via-blue-400 to-transparent animate-shimmer" />

                <div className="text-center space-y-2">
                    <Link to="/" className="inline-flex items-center gap-2.5 mb-2 justify-center">
                        <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-blue-600 via-blue-500 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/30 flex items-center justify-center">
                            <div className="w-full h-full bg-[#0b0f17] rounded-[10px] flex items-center justify-center">
                                <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h6v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/>
                                </svg>
                            </div>
                        </div>
                        <span className="text-2xl font-black text-white">Groc<span className="text-blue-400">-eva</span></span>
                    </Link>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight">Create Your Account</h2>
                    <p className="text-xs text-zinc-400">Join Groc-eva for fast, organic grocery delivery</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">Full Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">Email Address</label>
                        <input
                            type="email"
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className={inputClass}
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-4 rounded-2xl blue-button text-white font-extrabold text-base shadow-xl disabled:opacity-60"
                >
                    {loading ? 'Creating Account...' : 'Register Account'}
                </button>

                <div className="text-center text-xs text-zinc-400 pt-2 border-t border-white/10">
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-400 font-bold hover:underline">
                        Sign In
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default Register;
