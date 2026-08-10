import React, { useContext, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { clearCart } from '../redux/cartSlice';
import { useToast } from '../context/ToastContext';
import { getApiUrl, getImageUrl } from '../config/api';

const Checkout = () => {
    const { user } = useContext(AuthContext);
    const cartItems = useSelector((state) => state.cart.cartItems);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [address, setAddress] = useState({
        fullName: user?.name || '',
        street: '',
        city: '',
        postalCode: '',
        country: 'India'
    });
    
    // Payment method state: 'Online' or 'Cash on Delivery'
    const [paymentMethod, setPaymentMethod] = useState('Online');
    const [selectedApp, setSelectedApp] = useState('Google Pay');
    const [scannerRef, setScannerRef] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

    // Generate random scanner reference ID on mount or when requested
    const generateNewScannerRef = () => {
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        const ref = `SCAN_${Date.now()}_${randomNum}`;
        setScannerRef(ref);
        showToast("New Payment QR Scanner Generated!", "info");
    };

    useEffect(() => {
        generateNewScannerRef();
    }, []);

    const handleSaveOrder = async (pMethod, pStatus, pId) => {
        setSubmitting(true);
        try {
            const saveOrderRes = await fetch(getApiUrl('/api/orders'), {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json", 
                    Authorization: `Bearer ${user?.token}` 
                },
                body: JSON.stringify({ 
                    items: cartItems, 
                    totalAmount: totalPrice, 
                    address, 
                    paymentMethod: pMethod,
                    paymentStatus: pStatus,
                    paymentId: pId
                })
            });

            if (saveOrderRes.ok) {
                const createdOrder = await saveOrderRes.json();
                dispatch(clearCart());
                showToast(`Order placed successfully via ${pMethod}!`, "success");
                navigate('/ordersuccess', { state: { order: createdOrder } });
            } else {
                const data = await saveOrderRes.json();
                showToast(data.message || 'Failed to save order.', "error");
            }
        } catch (err) {
            console.error(err);
            showToast('Network error saving order.', "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!user) {
            showToast("Please log in to complete checkout.", "info");
            navigate('/login');
            return;
        }
        if (cartItems.length === 0) {
            showToast("Your cart is empty.", "error");
            navigate('/shop');
            return;
        }

        if (paymentMethod === 'Online') {
            handleSaveOrder('Online', 'Paid', scannerRef);
        } else {
            handleSaveOrder('Cash on Delivery', 'Pending', `COD_${Date.now()}`);
        }
    };

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=groceva@upi&pn=Groc-eva%20Store&am=${totalPrice.toFixed(2)}&tr=${scannerRef}`;

    const inputClass = "w-full px-4 py-3.5 bg-[#111827] border border-white/10 rounded-2xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all";

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            
            {/* Header */}
            <div className="pb-6 border-b border-white/10">
                <h1 className="text-3xl font-extrabold text-white tracking-tight">
                    Order <span className="text-blue-400">Checkout</span>
                </h1>
                <p className="text-sm text-zinc-400">Provide shipping address and select payment method to place your order</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* Form & Payment Method Column */}
                <div className="md:col-span-2 space-y-6">
                    
                    {/* Shipping Address */}
                    <div className="p-8 rounded-3xl glass-card border border-white/10 space-y-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <span>📍 Shipping Address</span>
                        </h3>

                        <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    required
                                    value={address.fullName}
                                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1">Street Address</label>
                                <input
                                    type="text"
                                    placeholder="123 Organic St, Apt 4B"
                                    required
                                    value={address.street}
                                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-400 mb-1">City</label>
                                    <input
                                        type="text"
                                        placeholder="New York"
                                        required
                                        value={address.city}
                                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-400 mb-1">Postal Code</label>
                                    <input
                                        type="text"
                                        placeholder="10001"
                                        required
                                        value={address.postalCode}
                                        onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1">Country</label>
                                <input
                                    type="text"
                                    placeholder="India"
                                    required
                                    value={address.country}
                                    onChange={(e) => setAddress({ ...address, country: e.target.value })}
                                    className={inputClass}
                                />
                            </div>
                        </form>
                    </div>

                    {/* Payment Method Selector */}
                    <div className="p-8 rounded-3xl glass-card border border-white/10 space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <span>💳 Select Payment Method</span>
                            </h3>
                            <span className="text-xs font-extrabold text-blue-400 uppercase tracking-wider bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                                100% Encrypted
                            </span>
                        </div>

                        {/* Payment Options Radio Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            
                            {/* Online Payment Card */}
                            <div 
                                onClick={() => setPaymentMethod('Online')}
                                className={`p-5 rounded-2xl cursor-pointer border transition-all duration-300 flex flex-col justify-between gap-3 ${
                                    paymentMethod === 'Online'
                                        ? 'bg-blue-500/15 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                                        : 'bg-white/5 border-white/10 hover:border-white/20'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-xl font-bold border border-blue-500/30">
                                            📱
                                        </div>
                                        <div>
                                            <span className="text-sm font-extrabold text-white block">Online Payment</span>
                                            <span className="text-[11px] text-zinc-400">QR Code Scanner / UPI / Cards</span>
                                        </div>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                        paymentMethod === 'Online' ? 'border-blue-400 bg-blue-400' : 'border-zinc-500'
                                    }`}>
                                        {paymentMethod === 'Online' && <div className="w-2 h-2 rounded-full bg-black"></div>}
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Instant Scanner Confirmation</span>
                            </div>

                            {/* Cash on Delivery Card */}
                            <div 
                                onClick={() => setPaymentMethod('Cash on Delivery')}
                                className={`p-5 rounded-2xl cursor-pointer border transition-all duration-300 flex flex-col justify-between gap-3 ${
                                    paymentMethod === 'Cash on Delivery'
                                        ? 'bg-emerald-500/15 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                        : 'bg-white/5 border-white/10 hover:border-white/20'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl font-bold border border-emerald-500/30">
                                            💵
                                        </div>
                                        <div>
                                            <span className="text-sm font-extrabold text-white block">Cash on Delivery</span>
                                            <span className="text-[11px] text-zinc-400">Pay cash upon item delivery</span>
                                        </div>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                        paymentMethod === 'Cash on Delivery' ? 'border-emerald-400 bg-emerald-400' : 'border-zinc-500'
                                    }`}>
                                        {paymentMethod === 'Cash on Delivery' && <div className="w-2 h-2 rounded-full bg-black"></div>}
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Pay at Doorstep</span>
                            </div>

                        </div>

                        {/* Online Payment Scanner Section */}
                        {paymentMethod === 'Online' ? (
                            <div className="p-6 rounded-2xl bg-[#090e18] border border-blue-500/30 space-y-5 animate-fadeIn">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/10">
                                    <div>
                                        <h4 className="text-base font-extrabold text-white flex items-center gap-2">
                                            <span className="text-blue-400">📲 Live Payment Scanner</span>
                                        </h4>
                                        <p className="text-xs text-zinc-400">Scan QR using Google Pay, PhonePe, Paytm or BHIM UPI app</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={generateNewScannerRef}
                                        className="py-1.5 px-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold hover:bg-blue-500/20 transition-all flex items-center gap-1.5"
                                    >
                                        <span>🔄 Generate New Scanner Code</span>
                                    </button>
                                </div>

                                {/* Supported Apps Selector */}
                                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                                    {['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI', 'Card / NetBanking'].map((app) => (
                                        <button
                                            key={app}
                                            type="button"
                                            onClick={() => setSelectedApp(app)}
                                            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                                selectedApp === app
                                                    ? 'bg-blue-500 text-white shadow-md'
                                                    : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
                                            }`}
                                        >
                                            {app}
                                        </button>
                                    ))}
                                </div>

                                {/* Scanner Display Box */}
                                <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-2xl bg-[#0d1526] border border-white/10">
                                    {/* QR Code Container with Scanner Laser Beam Animation */}
                                    <div className="relative w-44 h-44 p-3 rounded-2xl bg-white flex flex-col items-center justify-center shadow-2xl overflow-hidden border-2 border-blue-400">
                                        
                                        {/* Scanner Corner Crosshairs */}
                                        <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-blue-600"></div>
                                        <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-blue-600"></div>
                                        <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-blue-600"></div>
                                        <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-blue-600"></div>
                                        
                                        {/* Animated Laser Scanning Beam */}
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-green-500 shadow-[0_0_15px_#22c55e] animate-pulse"></div>

                                        <img 
                                            src={qrCodeUrl} 
                                            alt="Online Payment Scanner" 
                                            className="w-full h-full object-contain"
                                        />
                                    </div>

                                    {/* Scanner Reference & Instructions */}
                                    <div className="space-y-3 flex-1 text-center sm:text-left">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-extrabold uppercase">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                                            Scanner Ready • Selected: {selectedApp}
                                        </div>
                                        <div>
                                            <span className="text-xs text-zinc-400 block font-mono">Scanner Ref: {scannerRef}</span>
                                            <span className="text-2xl font-black text-white">
                                                ${totalPrice.toFixed(2)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            Scan the code above using any mobile UPI / banking app or click below to complete your payment instantly.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Cash on Delivery Notice Box */
                            <div className="p-6 rounded-2xl bg-[#0d1a15] border border-emerald-500/30 space-y-3 animate-fadeIn">
                                <h4 className="text-base font-extrabold text-white flex items-center gap-2">
                                    <span className="text-emerald-400">💵 Cash on Delivery Selected</span>
                                </h4>
                                <p className="text-xs text-zinc-300 leading-relaxed">
                                    Your order will be processed immediately. You can hand over cash or scan the delivery agent's QR scanner upon package delivery at your address.
                                </p>
                            </div>
                        )}

                        {/* Submit Action Button */}
                        <div className="pt-4 border-t border-white/10 flex justify-end">
                            <button
                                type="submit"
                                form="checkout-form"
                                disabled={submitting}
                                className={`w-full sm:w-auto font-black text-base py-4 px-10 rounded-2xl shadow-xl transition-all duration-300 ${
                                    paymentMethod === 'Online'
                                        ? 'blue-button text-white shadow-blue-500/25'
                                        : 'bg-linear-to-r from-emerald-600 to-teal-500 text-white hover:brightness-110 shadow-emerald-500/25'
                                } disabled:opacity-60`}
                            >
                                {submitting 
                                    ? 'Processing Order...' 
                                    : paymentMethod === 'Online'
                                        ? `Pay $${totalPrice.toFixed(2)} & Confirm Online Order`
                                        : `Place Cash on Delivery Order ($${totalPrice.toFixed(2)})`
                                }
                            </button>
                        </div>
                    </div>

                </div>

                {/* Items Summary Column */}
                <div className="space-y-4">
                    <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-4 sticky top-24">
                        <h3 className="font-extrabold text-white text-base pb-3 border-b border-white/10">
                            Order Items ({cartItems.length})
                        </h3>

                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                            {cartItems.map((item) => (
                                <div key={item.productId} className="flex justify-between items-center text-xs">
                                    <div className="flex items-center gap-2">
                                        <img src={getImageUrl(item.imageUrl)} alt={item.name} className="w-8 h-8 rounded-lg object-cover bg-zinc-800" />
                                        <span className="text-zinc-300 font-medium line-clamp-1">{item.name} x {item.qty}</span>
                                    </div>
                                    <span className="text-blue-400 font-bold">${(item.price * item.qty).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
                            <div className="flex justify-between text-zinc-400">
                                <span>Subtotal</span>
                                <span className="text-white font-bold">${totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                                <span>Express Delivery</span>
                                <span className="text-blue-400 font-bold">FREE</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                                <span>Selected Payment</span>
                                <span className="text-white font-semibold">{paymentMethod}</span>
                            </div>
                            <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-white/5">
                                <span>Total Amount</span>
                                <span className="text-blue-400 font-black">${totalPrice.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Checkout;
