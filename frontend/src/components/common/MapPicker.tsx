import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix lỗi icon mặc định của Leaflet bị mất hình
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapPickerProps {
  lat: number;
  lng: number;
  radius: number;
  onChange: (lat: number, lng: number) => void;
}

export const MapPicker = ({ lat, lng, radius, onChange }: MapPickerProps) => {
  // Sự kiện Click bản đồ
  const MapEvents = () => {
    useMapEvents({
      click(e) {
        onChange(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  return (
    <div className="h-[300px] w-full rounded-[2rem] overflow-hidden border-4 border-white dark:border-slate-800 shadow-inner relative z-0">
      <MapContainer 
        center={[lat || 21.0285, lng || 105.8542]} 
        zoom={15} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapEvents />
        
        {lat !== 0 && (
          <>
            <Marker position={[lat, lng]} icon={icon} />
            <Circle 
              center={[lat, lng]} 
              radius={radius} 
              pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.2 }} 
            />
          </>
        )}
      </MapContainer>
      
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 dark:bg-slate-900/90 px-3 py-1.5 rounded-xl text-[10px] font-bold text-slate-500 shadow-sm backdrop-blur-md">
        Mẹo: Click vào bản đồ để cắm mốc tọa độ
      </div>
    </div>
  );
};