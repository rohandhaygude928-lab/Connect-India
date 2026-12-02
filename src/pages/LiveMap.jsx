import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png' });

export default function LiveMap() {
  const places = [
    [25.5941,85.1376,'Emergency request','Patna'],[26.1520,87.2580,'Flood response','Purnia'],
    [24.7969,85.0011,'Hospital','Gaya'],[26.3537,86.0717,'NGO team','Madhubani'],
    [25.1342,85.3936,'Rescue team','Nalanda'],
  ];
  return (
    <div className="map-page">
      <div className="map-toolbar"><div><h1>Live Response Map</h1><p>Search requests, organizations and rescue resources.</p></div><div className="map-filters"><select><option>All emergency types</option><option>Flood</option><option>Medical</option><option>Rescue</option></select><button>Search location</button></div></div>
      <div className="leaflet-shell"><MapContainer center={[25.5,85.9]} zoom={7} scrollWheelZoom>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {places.map(([lat,lng,title,place]) => <Marker position={[lat,lng]} key={place}><Popup><strong>{title}</strong><br />{place}</Popup></Marker>)}
      </MapContainer></div>
    </div>
  );
}
