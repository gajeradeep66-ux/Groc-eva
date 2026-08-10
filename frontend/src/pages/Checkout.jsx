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

    // Address & Saved Addresses State
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddressMode, setSelectedAddressMode] = useState('saved'); // 'saved' or 'new'
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [saveAddressToProfile, setSaveAddressToProfile] = useState(true);

    const [address, setAddress] = useState({
        fullName: user?.name || '',
        street: '',
        city: '',
        postalCode: '',
        country: 'India'
    });

    // Maps & GPS Geolocation State
    const [detectingLocation, setDetectingLocation] = useState(false);
    const [coords, setCoords] = useState(null); // { lat, lon }
    const [showMap, setShowMap] = useState(false);

    // Payment method state: 'Online' or 'Cash on Delivery'
    const [paymentMethod, setPaymentMethod] = useState('Online');
    const [selectedApp, setSelectedApp] = useState('Google Pay');
    const [scannerRef, setScannerRef] = useState('');
    const [isVerified, setIsVerified] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const totalPrice = cartItems.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);

    // Load saved user addresses from profile & previous orders
    useEffect(() => {
        const loadAddresses = async () => {
            const list = [];
            // 1. From User profile addresses
            if (user?.addresses && Array.isArray(user.addresses) && user.addresses.length > 0) {
                user.addresses.forEach(a => list.push({ ...a, source: 'profile' }));
            }

            // 2. Also fetch past order addresses if available
            if (user?.token) {
                try {
                    const res = await fetch(getApiUrl('/api/orders/myorders'), {
                        headers: { Authorization: `Bearer ${user.token}` }
                    });
                    if (res.ok) {
                        const orders = await res.json();
                        if (Array.isArray(orders)) {
                            orders.forEach(ord => {
                                if (ord.address && ord.address.street) {
                                    const exists = list.some(a => a.street === ord.address.street && a.city === ord.address.city);
                                    if (!exists) {
                                        list.push({
                                            _id: `ord_${ord._id}`,
                                            label: 'Recent Order',
                                            fullName: ord.address.fullName || user.name,
                                            street: ord.address.street,
                                            city: ord.address.city,
                                            postalCode: ord.address.postalCode,
                                            country: ord.address.country || 'India',
                                            source: 'order'
                                        });
                                    }
                                }
                            });
                        }
                    }
                } catch (e) {
                    console.error("Error fetching order addresses:", e);
                }
            }

            setSavedAddresses(list);
            if (list.length > 0) {
                setSelectedAddressMode('saved');
                setSelectedAddressId(list[0]._id || 0);
                setAddress({
                    fullName: list[0].fullName || user?.name || '',
                    street: list[0].street || '',
                    city: list[0].city || '',
                    postalCode: list[0].postalCode || '',
                    country: list[0].country || 'India'
                });
            } else {
                setSelectedAddressMode('new');
            }
        };

        loadAddresses();
    }, [user]);

    // Handle picking a saved address card
    const handleSelectSavedAddress = (addr) => {
        setSelectedAddressId(addr._id);
        setSelectedAddressMode('saved');
        setAddress({
            fullName: addr.fullName || user?.name || '',
            street: addr.street || '',
            city: addr.city || '',
            postalCode: addr.postalCode || '',
            country: addr.country || 'India'
        });
        showToast(`Selected saved address: ${addr.street}, ${addr.city}`, "info");
    };

    // Auto-detect & Live Location GPS Tracking Handler
    const [mapSearchQuery, setMapSearchQuery] = useState('');
    const [searchingLocation, setSearchingLocation] = useState(false);
    const [isLiveTracking, setIsLiveTracking] = useState(false);
    const watchIdRef = React.useRef(null);

    const processLivePosition = async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setCoords({ lat: latitude, lon: longitude });
        setShowMap(true);

        let streetStr = '';
        let cityStr = '';
        let postCodeStr = '';
        let countryStr = '';

        try {
            // 1. Primary High-Accuracy Reverse Geocode: OpenStreetMap Nominatim
            const osmRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
                headers: { 'User-Agent': 'Groc-eva-App/1.0' }
            });

            if (osmRes.ok) {
                const osmData = await osmRes.json();
                if (osmData && osmData.address) {
                    const a = osmData.address;
                    
                    const streetParts = [
                        a.building || a.house_number || a.shop,
                        a.road || a.street || a.amenity,
                        a.neighbourhood || a.suburb || a.residential
                    ].filter(Boolean);

                    if (streetParts.length > 0) {
                        streetStr = streetParts.join(', ');
                    } else if (osmData.display_name) {
                        streetStr = osmData.display_name.split(',').slice(0, 3).join(', ');
                    }

                    cityStr = a.city || a.town || a.village || a.suburb || a.county || a.state_district || a.state || '';
                    postCodeStr = a.postcode || '';
                    countryStr = a.country || 'India';
                }
            }
        } catch (e) {
            console.warn("Primary OSM reverse geocode error:", e);
        }

        // 2. Secondary Reverse Geocode Fallback: BigDataCloud API
        if (!streetStr || !cityStr) {
            try {
                const bdcRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                if (bdcRes.ok) {
                    const bdcData = await bdcRes.json();
                    if (!cityStr) cityStr = bdcData.city || bdcData.locality || bdcData.principalSubdivision || '';
                    if (!countryStr) countryStr = bdcData.countryName || 'India';
                    if (!postCodeStr) postCodeStr = bdcData.postcode || '';

                    if (!streetStr && bdcData.localityInfo && Array.isArray(bdcData.localityInfo.administrative)) {
                        const adminNames = bdcData.localityInfo.administrative
                            .filter(a => a.name && a.name !== countryStr)
                            .map(a => a.name);
                        if (adminNames.length > 0) {
                            streetStr = adminNames.slice(-3).reverse().join(', ');
                        }
                    }
                }
            } catch (e) {
                console.warn("Secondary BDC reverse geocode error:", e);
            }
        }

        // Apply strict live location results
        setAddress(prev => ({
            fullName: prev.fullName || user?.name || '',
            street: streetStr || `Live Pin Location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
            city: cityStr || prev.city || '',
            postalCode: postCodeStr || prev.postalCode || '',
            country: countryStr || prev.country || 'India'
        }));

        setSelectedAddressMode('new');
        setDetectingLocation(false);
        showToast(`📍 Live Location Found (Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)} • ±${Math.round(accuracy || 10)}m)`, "success");
    };

    const handleAutoDetectLocation = () => {
        if (!navigator.geolocation) {
            showToast("Geolocation is not supported by your device/browser.", "error");
            return;
        }

        setDetectingLocation(true);
        showToast("Accessing real-time device GPS position...", "info");

        navigator.geolocation.getCurrentPosition(
            processLivePosition,
            (error) => {
                console.error("Live GPS error:", error);
                setDetectingLocation(false);
                if (error.code === error.PERMISSION_DENIED) {
                    showToast("GPS permission denied in browser settings. Please grant location access.", "error");
                } else if (error.code === error.TIMEOUT) {
                    showToast("GPS request timed out. Retrying live position...", "error");
                } else {
                    showToast("Could not retrieve live GPS location. Please check GPS connection.", "error");
                }
            },
            { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
        );
    };

    // Handle Manual Map Search & Location Pinning
    const handleSearchLocationOnMap = async (e) => {
        if (e) e.preventDefault();
        if (!mapSearchQuery.trim()) return;

        setSearchingLocation(true);
        showToast(`Searching location "${mapSearchQuery}" on Google Maps...`, "info");

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(mapSearchQuery)}&limit=1`);
            const data = await res.json();
            if (data && data.length > 0) {
                const target = data[0];
                const lat = parseFloat(target.lat);
                const lon = parseFloat(target.lon);

                setCoords({ lat, lon });
                setShowMap(true);

                const displayName = target.display_name;
                const parts = displayName.split(',').map(s => s.trim());
                const street = parts.slice(0, Math.min(2, parts.length - 2)).join(', ');
                const city = parts[parts.length - 3] || parts[parts.length - 2] || mapSearchQuery;
                const country = parts[parts.length - 1] || 'India';

                setAddress(prev => ({
                    ...prev,
                    street: street || mapSearchQuery,
                    city: city || prev.city,
                    country: country || prev.country
                }));

                setSelectedAddressMode('new');
                showToast(`🎯 Location pinned on map for "${mapSearchQuery}"!`, "success");
            } else {
                showToast("Location not found on map. Previewing general search.", "info");
            }
        } catch (err) {
            console.error("Map search error:", err);
            showToast("Search failed. Check connection.", "error");
        } finally {
            setSearchingLocation(false);
        }
    };

    // Generate random scanner reference ID on mount or when requested
    const generateNewScannerRef = () => {
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        const ref = `SCAN_${Date.now()}_${randomNum}`;
        setScannerRef(ref);
        setIsVerified(false);
        showToast("New Payment QR Scanner Generated!", "info");
    };

    useEffect(() => {
        generateNewScannerRef();
    }, []);

    const handleVerifyOnlinePayment = () => {
        setIsVerified(true);
        showToast(`Payment of $${totalPrice.toFixed(2)} verified via ${selectedApp}!`, "success");
    };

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
                    paymentId: pId,
                    saveAddress: saveAddressToProfile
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
            console.error("Order submit error:", err);
            showToast('Network error saving order. Please check backend connection.', "error");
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

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=groceva@upi&pn=Groc-eva%20Store&am=${totalPrice.toFixed(2)}&tr=${scannerRef}`;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.street}, ${address.city}, ${address.postalCode}, ${address.country}`)}`;

    const inputClass = "w-full px-4 py-3.5 bg-[#111827] border border-white/10 rounded-2xl text-white placeholder-zinc-500 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all";

    return (
        <div className="w-full max-w-7xl mx-auto space-y-8 animate-fadeIn px-2 sm:px-4 lg:px-6">
            
            {/* Header */}
            <div className="pb-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                        Order <span className="text-blue-400">Checkout</span>
                    </h1>
                    <p className="text-sm text-zinc-400 mt-1">Provide shipping address and select payment method to complete your purchase</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Secure SSL Checkout
                    </span>
                </div>
            </div>

            {/* Main Full-Width Grid */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Form & Payment Method Column (Left) */}
                <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                    
                    {/* Shipping Address Container */}
                    <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/10 space-y-6">
                        
                        {/* Section Title & Map/GPS Buttons */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/10">
                            <div>
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <span>📍 Shipping & Delivery Address</span>
                                </h3>
                                <p className="text-xs text-zinc-400 mt-0.5">Select a saved address or detect location via Google Maps</p>
                            </div>

                            {/* Direct GPS / Google Maps Action Buttons */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <button
                                    type="button"
                                    onClick={handleAutoDetectLocation}
                                    disabled={detectingLocation}
                                    className="py-2 px-3.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-extrabold hover:bg-blue-500/25 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                    <span>{detectingLocation ? '🔄 Detecting GPS...' : '📍 Auto-Detect GPS'}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowMap(!showMap)}
                                    className={`py-2 px-3.5 rounded-xl border text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                                        showMap 
                                            ? 'bg-emerald-500 text-white border-emerald-400 shadow-md' 
                                            : 'bg-white/5 border-white/10 text-zinc-300 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <span>{showMap ? '✖ Hide Map' : '🗺️ Pick on Google Map'}</span>
                                </button>
                            </div>
                        </div>

                        {/* Interactive Google Maps / Location Search Embed Box */}
                        {showMap && (
                            <div className="p-4 rounded-2xl bg-[#090e18] border border-blue-500/30 space-y-3 animate-fadeIn">
                                
                                {/* Header with Coordinates Badge & Open in App Link */}
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-extrabold text-blue-400 flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
                                            Google Maps Location Pin
                                        </span>
                                        {coords && (
                                            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                                                Lat: {coords.lat.toFixed(5)}, Lon: {coords.lon.toFixed(5)}
                                            </span>
                                        )}
                                    </div>
                                    <a
                                        href={googleMapsUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-emerald-400 font-bold hover:underline flex items-center gap-1"
                                    >
                                        <span>Open in Google Maps App ↗</span>
                                    </a>
                                </div>

                                {/* Map Address Search Input Bar */}
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        placeholder="🔍 Search street, area or landmark on map (e.g. Bandra West, Mumbai)..."
                                        value={mapSearchQuery}
                                        onChange={(e) => setMapSearchQuery(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleSearchLocationOnMap(e);
                                            }
                                        }}
                                        className="flex-1 px-3.5 py-2.5 bg-[#111827] border border-white/10 rounded-xl text-white placeholder-zinc-500 text-xs outline-none focus:border-blue-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleSearchLocationOnMap}
                                        disabled={searchingLocation}
                                        className="py-2.5 px-4 rounded-xl bg-blue-500 text-white font-extrabold text-xs hover:bg-blue-600 transition-all cursor-pointer disabled:opacity-50"
                                    >
                                        {searchingLocation ? 'Searching...' : 'Pin on Map'}
                                    </button>
                                </div>

                                {/* High Resolution Interactive Map Embed Container */}
                                <div className="w-full h-64 rounded-xl overflow-hidden border border-white/10 relative shadow-inner bg-zinc-900">
                                    {coords ? (
                                        <iframe
                                            title="Interactive Delivery Map Red Marker Pin"
                                            width="100%"
                                            height="100%"
                                            frameBorder="0"
                                            scrolling="no"
                                            marginHeight="0"
                                            marginWidth="0"
                                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lon - 0.003},${coords.lat - 0.003},${coords.lon + 0.003},${coords.lat + 0.003}&layer=mapnik&marker=${coords.lat},${coords.lon}`}
                                            className="w-full h-full"
                                        ></iframe>
                                    ) : address.street || address.city ? (
                                        <iframe
                                            title="Interactive Delivery Map Search"
                                            width="100%"
                                            height="100%"
                                            frameBorder="0"
                                            scrolling="no"
                                            marginHeight="0"
                                            marginWidth="0"
                                            src={`https://maps.google.com/maps?q=${encodeURIComponent(`${address.street}, ${address.city}, ${address.country}`)}&z=16&output=embed`}
                                            className="w-full h-full"
                                        ></iframe>
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 text-xs gap-2 p-4 text-center">
                                            <span>📍 Click "Auto-Detect GPS" or search a landmark above to pin exact location on map</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Mode Selector Tabs: Saved Addresses vs Add New Address */}
                        <div className="flex items-center gap-3 border-b border-white/10 pb-2">
                            {savedAddresses.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedAddressMode('saved')}
                                    className={`py-2 px-4 rounded-xl text-xs font-extrabold transition-all ${
                                        selectedAddressMode === 'saved'
                                            ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                                            : 'bg-white/5 text-zinc-400 hover:text-white border border-white/5'
                                    }`}
                                >
                                    <span>📋 Select Saved Address ({savedAddresses.length})</span>
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedAddressMode('new');
                                    setSelectedAddressId(null);
                                }}
                                className={`py-2 px-4 rounded-xl text-xs font-extrabold transition-all ${
                                    selectedAddressMode === 'new'
                                        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                                        : 'bg-white/5 text-zinc-400 hover:text-white border border-white/5'
                                }`}
                            >
                                <span>➕ Enter New Address</span>
                            </button>
                        </div>

                        {/* Tab 1: Saved Addresses Selector Cards */}
                        {selectedAddressMode === 'saved' && savedAddresses.length > 0 ? (
                            <div className="space-y-3 animate-fadeIn">
                                <span className="text-xs font-bold text-zinc-400 block">Choose from your saved locations:</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {savedAddresses.map((addr) => {
                                        const isSelected = selectedAddressId === addr._id;
                                        return (
                                            <div
                                                key={addr._id}
                                                onClick={() => handleSelectSavedAddress(addr)}
                                                className={`p-4 rounded-2xl cursor-pointer border transition-all duration-300 relative space-y-2 ${
                                                    isSelected
                                                        ? 'bg-blue-500/15 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.25)]'
                                                        : 'bg-white/5 border-white/10 hover:border-white/20'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-black text-blue-400 uppercase tracking-wider bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                                                        🏷️ {addr.label || 'Home'}
                                                    </span>
                                                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                                        isSelected ? 'border-blue-400 bg-blue-400' : 'border-zinc-500'
                                                    }`}>
                                                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-black"></div>}
                                                    </div>
                                                </div>

                                                <div>
                                                    <span className="text-sm font-bold text-white block">{addr.fullName || user?.name}</span>
                                                    <span className="text-xs text-zinc-300 block line-clamp-1">{addr.street}</span>
                                                    <span className="text-[11px] text-zinc-400 block">{addr.city}, {addr.postalCode} • {addr.country || 'India'}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : null}

                        {/* Address Input Form (Always displayed or when 'new' / editing) */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1.5">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    required
                                    value={address.fullName}
                                    onChange={(e) => {
                                        setSelectedAddressMode('new');
                                        setAddress({ ...address, fullName: e.target.value });
                                    }}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1.5">Street Address</label>
                                <input
                                    type="text"
                                    placeholder="123 Organic Street, Suite 4B"
                                    required
                                    value={address.street}
                                    onChange={(e) => {
                                        setSelectedAddressMode('new');
                                        setAddress({ ...address, street: e.target.value });
                                    }}
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-400 mb-1.5">City</label>
                                    <input
                                        type="text"
                                        placeholder="Mumbai / New York"
                                        required
                                        value={address.city}
                                        onChange={(e) => {
                                            setSelectedAddressMode('new');
                                            setAddress({ ...address, city: e.target.value });
                                        }}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-400 mb-1.5">Postal Code</label>
                                    <input
                                        type="text"
                                        placeholder="400001"
                                        required
                                        value={address.postalCode}
                                        onChange={(e) => {
                                            setSelectedAddressMode('new');
                                            setAddress({ ...address, postalCode: e.target.value });
                                        }}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-400 mb-1.5">Country</label>
                                <input
                                    type="text"
                                    placeholder="India"
                                    required
                                    value={address.country}
                                    onChange={(e) => {
                                        setSelectedAddressMode('new');
                                        setAddress({ ...address, country: e.target.value });
                                    }}
                                    className={inputClass}
                                />
                            </div>

                            {/* Save Address to Profile Checkbox */}
                            <div className="flex items-center gap-2 pt-1">
                                <input
                                    type="checkbox"
                                    id="saveAddressCheck"
                                    checked={saveAddressToProfile}
                                    onChange={(e) => setSaveAddressToProfile(e.target.checked)}
                                    className="w-4 h-4 rounded border-white/20 bg-[#111827] text-blue-500 focus:ring-blue-400 cursor-pointer"
                                />
                                <label htmlFor="saveAddressCheck" className="text-xs text-zinc-300 font-semibold cursor-pointer select-none">
                                    Save this address to my account profile for future 1-click checkout
                                </label>
                            </div>
                        </div>

                    </div>

                    {/* Payment Method Selector */}
                    <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/10 space-y-6">
                        <div className="flex justify-between items-center flex-wrap gap-2">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <span>💳 Select Payment Method</span>
                            </h3>
                            <span className="text-xs font-extrabold text-blue-400 uppercase tracking-wider bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                                256-Bit Encrypted
                            </span>
                        </div>

                        {/* Payment Options Radio Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            
                            {/* Online Payment Card */}
                            <div 
                                onClick={() => setPaymentMethod('Online')}
                                className={`p-5 rounded-2xl cursor-pointer border transition-all duration-300 flex flex-col justify-between gap-3 ${
                                    paymentMethod === 'Online'
                                        ? 'bg-blue-500/15 border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.25)]'
                                        : 'bg-white/5 border-white/10 hover:border-white/20'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-2xl font-bold border border-blue-500/30">
                                            📱
                                        </div>
                                        <div>
                                            <span className="text-sm font-extrabold text-white block">Online Payment</span>
                                            <span className="text-[11px] text-zinc-400">UPI / QR Scanner / GPay / Paytm / Cards</span>
                                        </div>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                        paymentMethod === 'Online' ? 'border-blue-400 bg-blue-400' : 'border-zinc-500'
                                    }`}>
                                        {paymentMethod === 'Online' && <div className="w-2 h-2 rounded-full bg-black"></div>}
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Instant QR Scanner Confirmation</span>
                            </div>

                            {/* Cash on Delivery Card */}
                            <div 
                                onClick={() => setPaymentMethod('Cash on Delivery')}
                                className={`p-5 rounded-2xl cursor-pointer border transition-all duration-300 flex flex-col justify-between gap-3 ${
                                    paymentMethod === 'Cash on Delivery'
                                        ? 'bg-emerald-500/15 border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.25)]'
                                        : 'bg-white/5 border-white/10 hover:border-white/20'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl font-bold border border-emerald-500/30">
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
                                            <span className="text-blue-400">📲 Live Payment QR Scanner</span>
                                        </h4>
                                        <p className="text-xs text-zinc-400">Scan QR using Google Pay, PhonePe, Paytm, BHIM UPI or Banking App</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={generateNewScannerRef}
                                        className="py-2 px-3.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold hover:bg-blue-500/20 transition-all flex items-center gap-1.5"
                                    >
                                        <span>🔄 Refresh QR Code</span>
                                    </button>
                                </div>

                                {/* Supported Apps Selector */}
                                <div className="space-y-2">
                                    <span className="text-xs font-bold text-zinc-400 block">Select App / Payment Mode:</span>
                                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                                        {['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI', 'Card / NetBanking'].map((app) => (
                                            <button
                                                key={app}
                                                type="button"
                                                onClick={() => setSelectedApp(app)}
                                                className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                                    selectedApp === app
                                                        ? 'bg-blue-500 text-white shadow-md'
                                                        : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
                                                }`}
                                            >
                                                {app}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Scanner Display Box */}
                                <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-2xl bg-[#0d1526] border border-white/10">
                                    
                                    {/* QR Code Container with Scanner Laser Beam Animation */}
                                    <div className="relative w-48 h-48 p-3 rounded-2xl bg-white flex flex-col items-center justify-center shadow-2xl overflow-hidden border-2 border-blue-400 shrink-0">
                                        
                                        {/* Scanner Corner Crosshairs */}
                                        <div className="absolute top-1 left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-blue-600"></div>
                                        <div className="absolute top-1 right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-blue-600"></div>
                                        <div className="absolute bottom-1 left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-blue-600"></div>
                                        <div className="absolute bottom-1 right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-blue-600"></div>
                                        
                                        {/* Animated Laser Scanning Beam */}
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_#10b981] animate-pulse"></div>

                                        <img 
                                            src={qrCodeUrl} 
                                            alt="Online Payment Scanner" 
                                            className="w-full h-full object-contain"
                                        />
                                    </div>

                                    {/* Scanner Reference & Instructions */}
                                    <div className="space-y-3 flex-1 text-center sm:text-left">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                                            {isVerified ? '✓ Payment Verified' : `Scanner Active • ${selectedApp}`}
                                        </div>
                                        <div>
                                            <span className="text-xs text-zinc-400 block font-mono">Ref ID: {scannerRef}</span>
                                            <span className="text-3xl font-black text-white">
                                                ${totalPrice.toFixed(2)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            Scan using your mobile app or click below to simulate instant online verification.
                                        </p>
                                        {!isVerified && (
                                            <button
                                                type="button"
                                                onClick={handleVerifyOnlinePayment}
                                                className="py-2 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30 transition-all inline-flex items-center gap-1.5"
                                            >
                                                <span>✓ Simulate Instant Scanner Verification</span>
                                            </button>
                                        )}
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
                                    Your order will be confirmed immediately upon submission. You can pay cash or scan the delivery agent's mobile scanner when the items arrive at your doorstep.
                                </p>
                            </div>
                        )}

                        {/* Submit Action Button */}
                        <div className="pt-4 border-t border-white/10 flex justify-end">
                            <button
                                type="submit"
                                disabled={submitting}
                                className={`w-full sm:w-auto font-black text-base py-4 px-10 rounded-2xl shadow-xl transition-all duration-300 cursor-pointer ${
                                    paymentMethod === 'Online'
                                        ? 'blue-button text-white shadow-blue-500/25'
                                        : 'bg-linear-to-r from-emerald-600 to-teal-500 text-white hover:brightness-110 shadow-emerald-500/25'
                                } disabled:opacity-60`}
                            >
                                {submitting 
                                    ? 'Processing Order...' 
                                    : paymentMethod === 'Online'
                                        ? `Pay $${totalPrice.toFixed(2)} & Complete Order`
                                        : `Place Cash on Delivery Order ($${totalPrice.toFixed(2)})`
                                }
                            </button>
                        </div>
                    </div>

                </div>

                {/* Order Summary & Items Column (Right) */}
                <div className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-24">
                    <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/10 space-y-5">
                        <h3 className="font-extrabold text-white text-lg pb-3 border-b border-white/10 flex justify-between items-center">
                            <span>Order Summary</span>
                            <span className="text-xs font-extrabold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full">
                                {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'}
                            </span>
                        </h3>

                        {/* Scrollable Items List */}
                        <div className="space-y-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                            {cartItems.map((item) => (
                                <div key={item.productId} className="flex justify-between items-center text-xs p-2 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <img 
                                            src={getImageUrl(item.imageUrl)} 
                                            alt={item.name} 
                                            className="w-10 h-10 rounded-lg object-cover bg-zinc-800 border border-white/5" 
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";
                                            }}
                                        />
                                        <div>
                                            <span className="text-zinc-200 font-bold block line-clamp-1">{item.name}</span>
                                            <span className="text-zinc-400 text-[11px]">Qty: {item.qty} × ${(Number(item.price) || 0).toFixed(2)}</span>
                                        </div>
                                    </div>
                                    <span className="text-blue-400 font-extrabold">${((Number(item.price) || 0) * (Number(item.qty) || 1)).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        {/* Price Breakdown */}
                        <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs">
                            <div className="flex justify-between text-zinc-400">
                                <span>Items Subtotal</span>
                                <span className="text-white font-bold">${totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                                <span>Express Grocery Shipping</span>
                                <span className="text-emerald-400 font-bold uppercase tracking-wider">FREE</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                                <span>Selected Payment</span>
                                <span className="text-white font-semibold">{paymentMethod}</span>
                            </div>
                            <div className="flex justify-between text-base font-extrabold text-white pt-3 border-t border-white/10">
                                <span>Total Amount</span>
                                <span className="text-blue-400 font-black text-xl">${totalPrice.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </form>
        </div>
    );
};

export default Checkout;
