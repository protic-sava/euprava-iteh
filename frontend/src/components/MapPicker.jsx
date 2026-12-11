import { useEffect } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';

export const DEFAULT_CENTER = [44.8125, 20.4612];

export const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) });
    },
  });
  return null;
}

function Recenter({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.panTo([position.lat, position.lng]);
  }, [map, position]);
  return null;
}

export default function MapPicker({ value, onChange, height = 'h-80' }) {
  const locate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) =>
      onChange({ lat: Number(pos.coords.latitude.toFixed(6)), lng: Number(pos.coords.longitude.toFixed(6)) }),
    );
  };

  return (
    <div>
      <div className={`${height} overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700`}>
        <MapContainer
          center={value ? [value.lat, value.lng] : DEFAULT_CENTER}
          zoom={13}
          className="h-full w-full"
          scrollWheelZoom
        >
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
          <ClickHandler onChange={onChange} />
          <Recenter position={value} />
          {value && (
            <CircleMarker
              center={[value.lat, value.lng]}
              radius={10}
              pathOptions={{ color: '#1d54f1', fillColor: '#3373fc', fillOpacity: 0.6, weight: 3 }}
            />
          )}
        </MapContainer>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {value ? `Izabrana lokacija: ${value.lat}, ${value.lng}` : 'Kliknite na mapu da označite mesto problema.'}
        </span>
        <button type="button" onClick={locate} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
          Koristi moju lokaciju
        </button>
      </div>
    </div>
  );
}
