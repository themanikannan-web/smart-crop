import React, { useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { Language } from '../types';

declare global {
  interface Window {
    L: any;
  }
}

interface MapPickerProps {
  initialLat?: number;
  initialLng?: number;
  onConfirm: (lat: number, lng: number, address: string) => void;
  onCancel: () => void;
  language: Language;
}

const translations = {
  en: {
    title: "Choose Location",
    instruction: "Drag the marker to your farm's exact location.",
    confirm: "Confirm Location",
    cancel: "Cancel",
    loading: "Finding address...",
    detecting: "Detecting current location..."
  },
  ta: {
    title: "இடத்தை தேர்வு செய்யவும்",
    instruction: "குறிப்பானை உங்கள் பண்ணை இருக்கும் இடத்திற்கு நகர்த்தவும்.",
    confirm: "இடத்தை உறுதி செய்க",
    cancel: "ரத்து செய்க",
    loading: "முகவரியைத் தேடுகிறது...",
    detecting: "தற்போதைய இடத்தைக் கண்டறிகிறது..."
  }
};

export const MapPicker: React.FC<MapPickerProps> = ({ 
  initialLat, 
  initialLng, 
  onConfirm, 
  onCancel, 
  language 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  
  const [address, setAddress] = useState<string>("");
  const [currentLat, setCurrentLat] = useState<number>(initialLat || 20.5937); // Default to India center
  const [currentLng, setCurrentLng] = useState<number>(initialLng || 78.9629);
  const [loadingAddress, setLoadingAddress] = useState<boolean>(false);

  const t = translations[language];

  // Function to fetch address from Nominatim
  const fetchAddress = async (lat: number, lng: number) => {
    setLoadingAddress(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      if (data && data.address) {
        const addr = data.address;
        const place = addr.village || addr.town || addr.city || addr.hamlet || addr.suburb || '';
        const district = addr.county || addr.state_district || '';
        const state = addr.state || '';
        const country = addr.country || '';
        
        const parts = [place, district, state, country].filter(p => p && p.trim() !== '');
        setAddress(parts.join(', '));
      } else {
        setAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      setAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    } finally {
      setLoadingAddress(false);
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || !window.L) return;

    // Initialize Map
    const map = window.L.map(mapContainerRef.current).setView([currentLat, currentLng], 13);
    mapInstanceRef.current = map;

    // Add Tile Layer (OpenStreetMap)
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Fix Marker Icon issues in Leaflet
    const icon = window.L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });

    // Add Draggable Marker
    const marker = window.L.marker([currentLat, currentLng], {
      draggable: true,
      icon: icon
    }).addTo(map);
    markerRef.current = marker;

    // Fetch initial address if coordinates provided
    if (initialLat && initialLng) {
       fetchAddress(initialLat, initialLng);
    } else {
        // Try to locate user if no initial coords
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(pos => {
                const { latitude, longitude } = pos.coords;
                map.setView([latitude, longitude], 15);
                marker.setLatLng([latitude, longitude]);
                setCurrentLat(latitude);
                setCurrentLng(longitude);
                fetchAddress(latitude, longitude);
            });
        }
    }

    // Event Listeners
    marker.on('dragend', function (event: any) {
      const position = marker.getLatLng();
      setCurrentLat(position.lat);
      setCurrentLng(position.lng);
      fetchAddress(position.lat, position.lng);
    });

    map.on('click', function(e: any) {
        marker.setLatLng(e.latlng);
        setCurrentLat(e.latlng.lat);
        setCurrentLng(e.latlng.lng);
        fetchAddress(e.latlng.lat, e.latlng.lng);
    });

    // Cleanup
    return () => {
      map.remove();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl h-[80vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white z-10">
            <div>
                <h3 className="text-lg font-bold text-gray-900">{t.title}</h3>
                <p className="text-xs text-gray-500">{t.instruction}</p>
            </div>
            <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
        </div>

        {/* Map Container */}
        <div ref={mapContainerRef} className="flex-1 w-full bg-gray-100 relative z-0" />

        {/* Footer / Controls */}
        <div className="p-4 bg-white border-t border-gray-100 z-10">
            <div className="mb-4">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    {t.loading ? t.loading : "Selected Address / தேர்ந்தெடுக்க முகவரி"}
                </label>
                <div className="p-3 bg-brand-50 rounded-xl border border-brand-100 text-brand-900 font-medium text-sm min-h-[48px] flex items-center">
                    {loadingAddress ? (
                        <span className="flex items-center gap-2">
                            <svg className="animate-spin h-4 w-4 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            {t.loading}
                        </span>
                    ) : (
                        address || "Drag marker to select / குறிப்பானை நகர்த்தவும்"
                    )}
                </div>
            </div>
            <div className="flex gap-3">
                <Button variant="secondary" onClick={onCancel} className="flex-1">
                    {t.cancel}
                </Button>
                <Button 
                    variant="primary" 
                    onClick={() => onConfirm(currentLat, currentLng, address)} 
                    className="flex-1"
                    disabled={loadingAddress || !address}
                >
                    {t.confirm}
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};