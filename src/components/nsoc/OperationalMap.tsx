import { useState, useEffect, useRef } from 'react';
import { Layers, Plus } from 'lucide-react';
import { israelCities } from '@/lib/mock-data';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface CustomMarker {
  id: string;
  position: [number, number];
  note: string;
}

interface OperationalMapProps {
  focusPoint?: { coords: [number, number]; label: string } | null;
}

const OperationalMap = ({ focusPoint }: OperationalMapProps) => {
  const [customMarkers, setCustomMarkers] = useState<CustomMarker[]>([]);
  const [showCities, setShowCities] = useState(true);
  const [addMode, setAddMode] = useState(false);
  const [pendingNote, setPendingNote] = useState('');
  const [pendingPos, setPendingPos] = useState<[number, number] | null>(null);
  
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const cityMarkersRef = useRef<L.CircleMarker[]>([]);
  const customLeafletMarkersRef = useRef<L.Marker[]>([]);
  const focusMarkerRef = useRef<L.CircleMarker | null>(null);
  const addModeRef = useRef(false);

  // Keep addModeRef in sync
  useEffect(() => {
    addModeRef.current = addMode;
  }, [addMode]);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    
    const center: [number, number] = focusPoint ? focusPoint.coords : [31.5, 35.0];
    const zoom = focusPoint ? 12 : 7.5;

    const map = L.map(mapContainerRef.current, {
      center,
      zoom,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!addModeRef.current) return;
      setPendingPos([e.latlng.lat, e.latlng.lng]);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update focus point
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusPoint) return;

    if (focusMarkerRef.current) {
      focusMarkerRef.current.remove();
    }

    map.setView(focusPoint.coords, 12);
    const marker = L.circleMarker(focusPoint.coords, {
      radius: 10,
      color: '#ffd700',
      fillColor: '#ffd700',
      fillOpacity: 0.5,
      weight: 2,
    }).addTo(map);
    marker.bindPopup(`<span class="text-sm font-bold">${focusPoint.label}</span>`).openPopup();
    focusMarkerRef.current = marker;
  }, [focusPoint]);

  // Update city markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    cityMarkersRef.current.forEach(m => m.remove());
    cityMarkersRef.current = [];

    if (showCities) {
      israelCities.forEach(city => {
        const marker = L.circleMarker(city.coords, {
          radius: 4,
          color: '#00d4ff',
          fillColor: '#00d4ff',
          fillOpacity: 0.3,
          weight: 1,
        }).addTo(map);
        marker.bindTooltip(city.name, { direction: 'top', className: 'nsoc-leaflet-tooltip' });
        cityMarkersRef.current.push(marker);
      });
    }
  }, [showCities]);

  // Update custom markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    customLeafletMarkersRef.current.forEach(m => m.remove());
    customLeafletMarkersRef.current = [];

    customMarkers.forEach(m => {
      const marker = L.marker(m.position).addTo(map);
      marker.bindPopup(`<span class="text-sm">${m.note}</span>`);
      customLeafletMarkersRef.current.push(marker);
    });
  }, [customMarkers]);

  const confirmMarker = () => {
    if (!pendingPos) return;
    setCustomMarkers(prev => [...prev, {
      id: `m-${Date.now()}`,
      position: pendingPos,
      note: pendingNote || 'סימון ידני',
    }]);
    setPendingPos(null);
    setPendingNote('');
    setAddMode(false);
  };

  return (
    <div className="h-full relative">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button onClick={() => setAddMode(!addMode)}
          className={`nsoc-panel p-2 flex items-center gap-2 text-xs ${addMode ? 'border-primary text-primary' : 'text-muted-foreground'}`}>
          <Plus className="w-4 h-4" /> {addMode ? 'לחץ על המפה' : 'הוסף סימון'}
        </button>
        <button onClick={() => setShowCities(s => !s)}
          className="nsoc-panel p-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Layers className="w-4 h-4" /> ערים {showCities ? '✓' : ''}
        </button>
      </div>

      {/* Pending marker dialog */}
      {pendingPos && (
        <div className="absolute top-4 left-4 z-[1000] nsoc-panel p-3 w-64" dir="rtl">
          <p className="text-xs text-muted-foreground mb-2">הוסף הערה לסימון:</p>
          <input value={pendingNote} onChange={(e) => setPendingNote(e.target.value)}
            placeholder="הערה..." className="nsoc-glow-input w-full text-xs mb-2" />
          <div className="flex gap-2">
            <button onClick={confirmMarker} className="nsoc-btn-primary px-3 py-1 text-xs">אישור</button>
            <button onClick={() => { setPendingPos(null); setAddMode(false); }}
              className="px-3 py-1 text-xs text-muted-foreground">ביטול</button>
          </div>
        </div>
      )}

      <div ref={mapContainerRef} className="h-full w-full" />
    </div>
  );
};

export default OperationalMap;
