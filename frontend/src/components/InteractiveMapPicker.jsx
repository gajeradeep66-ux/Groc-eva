import React, { useEffect, useRef, useState } from 'react';

const InteractiveMapPicker = ({ initialCoords, onLocationSelect }) => {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markerInstanceRef = useRef(null);
    const [leafletLoaded, setLeafletLoaded] = useState(false);

    const defaultLat = initialCoords?.lat || 19.0760;
    const defaultLon = initialCoords?.lon || 72.8777;

    // Load Leaflet CSS and JS dynamically
    useEffect(() => {
        if (window.L) {
            setLeafletLoaded(true);
            return;
        }

        // Add Leaflet CSS
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);

        // Add Leaflet JS
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
            setLeafletLoaded(true);
        };
        document.body.appendChild(script);

        return () => {
            // Keep Leaflet in memory once loaded
        };
    }, []);

    // Initialize Map and Marker once Leaflet is loaded
    useEffect(() => {
        if (!leafletLoaded || !mapContainerRef.current) return;

        const L = window.L;
        if (!L) return;

        // Cleanup existing map if re-initializing
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }

        // Custom Red Marker Icon
        const redIcon = L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });

        // Initialize Map
        const map = L.map(mapContainerRef.current).setView([defaultLat, defaultLon], 16);
        mapInstanceRef.current = map;

        // Add OpenStreetMap Tile Layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        // Add Draggable Marker
        const marker = L.marker([defaultLat, defaultLon], {
            icon: redIcon,
            draggable: true
        }).addTo(map);
        markerInstanceRef.current = marker;

        marker.bindPopup("📍 Drag pin or click map to set delivery spot").openPopup();

        // Map Click Event -> Move marker & trigger callback
        map.on('click', (e) => {
            const { lat, lng } = e.latlng;
            marker.setLatLng([lat, lng]);
            marker.bindPopup(`📍 Spot selected: ${lat.toFixed(4)}, ${lng.toFixed(4)}`).openPopup();
            if (onLocationSelect) {
                onLocationSelect(lat, lng);
            }
        });

        // Marker Drag End Event -> Trigger callback
        marker.on('dragend', (e) => {
            const latLng = marker.getLatLng();
            const { lat, lng } = latLng;
            marker.bindPopup(`📍 Spot selected: ${lat.toFixed(4)}, ${lng.toFixed(4)}`).openPopup();
            if (onLocationSelect) {
                onLocationSelect(lat, lng);
            }
        });

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [leafletLoaded]);

    // Update map view & marker position if initialCoords change externally
    useEffect(() => {
        if (mapInstanceRef.current && markerInstanceRef.current && initialCoords) {
            const { lat, lon } = initialCoords;
            mapInstanceRef.current.setView([lat, lon], 16);
            markerInstanceRef.current.setLatLng([lat, lon]);
        }
    }, [initialCoords]);

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center text-xs text-zinc-300">
                <span className="font-extrabold text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    🎯 Click anywhere on map or drag the pin to pick exact address
                </span>
                <span className="text-[11px] text-zinc-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                    Live Location Marker Active
                </span>
            </div>

            <div className="w-full h-72 rounded-2xl overflow-hidden border-2 border-blue-500/40 relative shadow-2xl bg-zinc-900">
                {!leafletLoaded && (
                    <div className="w-full h-full flex flex-col items-center justify-center text-blue-400 text-xs font-bold gap-2 animate-pulse">
                        <span>🗺️ Loading Interactive Location Map...</span>
                    </div>
                )}
                <div ref={mapContainerRef} className="w-full h-full" style={{ zIndex: 1 }} />
            </div>
        </div>
    );
};

export default InteractiveMapPicker;
