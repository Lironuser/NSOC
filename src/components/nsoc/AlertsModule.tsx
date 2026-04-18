import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Wind, Thermometer, Clock, Filter, X, Droplets, Eye, Gauge } from 'lucide-react';
import { israelCities } from '@/lib/mock-data';
import { supabase } from '@/integrations/supabase/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';


interface Alert {
  id: string;
  data: string[];
  title: string;
  timestamp: Date;
}

interface WeatherData {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
}

const [selectedCityWeather, setSelectedCityWeather] = useState<CityWeather | null>(null);
const [loadingWeather, setLoadingWeather] = useState(false);

interface CityWeather {
  city: string;
  coords: [number, number];
  temperature: number;
  windspeed: number;
  winddirection: number;
  humidity: number;
  precipitation: number;
  weathercode: number;
  status: 'good' | 'warning' | 'severe';
}

const getWeatherStatus = (temp: number, wind: number, precipitation: number): 'good' | 'warning' | 'severe' => {
  // Severe: temp > 38 או < 2, רוח > 60, גשם כבד > 10
  if (temp > 38 || temp < 2 || wind > 60 || precipitation > 10) return 'severe';
  // Warning: temp > 33 או < 8, רוח > 35, גשם > 3
  if (temp > 33 || temp < 8 || wind > 35 || precipitation > 3) return 'warning';
  return 'good';
};

const getStatusColor = (status: 'good' | 'warning' | 'severe') => {
  if (status === 'severe') return '#ff4444';
  if (status === 'warning') return '#ffa500';
  return '#22c55e';
};

