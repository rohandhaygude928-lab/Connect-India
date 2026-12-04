import { useEffect, useMemo, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import LiveLocationControl from '../components/LiveLocationControl.jsx';
import { StateSelect } from '../components/StateFields.jsx';
import { useCommunity } from '../context/community.js';

const INDIA_CENTER = [22.5937, 78.9629];
const INDIA_DEFAULT_ZOOM = 5;
const INDIA_BOUNDS = L.latLngBounds([6, 67.5], [37.5, 98]);

function isWithinIndia(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  return Number.isFinite(lat)
    && Number.isFinite(lng)
    && lat >= 6
    && lat <= 37.5
    && lng >= 67.5
    && lng <= 98;
}

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png' });

function FitMapToPlaces({ places, liveLocation, fitToFilteredPlaces }) {
  const map = useMap();
  useEffect(() => {
    if (liveLocation && isWithinIndia(liveLocation.latitude, liveLocation.longitude)) {
      map.flyTo([liveLocation.latitude, liveLocation.longitude], 9, { duration: .8 });
    } else if (fitToFilteredPlaces && places.length === 1) {
      map.flyTo([Number(places[0].latitude), Number(places[0].longitude)], 11);
    } else if (fitToFilteredPlaces && places.length > 1) {
      map.fitBounds(places.map(place => [Number(place.latitude), Number(place.longitude)]), { padding: [40, 40], maxZoom: 11 });
    } else {
      map.flyTo(INDIA_CENTER, INDIA_DEFAULT_ZOOM, { duration: .6 });
    }
  }, [fitToFilteredPlaces, liveLocation, map, places]);
  return null;
}

export default function LiveMap() {
  const { organizations, volunteers, requests } = useCommunity();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [stateFilter, setStateFilter] = useState('');
  const [liveLocation, setLiveLocation] = useState(null);
  const places = useMemo(() => [
    ...organizations.map(record => ({ ...record, kind: 'Organization', label: record.name })),
    ...volunteers.filter(record => record.status === 'approved').map(record => ({ ...record, kind: 'Volunteer', label: record.name })),
    ...requests.filter(record => ['approved', 'assigned', 'in_progress'].includes(record.status)).map(record => ({
      ...record,
      kind: 'Relief request',
      label: record.title,
      city: record.targetDistrict || record.targetCity,
      state: record.targetState,
    })),
  ].filter(record => (
    String(record.latitude || '').trim() !== ''
    && String(record.longitude || '').trim() !== ''
    && isWithinIndia(record.latitude, record.longitude)
  )), [organizations, volunteers, requests]);
  const searchTerm = query.trim().toLowerCase();
  const filteredPlaces = useMemo(() => places.filter(place => (
    (kind === 'all' || place.kind === kind)
    && (!stateFilter || place.state === stateFilter)
    && [place.label, place.city, place.district, place.state]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(searchTerm)
  )), [kind, places, searchTerm, stateFilter]);
  const visibleLiveLocation = liveLocation && isWithinIndia(liveLocation.latitude, liveLocation.longitude)
    ? liveLocation
    : null;

  return (
    <div className="map-page">
      <div className="map-toolbar">
        <div><h1>Live Response Map</h1><p>Only approved response locations and dispatched requests appear here.</p></div>
        <div className="map-filters">
          <div className="map-kind-filter">
            <label htmlFor="map-kind">Show</label>
            <select id="map-kind" value={kind} onChange={event => setKind(event.target.value)}><option value="all">All approved resources</option><option>Organization</option><option>Volunteer</option><option>Relief request</option></select>
          </div>
          <StateSelect className="map-state-filter" aria-label="Filter map by state or union territory" value={stateFilter} onChange={event => setStateFilter(event.target.value)} />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Filter by region or name" aria-label="Filter map by region or name" />
        </div>
      </div>
      <LiveLocationControl className="map-live-location" onLocation={setLiveLocation} />
      <div className="leaflet-shell"><MapContainer center={INDIA_CENTER} zoom={INDIA_DEFAULT_ZOOM} minZoom={4} maxZoom={18} maxBounds={INDIA_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom>
        <TileLayer attribution="&copy; OpenStreetMap contributors &copy; CARTO" url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" noWrap />
        <FitMapToPlaces places={filteredPlaces} liveLocation={visibleLiveLocation} fitToFilteredPlaces={Boolean(stateFilter || searchTerm)} />
        {visibleLiveLocation && <CircleMarker center={[visibleLiveLocation.latitude, visibleLiveLocation.longitude]} radius={9} pathOptions={{ color: '#0866d9', fillColor: '#4d9cff', fillOpacity: .8 }}><Popup>Your live location</Popup></CircleMarker>}
        {filteredPlaces.map(place => <Marker position={[Number(place.latitude), Number(place.longitude)]} key={`${place.kind}-${place.id}`}><Popup><strong>{place.label}</strong><br />{place.kind}<br />{[place.city, place.district, place.state].filter(Boolean).join(', ')}</Popup></Marker>)}
      </MapContainer></div>
      {filteredPlaces.length === 0 && <p className="map-empty">{places.length ? 'No approved locations match this filter.' : 'No approved registrations or dispatched requests have map coordinates yet.'}</p>}
    </div>
  );
}
