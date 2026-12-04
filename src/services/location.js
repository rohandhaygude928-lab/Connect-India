import { normalizeIndianState } from '../data/indianStates.js';

export function distanceInKilometers(first, second) {
  const [lat1, lon1, lat2, lon2] = [
    first?.latitude,
    first?.longitude,
    second?.latitude,
    second?.longitude,
  ].map(value => String(value ?? '').trim() ? Number(value) : Number.NaN);

  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Number.POSITIVE_INFINITY;
  const radians = value => value * (Math.PI / 180);
  const deltaLatitude = radians(lat2 - lat1);
  const deltaLongitude = radians(lon2 - lon1);
  const haversine = Math.sin(deltaLatitude / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(deltaLongitude / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export async function reverseGeocode(latitude, longitude, signal) {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.search = new URLSearchParams({
    format: 'jsonv2',
    lat: String(latitude),
    lon: String(longitude),
    zoom: '10',
    addressdetails: '1',
  }).toString();

  const response = await fetch(url, {
    headers: { 'Accept-Language': 'en' },
    signal,
    credentials: 'omit',
  });
  if (!response.ok) throw new Error(`Place lookup failed with HTTP ${response.status}.`);

  const result = await response.json();
  const address = result.address || {};
  const city = address.city || address.town || address.village || address.municipality || address.suburb || '';
  const district = address.state_district || address.district || address.county || '';
  const state = normalizeIndianState(address.state || '');
  const displayName = [city, district, state].filter(Boolean).join(', ') || result.display_name || '';

  return { city, district, state, displayName };
}