const fetchCityWeather = async (city: { name: string; coords: [number, number] }) => {
  setLoadingWeather(true);
  try {
    const [lat, lon] = city.coords;
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_direction_10m,weather_code`
    );
    const data = await res.json();
    const c = data.current;
    const status = getWeatherStatus(c.temperature_2m, c.wind_speed_10m, c.precipitation);
    setSelectedCityWeather({
      city: city.name,
      coords: city.coords,
      temperature: c.temperature_2m,
      windspeed: c.wind_speed_10m,
      winddirection: c.wind_direction_10m,
      humidity: c.relative_humidity_2m,
      precipitation: c.precipitation,
      weathercode: c.weather_code,
      status,
    });
  } catch (e) {
    console.error('City weather error:', e);
  } finally {
    setLoadingWeather(false);
  }
};

const AlertsModule = () => {
  const [alertHistory, setAlertHistory] = useState<Alert[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [newAlertBanner, setNewAlertBanner] = useState<Alert | null>(null);
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const alertIdCounter = useRef(0);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const lastAlertHash = useRef<string>('');

// Invisible click zones for every city + red markers ONLY for active alerts
useEffect(() => {
  const map = mapRef.current;
  if (!map) return;

  const alertCities = new Set(alertHistory.flatMap(a => a.data));
  const layers: L.Layer[] = [];

  israelCities.forEach(city => {
    // Invisible click target on every city
    const clickZone = L.circleMarker(city.coords, {
      radius: 14,
      color: 'transparent',
      fillColor: '#ffffff',
      fillOpacity: 0,
      weight: 0,
    }).addTo(map);
    clickZone.on('click', () => fetchCityWeather(city));
    clickZone.on('mouseover', () => clickZone.setStyle({ fillOpacity: 0.1 }));
    clickZone.on('mouseout', () => clickZone.setStyle({ fillOpacity: 0 }));
    layers.push(clickZone);

    // Red pulse marker only for active alert cities
    if (alertCities.has(city.name)) {
      const alertMarker = L.circleMarker(city.coords, {
        radius: 10,
        color: '#ff4444',
        fillColor: '#ff4444',
        fillOpacity: 0.7,
        weight: 2,
      }).addTo(map);
      alertMarker.bindTooltip(
        `<span dir="rtl">${city.name}</span> 🔴`,
        { permanent: true, direction: 'top', className: 'nsoc-leaflet-tooltip' }
      );
      layers.push(alertMarker);
    }
  });

  // Selected city weather marker (green/orange/red based on weather)
  if (selectedCityWeather) {
    const color = getStatusColor(selectedCityWeather.status);
    const weatherMarker = L.circleMarker(selectedCityWeather.coords, {
      radius: 12,
      color,
      fillColor: color,
      fillOpacity: 0.8,
      weight: 2,
    }).addTo(map);
    weatherMarker.bindTooltip(
      `<span dir="rtl">${selectedCityWeather.city}</span>`,
      { permanent: true, direction: 'top', className: 'nsoc-leaflet-tooltip' }
    );
    layers.push(weatherMarker);
  }

  return () => {
    layers.forEach(l => l.remove());
  };
}, [alertHistory, selectedCityWeather]);

}, [alertHistory];


  // Update map markers — only alert cities in red
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const alertCities = new Set(alertHistory.flatMap(a => a.data));
    const markers: L.CircleMarker[] = [];

    israelCities.forEach(city => {
      if (!alertCities.has(city.name)) return; // Only show alert cities
      const marker = L.circleMarker(city.coords, {
        radius: 10,
        color: '#ff4444',
        fillColor: '#ff4444',
        fillOpacity: 0.7,
        weight: 2,
      }).addTo(map);

      marker.bindTooltip(
        `<span dir="rtl">${city.name}</span> <span style="color:#ff4444">🔴</span>`,
        { permanent: true, direction: 'top', className: 'nsoc-leaflet-tooltip' }
      );
      markers.push(marker);
    });

    return () => {
      markers.forEach(m => m.remove());
    };
  }, [alertHistory]);

  // Fetch weather
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=31.77&longitude=35.21&current_weather=true');
        const data = await res.json();
        setWeather(data.current_weather);
      } catch (e) {
        console.error('Weather fetch error:', e);
      }
    };
    fetchWeather();
    const interval = setInterval(fetchWeather, 300000);
    return () => clearInterval(interval);
  }, []);

  // Poll alerts via edge function
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('oref-alerts');
        if (error) throw error;

        if (data && data.data && data.data.length > 0) {
          const hash = JSON.stringify(data.data);
          if (hash === lastAlertHash.current) return;
          lastAlertHash.current = hash;

          const newAlert: Alert = {
            id: `alert-${++alertIdCounter.current}`,
            data: data.data,
            title: data.title || 'צבע אדום',
            timestamp: new Date(),
          };
          setAlertHistory(prev => [newAlert, ...prev].slice(0, 50));
          setNewAlertBanner(newAlert);
          setTimeout(() => setNewAlertBanner(null), 8000);
        }
      } catch (e) {
        // Edge function may not be deployed yet — use demo data
      }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  {selectedCityWeather && (
  <div className="absolute top-4 left-4 nsoc-panel p-4 z-[1000] w-72" dir="rtl">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-bold text-foreground">{selectedCityWeather.city}</h3>
      <button onClick={() => setSelectedCityWeather(null)} className="text-muted-foreground hover:text-foreground">
        <X className="w-4 h-4" />
      </button>
    </div>
    <div className={`text-xs font-bold mb-3 px-2 py-1 rounded inline-block ${
      selectedCityWeather.status === 'severe' ? 'bg-nsoc-red/20 text-nsoc-red' :
      selectedCityWeather.status === 'warning' ? 'bg-nsoc-gold/20 text-nsoc-gold' :
      'bg-green-500/20 text-green-500'
    }`}>
      {selectedCityWeather.status === 'severe' ? '⚠ מזג אוויר קיצוני מאוד' :
       selectedCityWeather.status === 'warning' ? '⚠ מזג אוויר קצת קיצוני' :
       '✓ הכל תקין'}
    </div>
    <div className="space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Thermometer className="w-3 h-3 text-nsoc-gold" /><span>טמפרטורה</span></div>
        <span className="font-bold">{selectedCityWeather.temperature}°C</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Wind className="w-3 h-3 text-primary" /><span>רוח</span></div>
        <span className="font-bold">{selectedCityWeather.windspeed} km/h</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Droplets className="w-3 h-3 text-primary" /><span>לחות</span></div>
        <span className="font-bold">{selectedCityWeather.humidity}%</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Gauge className="w-3 h-3 text-primary" /><span>משקעים</span></div>
        <span className="font-bold">{selectedCityWeather.precipitation} mm</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Eye className="w-3 h-3 text-primary" /><span>כיוון רוח</span></div>
        <span className="font-bold">{selectedCityWeather.winddirection}°</span>
      </div>
    </div>
  </div>
)}
{loadingWeather && (
  <div className="absolute top-4 left-4 nsoc-panel p-3 z-[1000] text-xs" dir="rtl">
    טוען נתוני מזג אוויר...
  </div>
)}


  // // Demo alerts on first load
  // useEffect(() => {
  //   if (alertHistory.length === 0) {
  //     const demoAlerts: Alert[] = [
  //       { id: 'demo-1', data: ['שדרות', 'אשקלון'], title: 'צבע אדום', timestamp: new Date(Date.now() - 120000) },
  //       { id: 'demo-2', data: ['קריית שמונה'], title: 'חדירת כלי טיס עוין', timestamp: new Date(Date.now() - 300000) },
  //       { id: 'demo-3', data: ['באר שבע'], title: 'צבע אדום', timestamp: new Date(Date.now() - 600000) },
  //       { id: 'demo-4', data: ['חיפה', 'עכו'], title: 'צבע אדום', timestamp: new Date(Date.now() - 900000) },
  //       { id: 'demo-5', data: ['תל אביב', 'ראשון לציון', 'חולון'], title: 'צבע אדום', timestamp: new Date(Date.now() - 1500000) },
  //     ];
  //     setAlertHistory(demoAlerts);
  //   }
  // }, []);

  return (
    <div className="flex flex-col h-full">
      {newAlertBanner && (
        <div className="bg-nsoc-red/90 text-destructive-foreground px-4 py-2 flex items-center gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5 blink" />
          <span className="font-bold">🚨 {newAlertBanner.title}</span>
          <span dir="rtl">{newAlertBanner.data.join(', ')}</span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="w-[60%] relative">
          <div ref={mapContainerRef} className="h-full w-full" />
          {weather && (
            <div className="absolute bottom-4 left-4 nsoc-panel p-3 text-xs z-[1000]">
              <div className="flex items-center gap-2 mb-1">
                <Thermometer className="w-3 h-3 text-nsoc-gold" />
                <span>{weather.temperature}°C</span>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="w-3 h-3 text-primary" />
                <span>{weather.windspeed} km/h</span>
                {weather.windspeed > 60 && (
                  <span className="text-nsoc-gold font-bold">⚠ רוח חזקה</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-[40%] border-l border-border flex flex-col">
          <div className="p-3 border-b border-border flex items-center gap-2" dir="rtl">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="bg-muted text-foreground text-xs rounded px-2 py-1 border border-border"
            >
              <option value="all">כל האזורים</option>
              <option value="צפון">צפון</option>
              <option value="מרכז">מרכז</option>
              <option value="דרום">דרום</option>
              <option value="ירושלים">ירושלים</option>
            </select>
            <span className="text-xs text-muted-foreground mr-auto">{alertHistory.length} התראות</span>
          </div>

          <div className="flex-1 overflow-y-auto nsoc-scrollbar p-3 space-y-2">
            {alertHistory.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">אין התראות פעילות</p>
              </div>
            ) : (
              alertHistory.map(alert => (
                <div key={alert.id} className="nsoc-alert-card" dir="rtl">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-nsoc-red pulse-ring" />
                      <span className="text-sm font-bold text-nsoc-red">{alert.title}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {alert.timestamp.toLocaleTimeString('he-IL', { hour12: false })}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {alert.data.map((loc, i) => (
                      <span key={i} className="bg-nsoc-red/20 text-nsoc-red text-xs px-2 py-0.5 rounded">
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsModule;
